import Link from "next/link";

export default function Home() {
  return (
    <div className="space-y-12">
      <section className="rounded-2xl bg-gradient-to-br from-blue-950 to-blue-800 px-6 py-16 text-center text-white">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          ⚓ SeaLog
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-blue-100">
          Den digitala serviceboken för din båt. Fäst en NFC-tagg på båten,
          skanna med mobilen – och hela servicehistoriken finns alltid där.
          Manipuleringssäker, så att köpare och försäkringsbolag kan lita på den.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/registrera"
            className="rounded-lg bg-white px-5 py-2.5 font-medium text-blue-950 hover:bg-blue-100"
          >
            Kom igång som båtägare
          </Link>
          <Link
            href="/foretag"
            className="rounded-lg border border-blue-300 px-5 py-2.5 font-medium text-white hover:bg-blue-900"
          >
            För marinor & verkstäder
          </Link>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-3">
        <div className="card">
          <div className="text-3xl">📡</div>
          <h2 className="mt-3 font-semibold">NFC-tagg på båten</h2>
          <p className="mt-2 text-sm text-slate-600">
            Varje båt får en unik tagg. Skanna den med mobilen så öppnas båtens
            servicebok direkt – fungerar för både inombordare och utombordare.
            QR-kod finns som alternativ.
          </p>
        </div>
        <div className="card">
          <div className="text-3xl">🔒</div>
          <h2 className="mt-3 font-semibold">Historik som inte kan ändras</h2>
          <p className="mt-2 text-sm text-slate-600">
            Varje post länkas kryptografiskt till den föregående i en
            hash-kedja. Ingen kan ändra, ta bort eller backa historiken i
            efterhand – allt går att verifiera.
          </p>
        </div>
        <div className="card">
          <div className="text-3xl">🛡️</div>
          <h2 className="mt-3 font-semibold">Auktoriserade verkstäder</h2>
          <p className="mt-2 text-sm text-slate-600">
            Marinor och serviceföretag signerar sina poster med en unik
            krypterad nyckel. Försäkringsbolag kan därför lita på att servicen
            verkligen är korrekt utförd.
          </p>
        </div>
      </section>

      <section className="card">
        <h2 className="text-xl font-semibold">Så funkar det</h2>
        <ol className="mt-4 grid gap-4 text-sm text-slate-700 md:grid-cols-4">
          <li>
            <span className="font-bold text-blue-900">1.</span> Registrera din
            båt och få ett unikt tag-ID.
          </li>
          <li>
            <span className="font-bold text-blue-900">2.</span> Skriv NFC-taggen
            med mobilen (eller skriv ut QR-koden) och fäst den på båten.
          </li>
          <li>
            <span className="font-bold text-blue-900">3.</span> Vid service
            skannar verkstaden taggen och lägger till en signerad post. Du kan
            själv lägga till egna noteringar.
          </li>
          <li>
            <span className="font-bold text-blue-900">4.</span> Köpare och
            försäkringsbolag skannar taggen och ser hela den verifierade
            historiken.
          </li>
        </ol>
      </section>
    </div>
  );
}
