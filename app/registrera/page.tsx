"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const data = new FormData(e.currentTarget);
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: data.get("name"),
        email: data.get("email"),
        password: data.get("password"),
      }),
    });
    const json = await res.json();
    setBusy(false);
    if (!res.ok) {
      setError(json.error ?? "Något gick fel.");
      return;
    }
    router.push("/mina-batar");
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-3xl font-semibold tracking-tight">Skapa konto</h1>
      <p className="mt-1 text-sm text-neutral-600">
        Som båtägare kan du registrera dina båtar och föra servicebok.
      </p>
      <form onSubmit={onSubmit} className="card mt-6 space-y-4">
        <div>
          <label className="label" htmlFor="name">
            Namn
          </label>
          <input id="name" name="name" className="input" required />
        </div>
        <div>
          <label className="label" htmlFor="email">
            E-post
          </label>
          <input id="email" name="email" type="email" className="input" required />
        </div>
        <div>
          <label className="label" htmlFor="password">
            Lösenord (minst 8 tecken)
          </label>
          <input
            id="password"
            name="password"
            type="password"
            minLength={8}
            className="input"
            required
          />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button className="btn-primary w-full" disabled={busy}>
          {busy ? "Skapar konto…" : "Skapa konto"}
        </button>
        <p className="text-center text-sm text-neutral-600">
          Har du redan ett konto?{" "}
          <Link href="/logga-in" className="text-neutral-900 underline underline-offset-4">
            Logga in
          </Link>
        </p>
      </form>
    </div>
  );
}
