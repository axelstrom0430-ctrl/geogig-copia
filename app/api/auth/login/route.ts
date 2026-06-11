import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getDb, type User } from "@/lib/db";
import { createSession, sessionCookieOptions } from "@/lib/auth";

export async function POST(req: Request) {
  const { email, password } = await req.json();
  const db = getDb();
  const user = db
    .prepare("SELECT * FROM users WHERE email = ?")
    .get((email ?? "").toLowerCase()) as User | undefined;
  if (!user || !bcrypt.compareSync(password ?? "", user.password_hash)) {
    return NextResponse.json(
      { error: "Fel e-post eller lösenord." },
      { status: 401 }
    );
  }
  const token = createSession("user", user.id);
  const res = NextResponse.json({ ok: true });
  res.cookies.set({ ...sessionCookieOptions(), value: token });
  return res;
}
