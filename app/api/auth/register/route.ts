import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getDb } from "@/lib/db";
import { createSession, sessionCookieOptions } from "@/lib/auth";

export async function POST(req: Request) {
  const { email, password, name } = await req.json();
  if (!email || !password || !name) {
    return NextResponse.json({ error: "Fyll i alla fält." }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json(
      { error: "Lösenordet måste vara minst 8 tecken." },
      { status: 400 }
    );
  }
  const db = getDb();
  const existing = db
    .prepare("SELECT id FROM users WHERE email = ?")
    .get(email.toLowerCase());
  if (existing) {
    return NextResponse.json(
      { error: "E-postadressen är redan registrerad." },
      { status: 409 }
    );
  }
  const result = db
    .prepare("INSERT INTO users (email, password_hash, name) VALUES (?, ?, ?)")
    .run(email.toLowerCase(), bcrypt.hashSync(password, 10), name);

  const token = createSession("user", Number(result.lastInsertRowid));
  const res = NextResponse.json({ ok: true });
  res.cookies.set({ ...sessionCookieOptions(), value: token });
  return res;
}
