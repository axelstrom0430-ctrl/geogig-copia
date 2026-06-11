import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getDb, type Boat } from "@/lib/db";
import { verifyChain } from "@/lib/chain";
import Timeline, { type TimelineEntry } from "@/components/Timeline";
import EntryForm from "@/components/EntryForm";
import NfcWriteButton from "@/components/NfcWriteButton";

export const dynamic = "force-dynamic";

export default function BoatAdminPage({ params }: { params: { id: string } }) {
  const user = getCurrentUser();
  if (!user) redirect("/logga-in");

  const db = getDb();
  const boat = db
    .prepare("SELECT * FROM boats WHERE id = ? AND owner_id = ?")
    .get(Number(params.id), user.id) as Boat | undefined;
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
      <div>
        <h1 className="text-2xl font-bold">⛵ {boat.name}</h1>
        <p className="mt-1 text-sm text-slate-600">
          {boat.model}
          {boat.year ? ` (${boat.year})` : ""} ·{" "}
          {boat.engine_type === "inombordare" ? "Inombordare" : "Utombordare"} ·{" "}
          {boat.engine_model}
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="card">
          <h2 className="font-semibold">Båtens tagg</h2>
          <p className="mt-1 text-sm text-slate-600">
            Tag-ID: <span className="font-mono">{boat.tag_id}</span>
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Publik sida:{" "}
            <Link href={`/b/${boat.tag_id}`} className="text-blue-800 underline">
              /b/{boat.tag_id}
            </Link>
          </p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/api/qr/${boat.tag_id}`}
            alt={`QR-kod för ${boat.name}`}
            className="mt-4 h-48 w-48 rounded-lg border border-slate-200"
          />
          <p className="mt-2 text-xs text-slate-500">
            Skriv ut QR-koden eller skriv en fysisk NFC-tagg nedan och fäst den
            på båten.
          </p>
          <div className="mt-4">
            <NfcWriteButton tagId={boat.tag_id} />
          </div>
        </div>

        <div className="card">
          <h2 className="font-semibold">Lägg till ägarnotering</h2>
          <p className="mb-4 mt-1 text-sm text-slate-600">
            Egna noteringar märks som overifierade. Verifierad service läggs
            till av auktoriserade verkstäder.
          </p>
          <EntryForm tagId={boat.tag_id} verified={false} />
        </div>
      </div>

      <div>
        <div className="mb-4 flex items-center gap-3">
          <h2 className="text-xl font-semibold">Servicehistorik</h2>
          {check.intact ? (
            <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-800">
              Historik intakt ✓
            </span>
          ) : (
            <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-800">
              ⚠ Kedjan är bruten
            </span>
          )}
        </div>
        <Timeline entries={entries} />
      </div>
    </div>
  );
}
