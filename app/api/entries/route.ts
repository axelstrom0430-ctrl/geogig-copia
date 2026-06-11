import { NextResponse } from "next/server";
import { getDb, type Boat } from "@/lib/db";
import { getCurrentUser, getCurrentCompany } from "@/lib/auth";
import { appendEntry } from "@/lib/chain";

/**
 * Skapar en ny post i serviceboken. Det finns medvetet inga PUT/DELETE:
 * historiken är append-only. Rättelser görs som en ny post som refererar
 * den felaktiga via correctsEntryId.
 */
export async function POST(req: Request) {
  const body = await req.json();
  const { tagId, title, description, engineHours, serviceDate, correctsEntryId } =
    body;
  if (!tagId || !title || !description || !serviceDate) {
    return NextResponse.json({ error: "Fyll i alla fält." }, { status: 400 });
  }

  const db = getDb();
  const boat = db
    .prepare("SELECT * FROM boats WHERE tag_id = ?")
    .get(tagId) as Boat | undefined;
  if (!boat) {
    return NextResponse.json(
      { error: "Ingen båt med detta tag-ID." },
      { status: 404 }
    );
  }

  const company = getCurrentCompany();
  const user = getCurrentUser();

  if (company) {
    if (company.status !== "approved" || !company.signing_secret) {
      return NextResponse.json(
        { error: "Företaget är inte godkänt." },
        { status: 403 }
      );
    }
    const entry = appendEntry(
      {
        boat_id: boat.id,
        type: "verifierad_service",
        author_company_id: company.id,
        author_user_id: null,
        title,
        description,
        engine_hours: engineHours || null,
        service_date: serviceDate,
        corrects_entry_id: correctsEntryId || null,
      },
      company.signing_secret
    );
    return NextResponse.json({ ok: true, entryId: entry.id, verified: true });
  }

  if (user) {
    if (boat.owner_id !== user.id) {
      return NextResponse.json(
        { error: "Du äger inte denna båt." },
        { status: 403 }
      );
    }
    const entry = appendEntry({
      boat_id: boat.id,
      type: "agarnotering",
      author_company_id: null,
      author_user_id: user.id,
      title,
      description,
      engine_hours: engineHours || null,
      service_date: serviceDate,
      corrects_entry_id: correctsEntryId || null,
    });
    return NextResponse.json({ ok: true, entryId: entry.id, verified: false });
  }

  return NextResponse.json({ error: "Logga in först." }, { status: 401 });
}
