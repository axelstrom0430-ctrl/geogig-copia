import { NextResponse } from "next/server";
import { getDb, type Company } from "@/lib/db";
import { hashKey } from "@/lib/chain";
import { createSession, sessionCookieOptions } from "@/lib/auth";

export async function POST(req: Request) {
  const { key } = await req.json();
  if (!key) {
    return NextResponse.json({ error: "Ange er nyckel." }, { status: 400 });
  }
  const db = getDb();
  const company = db
    .prepare("SELECT * FROM companies WHERE key_hash = ? AND status = 'approved'")
    .get(hashKey(key)) as Company | undefined;
  if (!company) {
    return NextResponse.json(
      { error: "Ogiltig nyckel eller ej godkänt företag." },
      { status: 401 }
    );
  }
  const token = createSession("company", company.id);
  const res = NextResponse.json({ ok: true, companyName: company.name });
  res.cookies.set({ ...sessionCookieOptions(), value: token });
  return res;
}
