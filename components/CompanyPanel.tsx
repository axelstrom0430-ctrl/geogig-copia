"use client";

import { useState } from "react";
import EntryForm from "./EntryForm";

type BoatInfo = {
  name: string;
  model: string;
  engineType: string;
  engineModel: string;
  year: number | null;
  tagId: string;
};

/** Företagets arbetsyta: slå upp en båt via tag-ID och registrera service. */
export default function CompanyPanel() {
  const [boat, setBoat] = useState<BoatInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function lookup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setBoat(null);
    setBusy(true);
    const data = new FormData(e.currentTarget);
    const tagId = String(data.get("tagId") ?? "").trim();
    const res = await fetch(`/api/boats/by-tag/${encodeURIComponent(tagId)}`);
    const json = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(json.error ?? "Något gick fel.");
      return;
    }
    setBoat(json.boat);
  }

  return (
    <div className="space-y-6">
      <form onSubmit={lookup} className="card flex flex-wrap items-end gap-4">
        <div className="min-w-64 flex-1">
          <label className="label" htmlFor="tagId">
            Båtens tag-ID (skanna NFC-taggen eller skriv in)
          </label>
          <input
            id="tagId"
            name="tagId"
            className="input font-mono"
            required
            placeholder="T.ex. a1b2c3d4e5f6"
          />
        </div>
        <button className="btn-primary" disabled={busy}>
          {busy ? "Söker…" : "Hämta båt"}
        </button>
        {error && <p className="w-full text-sm text-red-600">{error}</p>}
      </form>

      {boat && (
        <div className="card">
          <h2 className="font-semibold">⛵ {boat.name}</h2>
          <p className="mb-4 mt-1 text-sm text-slate-600">
            {boat.model}
            {boat.year ? ` (${boat.year})` : ""} ·{" "}
            {boat.engineType === "inombordare" ? "Inombordare" : "Utombordare"} ·{" "}
            {boat.engineModel}
          </p>
          <h3 className="mb-3 font-semibold">Registrera utförd service</h3>
          <EntryForm tagId={boat.tagId} verified />
        </div>
      )}
    </div>
  );
}
