import Link from "next/link";
import CompanyApplyForm from "@/components/CompanyApplyForm";

export default function CompanyInfoPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">SeaLog för marinor & verkstäder</h1>
        <p className="mt-2 max-w-2xl text-neutral-600">
          Som auktoriserat serviceföretag får ni en <strong>unik krypterad
          nyckel</strong>. Varje servicepost ni skapar signeras automatiskt med
          nyckeln och märks som <em>Verifierad service</em> i båtens digitala
          servicebok. Eftersom historiken inte kan ändras i efterhand kan
          försäkringsbolag och köpare lita på att arbetet är korrekt utfört och
          dokumenterat.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="card">
          <h2 className="text-lg font-semibold">Ansök om auktorisering</h2>
          <p className="mb-4 mt-1 text-sm text-neutral-600">
            Ansökan granskas innan ni godkänns och får er nyckel. Nyckeln visas
            bara en gång – förvara den säkert.
          </p>
          <CompanyApplyForm />
        </div>
        <div className="card">
          <h2 className="text-lg font-semibold">Redan auktoriserad?</h2>
          <p className="mb-4 mt-1 text-sm text-neutral-600">
            Logga in med er nyckel för att registrera utförd service.
          </p>
          <Link href="/foretag/logga-in" className="btn-primary">
            Logga in med nyckel
          </Link>
          <h3 className="mt-6 font-semibold">Så går det till</h3>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-neutral-600">
            <li>Kunden kommer in med båten på service.</li>
            <li>Skanna båtens NFC-tagg eller ange dess tag-ID.</li>
            <li>Beskriv utfört arbete och spara.</li>
            <li>Posten signeras med er nyckel och blir permanent.</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
