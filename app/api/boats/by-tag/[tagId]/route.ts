import { NextResponse } from "next/server";
import { getDb, type Boat } from "@/lib/db";

export async function GET(
  _req: Request,
  { params }: { params: { tagId: string } }
) {
  const db = getDb();
  const boat = db
    .prepare("SELECT * FROM boats WHERE tag_id = ?")
    .get(params.tagId) as Boat | undefined;
  if (!boat) {
    return NextResponse.json(
      { error: "Ingen båt med detta tag-ID." },
      { status: 404 }
    );
  }
  const entries = db
    .prepare(
      `SELECT e.id, e.type, e.title, e.description, e.engine_hours, e.service_date,
              e.created_at, e.corrects_entry_id, e.hash, c.name AS company_name
       FROM service_entries e
       LEFT JOIN companies c ON c.id = e.author_company_id
       WHERE e.boat_id = ? ORDER BY e.id DESC`
    )
    .all(boat.id);
  return NextResponse.json({
    boat: {
      name: boat.name,
      model: boat.model,
      engineType: boat.engine_type,
      engineModel: boat.engine_model,
      year: boat.year,
      tagId: boat.tag_id,
    },
    entries,
  });
}
