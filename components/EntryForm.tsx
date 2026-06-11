"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

/** Formulär för att lägga till en post i serviceboken (ägare eller företag). */
export default function EntryForm({
  tagId,
  verified,
}: {
  tagId: string;
  verified: boolean;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setBusy(true);
    const form = e.currentTarget;
    const data = new FormData(form);
    const res = await fetch("/api/entries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tagId,
        title: data.get("title"),
        description: data.get("description"),
        engineHours: data.get("engineHours")
          ? Number(data.get("engineHours"))
          : null,
        serviceDate: data.get("serviceDate"),
        correctsEntryId: data.get("correctsEntryId")
          ? Number(data.get("correctsEntryId"))
          : null,
      }),
    });
    const json = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(json.error ?? "Något gick fel.");
      return;
    }
    form.reset();
    setSuccess(
      verified
        ? "Verifierad servicepost tillagd och signerad med er nyckel."
        : "Ägarnotering tillagd i serviceboken."
    );
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label className="label" htmlFor="title">
          Rubrik
        </label>
        <input
          id="title"
          name="title"
          className="input"
          required
          placeholder={verified ? "T.ex. 100-timmarsservice" : "T.ex. Bytt impeller själv"}
        />
      </div>
      <div>
        <label className="label" htmlFor="description">
          Beskrivning av utfört arbete
        </label>
        <textarea
          id="description"
          name="description"
          className="input"
          rows={4}
          required
          placeholder="Vad har gjorts? Delar, oljor, anmärkningar…"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="label" htmlFor="serviceDate">
            Datum för service
          </label>
          <input
            id="serviceDate"
            name="serviceDate"
            type="date"
            className="input"
            required
          />
        </div>
        <div>
          <label className="label" htmlFor="engineHours">
            Motortimmar (valfritt)
          </label>
          <input
            id="engineHours"
            name="engineHours"
            type="number"
            min="0"
            className="input"
          />
        </div>
        <div>
          <label className="label" htmlFor="correctsEntryId">
            Rättar post # (valfritt)
          </label>
          <input
            id="correctsEntryId"
            name="correctsEntryId"
            type="number"
            min="1"
            className="input"
            placeholder="Postnummer"
          />
        </div>
      </div>
      <p className="text-xs text-neutral-500">
        Obs: poster kan aldrig ändras eller tas bort i efterhand. Blev något fel
        – skapa en ny post som rättar den gamla.
      </p>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {success && <p className="text-sm text-emerald-700">{success}</p>}
      <button className="btn-primary" disabled={busy}>
        {busy
          ? "Sparar…"
          : verified
            ? "Signera och lägg till servicepost"
            : "Lägg till ägarnotering"}
      </button>
    </form>
  );
}
