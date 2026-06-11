import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getDb, type Boat } from "@/lib/db";
import NewBoatForm from "@/components/NewBoatForm";

export const dynamic = "force-dynamic";

export default function MyBoatsPage() {
  const user = getCurrentUser();
  if (!user) redirect("/logga-in");

  const boats = getDb()
    .prepare("SELECT * FROM boats WHERE owner_id = ? ORDER BY id DESC")
    .all(user.id) as Boat[];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Mina båtar</h1>
        <p className="mt-1 text-sm text-neutral-600">
          Registrera dina båtar, skriv NFC-taggar och för servicebok.
        </p>
      </div>

      {boats.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2">
          {boats.map((b) => (
            <Link key={b.id} href={`/batar/${b.id}`} className="card transition-colors hover:border-neutral-900">
              <h2 className="font-semibold">{b.name}</h2>
              <p className="mt-1 text-sm text-neutral-600">
                {b.model}
                {b.year ? ` (${b.year})` : ""}
              </p>
              <p className="text-sm text-neutral-600">
                {b.engine_type === "inombordare" ? "Inombordare" : "Utombordare"} – {b.engine_model}
              </p>
              <p className="mt-2 font-mono text-xs text-neutral-400">
                Tagg: {b.tag_id}
              </p>
            </Link>
          ))}
        </div>
      )}

      <div className="card">
        <h2 className="mb-4 text-lg font-semibold">Registrera ny båt</h2>
        <NewBoatForm />
      </div>
    </div>
  );
}
