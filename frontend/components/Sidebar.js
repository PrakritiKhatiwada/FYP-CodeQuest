"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Home, Dumbbell, Trophy, Target, User, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const NAV_ITEMS = [
  { href: "/", label: "Learn", icon: Home },
  { href: "/practice", label: "Practice", icon: Dumbbell },
  { href: "/leaderboard", label: "Leaderboard", icon: Trophy },
  { href: "/quests", label: "Quests", icon: Target },
  { href: "/profile", label: "Profile", icon: User },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const router = useRouter();

  async function handleLogout() {
    await logout();
    router.replace("/login");
  }

  return (
    <aside className="hidden lg:flex flex-col w-60 flex-shrink-0 border-r-2 border-cq-grayLight px-3 py-6 gap-1 h-screen sticky top-0 overflow-y-auto">
      <Link href="/" className="flex items-center gap-2 px-3 mb-8">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm font-extrabold bg-cq-green">
          {"</>"}
        </div>
        <span className="font-extrabold text-xl text-cq-green font-display">CodeQuest</span>
      </Link>

      {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
        const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            data-active={active}
            className="cq-nav-link flex items-center gap-3 px-3 py-3 rounded-2xl font-extrabold font-display text-cq-ink"
          >
            <Icon size={24} />
            {label}
          </Link>
        );
      })}

      <div className="mt-auto pt-4 -mx-3 px-3 pb-3 border-t-2 border-cq-grayLight sticky bottom-0 bg-white">
        {user && <p className="px-3 text-xs font-bold text-cq-gray truncate mb-1">{user.name}</p>}
        <button
          onClick={handleLogout}
          className="cq-nav-link w-full flex items-center gap-3 px-3 py-3 rounded-2xl font-extrabold font-display text-cq-redDark"
        >
          <LogOut size={22} />
          Log out
        </button>
      </div>
    </aside>
  );
}