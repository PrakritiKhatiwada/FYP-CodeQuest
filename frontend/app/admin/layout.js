"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { LayoutDashboard, Users, HelpCircle, BookOpen, BarChart3, LogOut } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const NAV_ITEMS = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/questions", label: "Questions", icon: HelpCircle },
  { href: "/admin/lessons", label: "Lessons", icon: BookOpen },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
];

export default function AdminLayout({ children }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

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
    <div className="w-full min-h-screen bg-cq-bgSoft flex">
      <aside className="w-56 flex-shrink-0 bg-white border-r-2 border-cq-grayLight flex flex-col">
        <div className="flex items-center gap-2 px-5 py-5">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm font-extrabold bg-cq-blue">
            {"</>"}
          </div>
          <span className="font-extrabold text-lg text-cq-blueDark font-display">CodeQuest</span>
        </div>
        <nav className="flex flex-col gap-1 px-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-extrabold transition-colors ${
                  active ? "bg-cq-blue text-white" : "text-cq-gray hover:bg-cq-bgSoft"
                }`}
              >
                <Icon size={17} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto px-3 pb-5">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-extrabold text-cq-gray hover:text-cq-redDark hover:bg-cq-bgSoft"
          >
            <LogOut size={17} /> Log out
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex items-center justify-end px-6 py-4 bg-white border-b-2 border-cq-grayLight">
          {user && <span className="text-sm font-bold text-cq-gray">{user.name}</span>}
        </header>
        <main className="flex-1 px-6 py-8 max-w-5xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}