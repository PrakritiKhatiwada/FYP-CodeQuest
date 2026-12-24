"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

export default function LogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function handleLogout() {
    setBusy(true);
    try {
      await fetch("/api/logout", { method: "POST" });
    } finally {
      router.push("/login");
      router.refresh();
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={busy}
      className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl border-2 border-b-4 border-cq-grayLight bg-white text-cq-redDark font-extrabold text-sm tracking-wide hover:bg-red-50 active:border-b-2 active:translate-y-[2px] transition disabled:opacity-60"
    >
      <LogOut size={18} />
      {busy ? "LOGGING OUT…" : "LOG OUT"}
    </button>
  );
}
