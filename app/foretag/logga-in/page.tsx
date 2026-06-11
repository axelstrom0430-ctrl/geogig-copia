"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function CompanyLoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const data = new FormData(e.currentTarget);
    const res = await fetch("/api/company/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: data.get("key") }),
    });
    const json = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(json.error ?? "Något gick fel.");
      return;
    }
    router.push("/foretag/panel");
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-3xl font-semibold tracking-tight">Företagsinloggning</h1>
      <p className="mt-1 text-sm text-neutral-600">
        Logga in med er unika nyckel (börjar med <span className="font-mono">slk_</span>).
      </p>
      <form onSubmit={onSubmit} className="card mt-6 space-y-4">
        <div>
          <label className="label" htmlFor="key">
            Företagsnyckel
          </label>
          <input
            id="key"
            name="key"
            type="password"
            className="input font-mono"
            required
            placeholder="slk_…"
          />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button className="btn-primary w-full" disabled={busy}>
          {busy ? "Loggar in…" : "Logga in"}
        </button>
        <p className="text-center text-sm text-neutral-600">
          Saknar ni nyckel?{" "}
          <Link href="/foretag" className="text-neutral-900 underline underline-offset-4">
            Ansök om auktorisering
          </Link>
        </p>
      </form>
    </div>
  );
}
