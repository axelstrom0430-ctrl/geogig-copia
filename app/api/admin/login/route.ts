import { NextResponse } from "next/server";
import { adminPassword, createSession, sessionCookieOptions } from "@/lib/auth";

export async function POST(req: Request) {
  const { password } = await req.json();
  if (password !== adminPassword()) {
    return NextResponse.json({ error: "Fel lösenord." }, { status: 401 });
  }
  const token = createSession("admin");
  const res = NextResponse.json({ ok: true });
  res.cookies.set({ ...sessionCookieOptions(), value: token });
  return res;
}
