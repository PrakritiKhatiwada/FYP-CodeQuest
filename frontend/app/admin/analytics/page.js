"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Users, BookOpen, Layers, HelpCircle, ShieldCheck } from "lucide-react";
import { Card, SectionTitle } from "../../../components/UI";
import { api } from "../../../lib/api";

function StatCard({ icon: Icon, label, value, onClick }) {
  return (
    <button onClick={onClick} className="text-left w-full">
      <Card className="hover:ring-2 hover:ring-cq-blue transition-shadow cursor-pointer">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cq-blue/10 text-cq-blue">
            <Icon size={20} />
          </div>
          <div>
            <p className="text-2xl font-display font-extrabold text-cq-ink leading-tight">{value}</p>
            <p className="text-xs font-extrabold text-cq-gray uppercase">{label}</p>
          </div>
        </div>
      </Card>
    </button>
  );
}

function Bar({ label, value, max, colorClass, onClick }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  const Wrapper = onClick ? "button" : "div";
  return (
    <Wrapper
      onClick={onClick}
      className={`flex items-center gap-3 w-full ${onClick ? "text-left hover:opacity-80 cursor-pointer" : ""}`}
    >
      <span className="w-32 text-sm font-bold text-cq-ink truncate">{label}</span>
      <div className="flex-1 h-3 rounded-full bg-cq-bgSoft overflow-hidden">
        <div className={`h-full ${colorClass}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="w-8 text-right text-sm font-extrabold text-cq-gray">{value}</span>
    </Wrapper>
  );
}

function Bone({ className = "" }) {
  return <div className={`animate-pulse rounded-lg bg-cq-grayLight/70 ${className}`} />;
}

function AnalyticsSkeleton() {
  return (
    <>
      {/* Stat cards row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((i) => (
          <Card key={i}>
            <div className="flex items-center gap-3">
              <Bone className="h-10 w-10 rounded-xl" />
              <div className="flex flex-col gap-2">
                <Bone className="h-6 w-12" />
                <Bone className="h-3 w-16" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Signups chart */}
      <Card>
        <Bone className="h-4 w-48 mb-3" />
        <div className="flex flex-col gap-3 mt-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center gap-3">
              <Bone className="h-3 w-16" />
              <Bone className="h-3 flex-1 rounded-full" />
              <Bone className="h-3 w-6" />
            </div>
          ))}
        </div>
      </Card>

      {/* Two-column bottom cards */}
      <div className="grid md:grid-cols-2 gap-4">
        <Card>
          <Bone className="h-4 w-28 mb-3" />
          <div className="flex flex-col gap-3 mt-3">
            <div className="flex items-center gap-3">
              <Bone className="h-3 w-16" />
              <Bone className="h-3 flex-1 rounded-full" />
              <Bone className="h-3 w-6" />
            </div>
            <div className="flex items-center gap-3">
              <Bone className="h-3 w-16" />
              <Bone className="h-3 flex-1 rounded-full" />
              <Bone className="h-3 w-6" />
            </div>
          </div>
        </Card>
        <Card>
          <Bone className="h-4 w-48 mb-3" />
          <div className="flex flex-col gap-3 mt-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <Bone className="h-3 w-16" />
                <Bone className="h-3 flex-1 rounded-full" />
                <Bone className="h-3 w-6" />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}

export default function AdminAnalyticsPage() {
  const router = useRouter();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState(null);
  const [modules, setModules] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([api.adminGetStats(), api.adminGetUsers(), api.adminGetLessons()])
      .then(([s, u, m]) => {
        setStats(s);
        setUsers(u);
        setModules(m);
      })
      .catch((e) => setError(e.message));
  }, []);

  const loading = !stats || !users || !modules;

  const adminCount = users ? users.filter((u) => u.role === "admin").length : 0;
  const studentCount = users ? users.length - adminCount : 0;

  let signupBuckets = [];
  if (users) {
    const now = new Date();
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({ key: `${d.getFullYear()}-${d.getMonth()}`, label: d.toLocaleString(undefined, { month: "short" }), count: 0 });
    }
    users.forEach((u) => {
      const d = new Date(u.createdAt);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      const bucket = months.find((m) => m.key === key);
      if (bucket) bucket.count += 1;
    });
    signupBuckets = months;
  }
  const maxSignups = Math.max(1, ...signupBuckets.map((m) => m.count));

  const moduleBars = modules
    ? [...modules]
        .map((m) => ({ id: m.id, label: m.name, count: m.lessons.length }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 6)
    : [];
  const maxLessons = Math.max(1, ...moduleBars.map((m) => m.count));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display font-extrabold text-2xl text-cq-ink mb-1">Analytics</h1>
        <p className="text-sm text-cq-gray font-semibold">Usage insights.</p>
      </div>

      {error && (
        <Card>
          <p className="text-cq-redDark font-bold text-sm">{error}</p>
        </Card>
      )}

      {loading && !error && <AnalyticsSkeleton />}

      {!loading && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard icon={Users} label="Users" value={stats.userCount} onClick={() => router.push("/admin/users")} />
            <StatCard icon={Layers} label="Modules" value={stats.moduleCount} onClick={() => router.push("/admin/lessons")} />
            <StatCard icon={BookOpen} label="Lessons" value={stats.lessonCount} onClick={() => router.push("/admin/lessons")} />
            <StatCard icon={HelpCircle} label="Custom questions" value={stats.questionCount} onClick={() => router.push("/admin/lessons")} />
          </div>

          <Card>
            <SectionTitle>Signups (last 6 months)</SectionTitle>
            <div className="flex flex-col gap-2.5 mt-3">
              {signupBuckets.map((b) => (
                <Bar key={b.key} label={b.label} value={b.count} max={maxSignups} colorClass="bg-cq-blue" />
              ))}
            </div>
          </Card>

          <div className="grid md:grid-cols-2 gap-4">
            <Card>
              <SectionTitle>User roles</SectionTitle>
              <div className="flex flex-col gap-2.5 mt-3">
                <Bar
                  label="Students"
                  value={studentCount}
                  max={users.length || 1}
                  colorClass="bg-cq-green"
                  onClick={() => router.push("/admin/users")}
                />
                <Bar
                  label="Admins"
                  value={adminCount}
                  max={users.length || 1}
                  colorClass="bg-cq-blue"
                  onClick={() => router.push("/admin/users")}
                />
              </div>
              <div className="flex items-center gap-1.5 mt-3 text-xs font-bold text-cq-gray">
                <ShieldCheck size={13} /> {adminCount} admin{adminCount === 1 ? "" : "s"} with dashboard access
              </div>
            </Card>

            <Card>
              <SectionTitle>Top modules by lesson count</SectionTitle>
              <div className="flex flex-col gap-2.5 mt-3">
                {moduleBars.length === 0 && (
                  <p className="text-sm text-cq-gray font-semibold">No modules yet.</p>
                )}
                {moduleBars.map((m) => (
                  <Bar
                    key={m.id}
                    label={m.label}
                    value={m.count}
                    max={maxLessons}
                    colorClass="bg-cq-yellow"
                    onClick={() => router.push("/admin/lessons")}
                  />
                ))}
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}