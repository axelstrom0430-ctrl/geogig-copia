"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";

type VerifyResult = {
  boat: { name: string; model: string; tagId: string };
  intact: boolean;
  totalEntries: number;
  verifiedEntries: number;
  problems: { entryId: number; problem: string }[];
};

function VerifyContent() {
  const searchParams = useSearchParams();
  const [tagId, setTagId] = useState(searchParams.get("tag") ?? "");
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function verify(id: string) {
    setError(null);
    setResult(null);
    setBusy(true);
    const res = await fetch(`/api/verify/${encodeURIComponent(id.trim())}`);
    const json = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(json.error ?? "Något gick fel.");
      return;
    }
    setResult(json);
  }

  useEffect(() => {
    const fromUrl = searchParams.get("tag");
    if (fromUrl) verify(fromUrl);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Verifiera servicehistorik</h1>
        <p className="mt-1 text-sm text-neutral-600">
          För försäkringsbolag, köpare och besiktningsmän. Ange båtens tag-ID så
          räknas hela hash-kedjan om och alla företagssignaturer kontrolleras.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          verify(tagId);
        }}
        className="card flex flex-wrap items-end gap-4"
      >
        <div className="min-w-64 flex-1">
          <label className="label" htmlFor="tagId">
            Tag-ID
          </label>
          <input
            id="tagId"
            className="input font-mono"
            value={tagId}
            onChange={(e) => setTagId(e.target.value)}
            required
            placeholder="T.ex. a1b2c3d4e5f6"
          />
        </div>
        <button className="btn-primary" disabled={busy}>
          {busy ? "Verifierar…" : "Verifiera"}
        </button>
        {error && <p className="w-full text-sm text-red-600">{error}</p>}
      </form>

      {result && (
        <div className="card">
          <p className="eyebrow">Verifieringsresultat</p>
          <h2 className="mt-2 text-lg font-semibold tracking-tight">
            {result.boat.name} – {result.boat.model}
          </h2>
          {result.intact ? (
            <div className="mt-4 flex items-start gap-3">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-emerald-600" />
              <p className="text-sm leading-relaxed text-neutral-700">
                <strong className="font-semibold text-emerald-700">
                  Historiken är intakt och ej manipulerad.
                </strong>{" "}
                Alla {result.totalEntries} poster ligger i obruten kedja och{" "}
                {result.verifiedEntries} är signerade av auktoriserade företag.
              </p>
            </div>
          ) : (
            <div className="mt-4 flex items-start gap-3">
              <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-red-600" />
              <div className="text-sm leading-relaxed text-neutral-700">
                <strong className="font-semibold text-red-600">
                  Historiken klarar inte verifiering. Lita inte på denna
                  servicebok.
                </strong>
                <ul className="mt-2 list-disc pl-5">
                  {result.problems.map((p, i) => (
                    <li key={i}>
                      Post #{p.entryId}: {p.problem}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
          <p className="mt-6 border-t border-neutral-200 pt-4 text-xs leading-relaxed text-neutral-400">
            Verifieringen räknar om SHA-256-hashkedjan för samtliga poster och
            kontrollerar HMAC-signaturen för varje verifierad servicepost mot
            det utförande företagets nyckel.
          </p>
        </div>
      )}
    </div>
  );
}

export default function VerifyPage() {
  return (
    <Suspense>
      <VerifyContent />
    </Suspense>
  );
}
