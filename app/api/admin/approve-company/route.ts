import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { generateCompanyKey, generateSigningSecret, hashKey } from "@/lib/chain";

export async function POST(req: Request) {
  if (!isAdmin()) {
    return NextResponse.json({ error: "Endast admin." }, { status: 403 });
  }
  const { companyId } = await req.json();
  const db = getDb();
  const company = db
    .prepare("SELECT id, status FROM companies WHERE id = ?")
    .get(companyId) as { id: number; status: string } | undefined;
  if (!company) {
    return NextResponse.json({ error: "Företaget finns inte." }, { status: 404 });
  }
  if (company.status === "approved") {
    return NextResponse.json({ error: "Redan godkänt." }, { status: 409 });
  }

  // Nyckeln visas bara en gång och lagras endast hashad
  const key = generateCompanyKey();
  db.prepare(
    "UPDATE companies SET status = 'approved', key_hash = ?, signing_secret = ? WHERE id = ?"
  ).run(hashKey(key), generateSigningSecret(), companyId);

  return NextResponse.json({ ok: true, key });
}
