import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function POST(req: Request) {
  const { name, orgNr, email } = await req.json();
  if (!name || !orgNr || !email) {
    return NextResponse.json({ error: "Fyll i alla fält." }, { status: 400 });
  }
  const db = getDb();
  db.prepare(
    "INSERT INTO companies (name, org_nr, email, status) VALUES (?, ?, ?, 'pending')"
  ).run(name, orgNr, email.toLowerCase());
  return NextResponse.json({
    ok: true,
    message:
      "Ansökan är mottagen. När den är granskad och godkänd får ni er unika nyckel.",
  });
}
