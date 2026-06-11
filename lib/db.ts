import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = process.env.SEALOG_DB_PATH ?? path.join(DATA_DIR, "sealog.db");

let _db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (_db) return _db;
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  _db = new Database(DB_PATH);
  _db.pragma("journal_mode = WAL");
  _db.pragma("foreign_keys = ON");
  migrate(_db);
  return _db;
}

function migrate(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS companies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      org_nr TEXT NOT NULL,
      email TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved')),
      key_hash TEXT,
      signing_secret TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS boats (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      owner_id INTEGER NOT NULL REFERENCES users(id),
      name TEXT NOT NULL,
      model TEXT NOT NULL,
      engine_type TEXT NOT NULL CHECK (engine_type IN ('inombordare','utombordare')),
      engine_model TEXT NOT NULL,
      year INTEGER,
      tag_id TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS service_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      boat_id INTEGER NOT NULL REFERENCES boats(id),
      type TEXT NOT NULL CHECK (type IN ('verifierad_service','agarnotering')),
      author_company_id INTEGER REFERENCES companies(id),
      author_user_id INTEGER REFERENCES users(id),
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      engine_hours INTEGER,
      service_date TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      corrects_entry_id INTEGER REFERENCES service_entries(id),
      prev_hash TEXT NOT NULL,
      hash TEXT NOT NULL,
      signature TEXT
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      kind TEXT NOT NULL CHECK (kind IN ('user','company','admin')),
      user_id INTEGER REFERENCES users(id),
      company_id INTEGER REFERENCES companies(id),
      expires_at TEXT NOT NULL
    );

    -- Manipuleringsskydd: databasen tillåter aldrig UPDATE eller DELETE på historiken
    CREATE TRIGGER IF NOT EXISTS no_update_entries
      BEFORE UPDATE ON service_entries
      BEGIN SELECT RAISE(ABORT, 'service_entries är append-only'); END;

    CREATE TRIGGER IF NOT EXISTS no_delete_entries
      BEFORE DELETE ON service_entries
      BEGIN SELECT RAISE(ABORT, 'service_entries är append-only'); END;
  `);
}

export type User = {
  id: number;
  email: string;
  password_hash: string;
  name: string;
  created_at: string;
};

export type Company = {
  id: number;
  name: string;
  org_nr: string;
  email: string;
  status: "pending" | "approved";
  key_hash: string | null;
  signing_secret: string | null;
  created_at: string;
};

export type Boat = {
  id: number;
  owner_id: number;
  name: string;
  model: string;
  engine_type: "inombordare" | "utombordare";
  engine_model: string;
  year: number | null;
  tag_id: string;
  created_at: string;
};

export type ServiceEntry = {
  id: number;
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
  prev_hash: string;
  hash: string;
  signature: string | null;
};
