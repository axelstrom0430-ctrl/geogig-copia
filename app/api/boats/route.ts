import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { generateTagId } from "@/lib/chain";

export async function POST(req: Request) {
  const user = getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Logga in först." }, { status: 401 });
  }
  const { name, model, engineType, engineModel, year } = await req.json();
  if (!name || !model || !engineType || !engineModel) {
    return NextResponse.json({ error: "Fyll i alla fält." }, { status: 400 });
  }
  if (engineType !== "inombordare" && engineType !== "utombordare") {
    return NextResponse.json({ error: "Ogiltig motortyp." }, { status: 400 });
  }
  const db = getDb();
  const tagId = generateTagId();
  const result = db
    .prepare(
      `INSERT INTO boats (owner_id, name, model, engine_type, engine_model, year, tag_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(user.id, name, model, engineType, engineModel, year || null, tagId);
  return NextResponse.json({
    ok: true,
    boatId: Number(result.lastInsertRowid),
    tagId,
  });
}
