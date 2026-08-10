"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Dumbbell, Trophy, Target, User } from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Learn", icon: Home },
  { href: "/practice", label: "Practice", icon: Dumbbell },
  { href: "/leaderboard", label: "Ranks", icon: Trophy },
  { href: "/quests", label: "Quests", icon: Target },
  { href: "/profile", label: "Profile", icon: User },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <div className="lg:hidden flex items-center justify-around py-2 flex-shrink-0 border-t-2 border-cq-grayLight bg-white">
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
        const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={`flex flex-col items-center gap-0.5 px-3 py-1 ${active ? "text-cq-blue" : "text-cq-gray"}`}
          >
            <Icon size={22} />
            <span className="text-[10px] font-bold">{label}</span>
          </Link>
        );
      })}
    </div>
  );
}
