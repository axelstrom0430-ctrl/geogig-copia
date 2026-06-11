export type TimelineEntry = {
  id: number;
  type: "verifierad_service" | "agarnotering";
  title: string;
  description: string;
  engine_hours: number | null;
  service_date: string;
  created_at: string;
  corrects_entry_id: number | null;
  hash: string;
  company_name: string | null;
  author_name?: string | null;
};

export default function Timeline({ entries }: { entries: TimelineEntry[] }) {
  if (entries.length === 0) {
    return (
      <p className="text-slate-500">
        Inga poster ännu. Historiken börjar vid första servicen eller noteringen.
      </p>
    );
  }
  return (
    <ol className="relative space-y-6 border-l-2 border-blue-200 pl-6">
      {entries.map((e) => (
        <li key={e.id} className="relative">
          <span
            className={`absolute -left-[31px] top-1.5 h-3 w-3 rounded-full ${
              e.type === "verifierad_service" ? "bg-green-600" : "bg-slate-400"
            }`}
          />
          <div className="card">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              {e.type === "verifierad_service" ? (
                <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-800">
                  ✓ Verifierad service{e.company_name ? ` – ${e.company_name}` : ""}
                </span>
              ) : (
                <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                  Ägarnotering
                </span>
              )}
              {e.corrects_entry_id && (
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                  Rättar post #{e.corrects_entry_id}
                </span>
              )}
              <span className="ml-auto text-sm text-slate-500">
                {e.service_date}
              </span>
            </div>
            <h3 className="font-semibold">{e.title}</h3>
            <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">
              {e.description}
            </p>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400">
              {e.engine_hours != null && <span>{e.engine_hours} motortimmar</span>}
              <span>Post #{e.id}</span>
              <span className="font-mono" title="Kryptografisk hash i kedjan">
                {e.hash.slice(0, 16)}…
              </span>
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
