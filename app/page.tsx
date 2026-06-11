import Link from "next/link";

export default function Home() {
  return (
    <div className="space-y-28 py-8">
      <section className="mx-auto max-w-3xl pt-16 text-center">
        <p className="eyebrow">Digital servicebok</p>
        <h1 className="mt-5 text-5xl font-semibold tracking-tight sm:text-6xl">
          Varje service.
          <br />
          Dokumenterad för alltid.
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-neutral-500">
          En NFC-tagg på båten. Hela servicehistoriken i mobilen.
          Manipuleringssäker dokumentation som försäkringsbolag och köpare kan
          lita på.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link href="/registrera" className="btn-primary">
            Kom igång
          </Link>
          <Link href="/foretag" className="btn-secondary">
            För marinor & verkstäder
          </Link>
        </div>
      </section>

      <section className="grid gap-12 border-t border-neutral-200 pt-16 md:grid-cols-3">
        <div>
          <p className="eyebrow">01 — NFC</p>
          <h2 className="mt-4 text-xl font-semibold tracking-tight">
            En tagg per båt
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-neutral-500">
            Varje båt får en unik NFC-tagg. Skanna med mobilen så öppnas
            serviceboken direkt – för både inombordare och utombordare. QR-kod
            finns som alternativ.
          </p>
        </div>
        <div>
          <p className="eyebrow">02 — Integritet</p>
          <h2 className="mt-4 text-xl font-semibold tracking-tight">
            Historik som inte kan ändras
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-neutral-500">
            Varje post länkas kryptografiskt till den föregående i en
            hash-kedja. Ingenting kan ändras, tas bort eller backas i efterhand
            – allt går att verifiera.
          </p>
        </div>
        <div>
          <p className="eyebrow">03 — Auktorisering</p>
          <h2 className="mt-4 text-xl font-semibold tracking-tight">
            Signerad av verkstaden
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-neutral-500">
            Auktoriserade verkstäder signerar sina poster med en unik krypterad
            nyckel. Försäkringsbolag vet därför att servicen är korrekt utförd.
          </p>
        </div>
      </section>

      <section className="border-t border-neutral-200 pt-16">
        <p className="eyebrow">Så funkar det</p>
        <div className="mt-8 grid gap-10 md:grid-cols-4">
          {[
            ["Registrera", "Lägg till din båt och få ett unikt tag-ID."],
            [
              "Fäst taggen",
              "Skriv NFC-taggen med mobilen eller skriv ut QR-koden och fäst den på båten.",
            ],
            [
              "Dokumentera",
              "Verkstaden skannar taggen och lägger till en signerad post. Du kan lägga till egna noteringar.",
            ],
            [
              "Verifiera",
              "Köpare och försäkringsbolag skannar taggen och ser den verifierade historiken.",
            ],
          ].map(([title, text], i) => (
            <div key={title}>
              <p className="text-sm font-medium text-neutral-300">{i + 1}</p>
              <h3 className="mt-2 font-semibold tracking-tight">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-500">
                {text}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
