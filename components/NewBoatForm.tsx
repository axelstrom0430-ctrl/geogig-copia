"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function NewBoatForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const data = new FormData(e.currentTarget);
    const res = await fetch("/api/boats", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: data.get("name"),
        model: data.get("model"),
        engineType: data.get("engineType"),
        engineModel: data.get("engineModel"),
        year: data.get("year") ? Number(data.get("year")) : null,
      }),
    });
    const json = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(json.error ?? "Något gick fel.");
      return;
    }
    router.push(`/batar/${json.boatId}`);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="name">
            Båtens namn
          </label>
          <input id="name" name="name" className="input" required placeholder="T.ex. Maria II" />
        </div>
        <div>
          <label className="label" htmlFor="model">
            Båtmodell
          </label>
          <input id="model" name="model" className="input" required placeholder="T.ex. Nimbus 305 Coupé" />
        </div>
        <div>
          <label className="label" htmlFor="engineType">
            Motortyp
          </label>
          <select id="engineType" name="engineType" className="input" required>
            <option value="inombordare">Inombordare</option>
            <option value="utombordare">Utombordare</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="engineModel">
            Motormodell
          </label>
          <input id="engineModel" name="engineModel" className="input" required placeholder="T.ex. Volvo Penta D4-300" />
        </div>
        <div>
          <label className="label" htmlFor="year">
            Tillverkningsår (valfritt)
          </label>
          <input id="year" name="year" type="number" min="1900" max="2100" className="input" />
        </div>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button className="btn-primary" disabled={busy}>
        {busy ? "Registrerar…" : "Registrera båt och skapa tagg"}
      </button>
    </form>
  );
}
