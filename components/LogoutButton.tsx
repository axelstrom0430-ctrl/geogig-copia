"use client";

import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();
  return (
    <button
      onClick={async () => {
        await fetch("/api/auth/logout", { method: "POST" });
        router.push("/");
        router.refresh();
      }}
      className="rounded-lg border border-blue-300 px-3 py-1.5 text-sm text-blue-100 hover:bg-blue-900"
    >
      Logga ut
    </button>
  );
}
