import crypto from "crypto";
import { cookies } from "next/headers";
import { getDb, type User, type Company } from "./db";

const SESSION_COOKIE = "sealog_session";
const SESSION_DAYS = 30;

export function createSession(
  kind: "user" | "company" | "admin",
  id?: number
): string {
  const db = getDb();
  const token = crypto.randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + SESSION_DAYS * 86400_000).toISOString();
  db.prepare(
    "INSERT INTO sessions (token, kind, user_id, company_id, expires_at) VALUES (?, ?, ?, ?, ?)"
  ).run(
    token,
    kind,
    kind === "user" ? id : null,
    kind === "company" ? id : null,
    expires
  );
  return token;
}

export function sessionCookieOptions() {
  return {
    name: SESSION_COOKIE,
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_DAYS * 86400,
  };
}

type SessionRow = {
  token: string;
  kind: "user" | "company" | "admin";
  user_id: number | null;
  company_id: number | null;
  expires_at: string;
};

function getSession(): SessionRow | null {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM sessions WHERE token = ?")
    .get(token) as SessionRow | undefined;
  if (!row) return null;
  if (new Date(row.expires_at) < new Date()) {
    db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
    return null;
  }
  return row;
}

export function getCurrentUser(): User | null {
  const session = getSession();
  if (session?.kind !== "user" || !session.user_id) return null;
  return (
    (getDb()
      .prepare("SELECT * FROM users WHERE id = ?")
      .get(session.user_id) as User | undefined) ?? null
  );
}

export function getCurrentCompany(): Company | null {
  const session = getSession();
  if (session?.kind !== "company" || !session.company_id) return null;
  return (
    (getDb()
      .prepare("SELECT * FROM companies WHERE id = ?")
      .get(session.company_id) as Company | undefined) ?? null
  );
}

export function isAdmin(): boolean {
  return getSession()?.kind === "admin";
}

export function destroySession() {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (token) getDb().prepare("DELETE FROM sessions WHERE token = ?").run(token);
}

export function adminPassword(): string {
  return process.env.SEALOG_ADMIN_PASSWORD ?? "admin123";
}

export const SESSION_COOKIE_NAME = SESSION_COOKIE;
