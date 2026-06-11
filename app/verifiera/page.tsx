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
        <h1 className="text-2xl font-bold">Verifiera servicehistorik</h1>
        <p className="mt-1 text-sm text-slate-600">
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
        <div
          className={`card border-2 ${
            result.intact ? "border-green-500" : "border-red-500"
          }`}
        >
          <h2 className="text-lg font-semibold">
            ⛵ {result.boat.name} – {result.boat.model}
          </h2>
          {result.intact ? (
            <p className="mt-3 flex items-center gap-2 text-green-700">
              <span className="text-2xl">✓</span>
              <span>
                <strong>Historiken är intakt och ej manipulerad.</strong> Alla{" "}
                {result.totalEntries} poster ligger i obruten kedja och{" "}
                {result.verifiedEntries} är signerade av auktoriserade företag.
              </span>
            </p>
          ) : (
            <div className="mt-3 text-red-700">
              <p className="flex items-center gap-2">
                <span className="text-2xl">⚠</span>
                <strong>
                  Varning: historiken klarar inte verifiering. Lita inte på
                  denna servicebok.
                </strong>
              </p>
              <ul className="mt-2 list-disc pl-6 text-sm">
                {result.problems.map((p, i) => (
                  <li key={i}>
                    Post #{p.entryId}: {p.problem}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <p className="mt-4 text-xs text-slate-500">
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
