import Link from "next/link";
import { notFound } from "next/navigation";
import { getDb, type Boat } from "@/lib/db";
import { verifyChain } from "@/lib/chain";
import Timeline, { type TimelineEntry } from "@/components/Timeline";

export const dynamic = "force-dynamic";

/** Den publika sidan som öppnas när någon skannar båtens NFC-tagg eller QR-kod. */
export default function PublicBoatPage({
  params,
}: {
  params: { tagId: string };
}) {
  const db = getDb();
  const boat = db
    .prepare("SELECT * FROM boats WHERE tag_id = ?")
    .get(params.tagId) as Boat | undefined;
  if (!boat) notFound();

  const entries = db
    .prepare(
      `SELECT e.id, e.type, e.title, e.description, e.engine_hours, e.service_date,
              e.created_at, e.corrects_entry_id, e.hash, c.name AS company_name
       FROM service_entries e
       LEFT JOIN companies c ON c.id = e.author_company_id
       WHERE e.boat_id = ? ORDER BY e.id DESC`
    )
    .all(boat.id) as TimelineEntry[];

  const check = verifyChain(boat.id);

  return (
    <div className="space-y-8">
      <div className="card bg-gradient-to-br from-blue-950 to-blue-800 text-white">
        <p className="text-sm uppercase tracking-wide text-blue-200">
          Digital servicebok
        </p>
        <h1 className="mt-1 text-3xl font-bold">⛵ {boat.name}</h1>
        <p className="mt-2 text-blue-100">
          {boat.model}
          {boat.year ? ` (${boat.year})` : ""} ·{" "}
          {boat.engine_type === "inombordare" ? "Inombordare" : "Utombordare"} ·{" "}
          {boat.engine_model}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {check.intact ? (
            <span className="rounded-full bg-green-500/20 px-3 py-1 text-sm font-semibold text-green-200">
              ✓ Historik intakt – ej manipulerad
            </span>
          ) : (
            <span className="rounded-full bg-red-500/20 px-3 py-1 text-sm font-semibold text-red-200">
              ⚠ Varning: historiken klarar inte verifiering
            </span>
          )}
          <span className="text-sm text-blue-200">
            {check.totalEntries} poster · {check.verifiedEntries} verifierade
          </span>
          <Link
            href={`/verifiera?tag=${boat.tag_id}`}
            className="text-sm text-blue-200 underline"
          >
            Fullständig verifiering →
          </Link>
        </div>
      </div>

      <Timeline entries={entries} />

      <div className="card text-sm text-slate-600">
        <p>
          <strong>Är du verkstad?</strong>{" "}
          <Link href="/foretag/logga-in" className="text-blue-800 underline">
            Logga in
          </Link>{" "}
          för att lägga till en verifierad servicepost för denna båt (tag-ID{" "}
          <span className="font-mono">{boat.tag_id}</span>).
        </p>
      </div>
    </div>
  );
}
