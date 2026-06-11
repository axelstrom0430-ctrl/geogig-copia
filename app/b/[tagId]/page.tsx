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
    <div className="mx-auto max-w-3xl space-y-12">
      <div>
        <p className="eyebrow">Digital servicebok</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">
          {boat.name}
        </h1>
        <p className="mt-2 text-neutral-500">
          {boat.model}
          {boat.year ? ` · ${boat.year}` : ""} ·{" "}
          {boat.engine_type === "inombordare" ? "Inombordare" : "Utombordare"} ·{" "}
          {boat.engine_model}
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          {check.intact ? (
            <span className="flex items-center gap-2 font-medium text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
              Historik intakt
            </span>
          ) : (
            <span className="flex items-center gap-2 font-medium text-red-600">
              <span className="h-1.5 w-1.5 rounded-full bg-red-600" />
              Historiken klarar inte verifiering
            </span>
          )}
          <span className="text-neutral-400">
            {check.totalEntries} poster · {check.verifiedEntries} verifierade
          </span>
          <Link
            href={`/verifiera?tag=${boat.tag_id}`}
            className="text-neutral-900 underline underline-offset-4"
          >
            Fullständig verifiering
          </Link>
        </div>
      </div>

      <Timeline entries={entries} />

      <p className="text-sm text-neutral-500">
        Är du verkstad?{" "}
        <Link
          href="/foretag/logga-in"
          className="text-neutral-900 underline underline-offset-4"
        >
          Logga in
        </Link>{" "}
        för att lägga till en verifierad servicepost för denna båt (tag-ID{" "}
        <span className="font-mono">{boat.tag_id}</span>).
      </p>
    </div>
  );
}
