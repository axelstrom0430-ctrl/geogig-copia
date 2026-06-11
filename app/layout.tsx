import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { getCurrentUser, getCurrentCompany } from "@/lib/auth";
import LogoutButton from "@/components/LogoutButton";

export const metadata: Metadata = {
  title: "SeaLog – Digital servicebok för båtar",
  description:
    "Manipuleringssäker servicehistorik för inom- och utombordsbåtar med NFC-tagg.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = getCurrentUser();
  const company = getCurrentCompany();

  return (
    <html lang="sv">
      <body className="flex min-h-screen flex-col antialiased">
        <header className="bg-blue-950 text-white">
          <nav className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-4">
            <Link href="/" className="mr-auto text-xl font-bold tracking-tight">
              ⚓ SeaLog
            </Link>
            <Link href="/verifiera" className="text-sm hover:underline">
              Verifiera historik
            </Link>
            <Link href="/foretag" className="text-sm hover:underline">
              För företag
            </Link>
            {company ? (
              <>
                <Link href="/foretag/panel" className="text-sm hover:underline">
                  Servicepanel
                </Link>
                <span className="text-sm text-blue-200">{company.name}</span>
                <LogoutButton />
              </>
            ) : user ? (
              <>
                <Link href="/mina-batar" className="text-sm hover:underline">
                  Mina båtar
                </Link>
                <span className="text-sm text-blue-200">{user.name}</span>
                <LogoutButton />
              </>
            ) : (
              <>
                <Link href="/logga-in" className="text-sm hover:underline">
                  Logga in
                </Link>
                <Link
                  href="/registrera"
                  className="rounded-lg bg-white px-3 py-1.5 text-sm font-medium text-blue-950 hover:bg-blue-100"
                >
                  Skapa konto
                </Link>
              </>
            )}
          </nav>
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
          {children}
        </main>
        <footer className="border-t border-slate-200 bg-white">
          <div className="mx-auto max-w-5xl px-4 py-6 text-sm text-slate-500">
            SeaLog – digital servicebok med NFC för inom- och utombordsbåtar.
            Historiken är append-only och kryptografiskt verifierbar.
          </div>
        </footer>
      </body>
    </html>
  );
}
