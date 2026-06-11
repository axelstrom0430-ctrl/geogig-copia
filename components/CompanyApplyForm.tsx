"use client";

import { useState } from "react";

export default function CompanyApplyForm() {
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const form = e.currentTarget;
    const data = new FormData(form);
    const res = await fetch("/api/company/apply", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: data.get("name"),
        orgNr: data.get("orgNr"),
        email: data.get("email"),
      }),
    });
    const json = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(json.error ?? "Något gick fel.");
      return;
    }
    form.reset();
    setSuccess(json.message);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label className="label" htmlFor="name">
          Företagsnamn
        </label>
        <input id="name" name="name" className="input" required placeholder="T.ex. Västkustens Marina AB" />
      </div>
      <div>
        <label className="label" htmlFor="orgNr">
          Organisationsnummer
        </label>
        <input id="orgNr" name="orgNr" className="input" required placeholder="556677-8899" />
      </div>
      <div>
        <label className="label" htmlFor="email">
          Kontakt-e-post
        </label>
        <input id="email" name="email" type="email" className="input" required />
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {success && <p className="text-sm text-emerald-700">{success}</p>}
      <button className="btn-primary" disabled={busy}>
        {busy ? "Skickar…" : "Skicka ansökan"}
      </button>
    </form>
  );
}
