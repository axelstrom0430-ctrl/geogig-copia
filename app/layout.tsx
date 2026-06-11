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
      <body className="flex min-h-screen flex-col">
        <header className="sticky top-0 z-10 border-b border-neutral-200 bg-white/80 backdrop-blur-md">
          <nav className="mx-auto flex h-16 max-w-6xl items-center gap-8 px-6">
            <Link
              href="/"
              className="mr-auto text-lg font-semibold tracking-tight"
            >
              SeaLog
            </Link>
            <Link
              href="/verifiera"
              className="hidden text-sm text-neutral-500 transition-colors hover:text-neutral-900 sm:block"
            >
              Verifiera
            </Link>
            <Link
              href="/foretag"
              className="hidden text-sm text-neutral-500 transition-colors hover:text-neutral-900 sm:block"
            >
              För företag
            </Link>
            {company ? (
              <>
                <Link
                  href="/foretag/panel"
                  className="text-sm text-neutral-500 transition-colors hover:text-neutral-900"
                >
                  Servicepanel
                </Link>
                <span className="hidden text-sm text-neutral-400 md:block">
                  {company.name}
                </span>
                <LogoutButton />
              </>
            ) : user ? (
              <>
                <Link
                  href="/mina-batar"
                  className="text-sm text-neutral-500 transition-colors hover:text-neutral-900"
                >
                  Mina båtar
                </Link>
                <span className="hidden text-sm text-neutral-400 md:block">
                  {user.name}
                </span>
                <LogoutButton />
              </>
            ) : (
              <>
                <Link
                  href="/logga-in"
                  className="text-sm text-neutral-500 transition-colors hover:text-neutral-900"
                >
                  Logga in
                </Link>
                <Link
                  href="/registrera"
                  className="rounded-full bg-neutral-900 px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-neutral-700"
                >
                  Skapa konto
                </Link>
              </>
            )}
          </nav>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-12">
          {children}
        </main>
        <footer className="border-t border-neutral-200">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-6 py-8 text-xs text-neutral-400">
            <span>© {new Date().getFullYear()} SeaLog</span>
            <span>
              Digital servicebok för båtar. Append-only, kryptografiskt
              verifierbar.
            </span>
          </div>
        </footer>
      </body>
    </html>
  );
}
