import { isAdmin } from "@/lib/auth";
import { getDb, type Company } from "@/lib/db";
import AdminLoginForm from "@/components/AdminLoginForm";
import ApproveCompanyButton from "@/components/ApproveCompanyButton";

export const dynamic = "force-dynamic";

export default function AdminPage() {
  if (!isAdmin()) {
    return (
      <div className="mx-auto max-w-md">
        <h1 className="text-2xl font-bold">Admin</h1>
        <p className="mt-1 text-sm text-slate-600">
          Logga in för att hantera företagsansökningar.
        </p>
        <div className="card mt-6">
          <AdminLoginForm />
        </div>
      </div>
    );
  }

  const companies = getDb()
    .prepare("SELECT * FROM companies ORDER BY id DESC")
    .all() as Company[];

  const pending = companies.filter((c) => c.status === "pending");
  const approved = companies.filter((c) => c.status === "approved");

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">Admin – företagsauktorisering</h1>

      <section>
        <h2 className="mb-3 text-lg font-semibold">
          Väntande ansökningar ({pending.length})
        </h2>
        {pending.length === 0 ? (
          <p className="text-sm text-slate-500">Inga väntande ansökningar.</p>
        ) : (
          <div className="space-y-3">
            {pending.map((c) => (
              <div key={c.id} className="card flex flex-wrap items-center gap-4">
                <div className="flex-1">
                  <p className="font-semibold">{c.name}</p>
                  <p className="text-sm text-slate-600">
                    Org.nr {c.org_nr} · {c.email} · ansökte {c.created_at}
                  </p>
                </div>
                <ApproveCompanyButton companyId={c.id} />
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold">
          Auktoriserade företag ({approved.length})
        </h2>
        <div className="space-y-3">
          {approved.map((c) => (
            <div key={c.id} className="card flex flex-wrap items-center gap-4">
              <div className="flex-1">
                <p className="font-semibold">{c.name}</p>
                <p className="text-sm text-slate-600">
                  Org.nr {c.org_nr} · {c.email}
                </p>
              </div>
              <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-800">
                ✓ Auktoriserad
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
