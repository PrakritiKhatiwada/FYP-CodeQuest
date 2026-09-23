"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Users, HelpCircle, BookOpen, Layers, ArrowRight } from "lucide-react";
import { Card } from "../../../components/UI";
import { api } from "../../../lib/api";

const STAT_CARDS = [
  { key: "userCount", label: "Registered users", icon: Users, tone: "from-cq-blue to-sky-600", href: "/admin/users" },
  { key: "questionCount", label: "Admin-added questions", icon: HelpCircle, tone: "from-cq-green to-emerald-600", href: "/admin/questions" },
  { key: "lessonCount", label: "Total lessons", icon: BookOpen, tone: "from-cq-purple to-fuchsia-600", href: "/admin/lessons" },
  { key: "moduleCount", label: "Total modules", icon: Layers, tone: "from-cq-yellow to-amber-500", href: null },
];

const QUICK_ACTIONS = [
  { label: "Add a lesson", href: "/admin/lessons", icon: BookOpen },
  { label: "Add a question", href: "/admin/questions", icon: HelpCircle },
  { label: "Manage users", href: "/admin/users", icon: Users },
];

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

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
      {/* Welcome banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-cq-blue to-sky-700 text-white px-6 py-7">
        <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-white/10" />
        <div className="absolute -bottom-14 right-16 w-28 h-28 rounded-full bg-white/10" />
        <p className="relative text-sm font-semibold text-white/80">{greeting()}, Admin</p>
        <h1 className="relative font-display font-extrabold text-2xl mt-1">Welcome back to CodeQuest</h1>
        <p className="relative text-sm text-white/85 font-medium mt-1 max-w-md">
          Here&apos;s a quick overview of your platform, plus shortcuts to the things you do most.
        </p>
      </div>

      {error && <p className="text-cq-redDark font-bold text-sm">{error}</p>}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {STAT_CARDS.map((sc) => {
          const Icon = sc.icon;
          const content = (
            <Card
              className={`relative overflow-hidden ${sc.href ? "cursor-pointer hover:shadow-md hover:-translate-y-0.5 transition-all" : ""}`}
            >
              {/* soft tint in the corner, echoes the icon color without adding new claims/data */}
              <div className={`absolute -top-6 -right-6 w-20 h-20 rounded-full bg-gradient-to-br ${sc.tone} opacity-10`} />

              <div
                className={`relative w-10 h-10 rounded-xl flex items-center justify-center text-white mb-3 bg-gradient-to-br ${sc.tone} shadow-sm`}
              >
                <Icon size={18} />
              </div>

              {stats ? (
                <p className="relative text-2xl font-extrabold text-cq-ink font-display">{stats[sc.key]}</p>
              ) : (
                <div className="relative h-7 w-12 rounded-md bg-cq-grayLight animate-pulse" />
              )}
              <p className="relative text-xs font-bold text-cq-gray uppercase mt-0.5">{sc.label}</p>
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

      {/* Quick actions */}
      <div>
        <h2 className="font-display font-extrabold text-sm text-cq-ink uppercase tracking-wide mb-3">Quick actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {QUICK_ACTIONS.map((qa) => {
            const Icon = qa.icon;
            return (
              <Link key={qa.label} href={qa.href} className="block">
                <Card className="flex items-center gap-3 cursor-pointer hover:shadow-md hover:-translate-y-0.5 transition-all">
                  <div className="w-10 h-10 rounded-xl bg-cq-bgSoft flex items-center justify-center text-cq-ink shrink-0">
                    <Icon size={18} />
                  </div>
                  <span className="font-bold text-sm text-cq-ink flex-1">{qa.label}</span>
                  <ArrowRight size={16} className="text-cq-gray shrink-0" />
                </Card>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
