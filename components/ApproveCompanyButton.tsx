"use client";

import { useState } from "react";

export default function ApproveCompanyButton({
  companyId,
}: {
  companyId: number;
}) {
  const [key, setKey] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function approve() {
    setError(null);
    setBusy(true);
    const res = await fetch("/api/admin/approve-company", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ companyId }),
    });
    const json = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(json.error ?? "Något gick fel.");
      return;
    }
    // Sidan uppdateras INTE automatiskt här – nyckeln visas bara en gång
    // och måste hinna kopieras innan listan laddas om.
    setKey(json.key);
  }

  if (key) {
    return (
      <div className="w-full rounded-lg border border-neutral-300 bg-neutral-50 p-4">
        <p className="text-sm font-semibold text-neutral-900">
          Företaget är godkänt. Nyckeln nedan visas BARA EN GÅNG – kopiera och
          skicka den säkert till företaget:
        </p>
        <code className="mt-2 block break-all rounded bg-white p-2 font-mono text-sm">
          {key}
        </code>
      </div>
    );
  }

  return (
    <div>
      <button onClick={approve} className="btn-primary" disabled={busy}>
        {busy ? "Godkänner…" : "Godkänn & generera nyckel"}
      </button>
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}
