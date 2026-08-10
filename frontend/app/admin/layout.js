"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function AdminLayout({ children }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user || user.role !== "admin") {
      router.replace("/admin/login");
    }
  }, [loading, user, router]);

  async function handleLogout() {
    await logout();
    router.replace("/admin/login");
  }

  if (loading || !user || user.role !== "admin") {
    return (
      <div className="w-full min-h-screen flex items-center justify-center bg-cq-bgSoft">
        <p className="text-cq-gray font-bold font-display">Loading…</p>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-cq-bgSoft">
      <header className="flex items-center justify-between px-6 py-4 bg-white border-b-2 border-cq-grayLight">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm font-extrabold bg-cq-blue">
            {"</>"}
          </div>
          <span className="font-extrabold text-xl text-cq-blueDark font-display">CodeQuest Admin</span>
        </div>
        <div className="flex items-center gap-4">
          {user && <span className="text-sm font-bold text-cq-gray">{user.name}</span>}
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-sm font-extrabold text-cq-gray hover:text-cq-redDark"
          >
            <LogOut size={16} /> Log out
          </button>
        </div>
      </header>
      <main className="max-w-4xl mx-auto px-4 py-8">{children}</main>
    </div>
  );
}