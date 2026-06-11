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
      <p className="text-sm text-neutral-500">
        Inga poster ännu. Historiken börjar vid första servicen eller
        noteringen.
      </p>
    );
  }
  return (
    <ol className="divide-y divide-neutral-200 border-y border-neutral-200">
      {entries.map((e) => (
        <li key={e.id} className="grid gap-2 py-6 sm:grid-cols-[8rem_1fr]">
          <p className="text-sm text-neutral-400">{e.service_date}</p>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-semibold tracking-tight">{e.title}</h3>
              {e.type === "verifierad_service" ? (
                <span className="badge-verified">Verifierad</span>
              ) : (
                <span className="badge-note">Ägarnotering</span>
              )}
              {e.corrects_entry_id && (
                <span className="badge-note">
                  Rättar post #{e.corrects_entry_id}
                </span>
              )}
            </div>
            {e.company_name && (
              <p className="mt-1 text-sm text-neutral-500">{e.company_name}</p>
            )}
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-neutral-600">
              {e.description}
            </p>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-neutral-400">
              {e.engine_hours != null && (
                <span>{e.engine_hours} motortimmar</span>
              )}
              <span>Post #{e.id}</span>
              <span className="font-mono" title="Kryptografisk hash i kedjan">
                {e.hash.slice(0, 16)}
              </span>
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
