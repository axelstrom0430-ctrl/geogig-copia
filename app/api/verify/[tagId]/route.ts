import { NextResponse } from "next/server";
import { getDb, type Boat } from "@/lib/db";
import { verifyChain } from "@/lib/chain";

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
  const check = verifyChain(boat.id);
  return NextResponse.json({
    boat: { name: boat.name, model: boat.model, tagId: boat.tag_id },
    ...check,
  });
}
