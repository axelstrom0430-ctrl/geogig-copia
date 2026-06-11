"use client";

import { useState } from "react";

/**
 * Skriver båtens URL till en fysisk NFC-tagg via Web NFC API.
 * Stöds i Chrome på Android. På andra enheter visas QR-koden som alternativ.
 */
export default function NfcWriteButton({ tagId }: { tagId: string }) {
  const [status, setStatus] = useState<string | null>(null);

  async function writeTag() {
    const NDEF = (window as unknown as { NDEFReader?: new () => { write: (msg: unknown) => Promise<void> } })
      .NDEFReader;
    if (!NDEF) {
      setStatus(
        "Web NFC stöds inte i denna webbläsare. Använd Chrome på Android, eller fäst QR-koden på båten istället."
      );
      return;
    }
    try {
      setStatus("Håll NFC-taggen mot telefonen…");
      const url = `${window.location.origin}/b/${tagId}`;
      await new NDEF().write({ records: [{ recordType: "url", data: url }] });
      setStatus("✓ Taggen är skriven! Skanna den för att öppna båtens servicebok.");
    } catch (err) {
      setStatus(`Det gick inte att skriva taggen: ${String(err)}`);
    }
  }

  return (
    <div>
      <button onClick={writeTag} className="btn-secondary">
        📡 Skriv NFC-tagg
      </button>
      {status && <p className="mt-2 text-sm text-slate-600">{status}</p>}
    </div>
  );
}
