"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Users, HelpCircle, BookOpen, Layers } from "lucide-react";
import { Card } from "../../../components/UI";
import { api } from "../../../lib/api";

const STAT_CARDS = [
  { key: "userCount", label: "Registered users", icon: Users, color: "bg-cq-blue", href: "/admin/users" },
  { key: "questionCount", label: "Admin-added questions", icon: HelpCircle, color: "bg-cq-green", href: "/admin/questions" },
  { key: "lessonCount", label: "Total lessons", icon: BookOpen, color: "bg-cq-purple", href: "/admin/lessons" },
  { key: "moduleCount", label: "Total modules", icon: Layers, color: "bg-cq-orange", href: null },
];

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api
      .adminGetStats()
      .then(setStats)
      .catch((e) => setError(e.message));
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display font-extrabold text-2xl text-cq-ink mb-1">Dashboard</h1>
        <p className="text-sm text-cq-gray font-semibold">Quick overview of CodeQuest.</p>
      </div>

      {error && <p className="text-cq-redDark font-bold text-sm">{error}</p>}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {STAT_CARDS.map((sc) => {
          const Icon = sc.icon;
          const content = (
            <Card key={sc.key} className={sc.href ? "cursor-pointer hover:shadow-md transition-shadow" : ""}>
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center text-white mb-3 ${sc.color}`}
              >
                <Icon size={18} />
              </div>
              <p className="text-2xl font-extrabold text-cq-ink font-display">
                {stats ? stats[sc.key] : "—"}
              </p>
              <p className="text-xs font-bold text-cq-gray uppercase mt-0.5">{sc.label}</p>
            </Card>
          );

          if (!sc.href) {
            return <div key={sc.key}>{content}</div>;
          }

          return (
            <Link key={sc.key} href={sc.href} className="block">
              {content}
            </Link>
          );
        })}
      </div>
    </div>
  );
}