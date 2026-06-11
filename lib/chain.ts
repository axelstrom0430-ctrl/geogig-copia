import crypto from "crypto";
import { getDb, type ServiceEntry, type Company } from "./db";

/**
 * Historiken skyddas med en hash-kedja: varje post innehåller hashen av
 * föregående post. Ändras en post i efterhand stämmer inte kedjan längre,
 * vilket upptäcks vid verifiering. Poster från auktoriserade företag
 * signeras dessutom med företagets unika nyckel (HMAC-SHA256).
 */

export const GENESIS_HASH = "0".repeat(64);

export type EntryPayload = {
  boat_id: number;
  type: "verifierad_service" | "agarnotering";
  author_company_id: number | null;
  author_user_id: number | null;
  title: string;
  description: string;
  engine_hours: number | null;
  service_date: string;
  created_at: string;
  corrects_entry_id: number | null;
};

function canonicalPayload(p: EntryPayload): string {
  // Fast fältordning så att hashen alltid blir densamma för samma innehåll
  return JSON.stringify([
    p.boat_id,
    p.type,
    p.author_company_id,
    p.author_user_id,
    p.title,
    p.description,
    p.engine_hours,
    p.service_date,
    p.created_at,
    p.corrects_entry_id,
  ]);
}

export function computeEntryHash(prevHash: string, payload: EntryPayload): string {
  return crypto
    .createHash("sha256")
    .update(prevHash + "|" + canonicalPayload(payload))
    .digest("hex");
}

export function signHash(signingSecret: string, hash: string): string {
  return crypto.createHmac("sha256", signingSecret).update(hash).digest("hex");
}

export function generateCompanyKey(): string {
  return "slk_" + crypto.randomBytes(24).toString("hex");
}

export function hashKey(key: string): string {
  return crypto.createHash("sha256").update(key).digest("hex");
}

export function generateSigningSecret(): string {
  return crypto.randomBytes(32).toString("hex");
}

export function generateTagId(): string {
  return crypto.randomBytes(6).toString("hex");
}

/** Lägger till en post i kedjan för en båt. Detta är enda sättet att skriva historik. */
export function appendEntry(
  payload: Omit<EntryPayload, "created_at">,
  signingSecret?: string
): ServiceEntry {
  const db = getDb();
  const insert = db.transaction(() => {
    const last = db
      .prepare(
        "SELECT hash FROM service_entries WHERE boat_id = ? ORDER BY id DESC LIMIT 1"
      )
      .get(payload.boat_id) as { hash: string } | undefined;

    const prevHash = last?.hash ?? GENESIS_HASH;
    const createdAt = new Date().toISOString();
    const fullPayload: EntryPayload = { ...payload, created_at: createdAt };
    const hash = computeEntryHash(prevHash, fullPayload);
    const signature = signingSecret ? signHash(signingSecret, hash) : null;

    const result = db
      .prepare(
        `INSERT INTO service_entries
          (boat_id, type, author_company_id, author_user_id, title, description,
           engine_hours, service_date, created_at, corrects_entry_id, prev_hash, hash, signature)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        payload.boat_id,
        payload.type,
        payload.author_company_id,
        payload.author_user_id,
        payload.title,
        payload.description,
        payload.engine_hours,
        payload.service_date,
        createdAt,
        payload.corrects_entry_id,
        prevHash,
        hash,
        signature
      );

    return db
      .prepare("SELECT * FROM service_entries WHERE id = ?")
      .get(result.lastInsertRowid) as ServiceEntry;
  });
  return insert();
}

export type ChainCheck = {
  intact: boolean;
  totalEntries: number;
  verifiedEntries: number;
  problems: { entryId: number; problem: string }[];
};

/** Räknar om hela hash-kedjan och kontrollerar alla företagssignaturer. */
export function verifyChain(boatId: number): ChainCheck {
  const db = getDb();
  const entries = db
    .prepare("SELECT * FROM service_entries WHERE boat_id = ? ORDER BY id ASC")
    .all(boatId) as ServiceEntry[];

  const problems: { entryId: number; problem: string }[] = [];
  let verifiedEntries = 0;
  let expectedPrev = GENESIS_HASH;

  for (const e of entries) {
    if (e.prev_hash !== expectedPrev) {
      problems.push({
        entryId: e.id,
        problem: "Kedjan är bruten: posten pekar inte på föregående post.",
      });
    }
    const recomputed = computeEntryHash(e.prev_hash, {
      boat_id: e.boat_id,
      type: e.type,
      author_company_id: e.author_company_id,
      author_user_id: e.author_user_id,
      title: e.title,
      description: e.description,
      engine_hours: e.engine_hours,
      service_date: e.service_date,
      created_at: e.created_at,
      corrects_entry_id: e.corrects_entry_id,
    });
    if (recomputed !== e.hash) {
      problems.push({
        entryId: e.id,
        problem: "Innehållet har ändrats i efterhand: hashen stämmer inte.",
      });
    }
    if (e.type === "verifierad_service") {
      const company = e.author_company_id
        ? (db
            .prepare("SELECT * FROM companies WHERE id = ?")
            .get(e.author_company_id) as Company | undefined)
        : undefined;
      if (!company?.signing_secret) {
        problems.push({ entryId: e.id, problem: "Signerande företag saknas." });
      } else if (e.signature !== signHash(company.signing_secret, e.hash)) {
        problems.push({
          entryId: e.id,
          problem: "Ogiltig signatur: posten är inte signerad av företagets nyckel.",
        });
      } else {
        verifiedEntries++;
      }
    }
    expectedPrev = e.hash;
  }

  return {
    intact: problems.length === 0,
    totalEntries: entries.length,
    verifiedEntries,
    problems,
  };
}
