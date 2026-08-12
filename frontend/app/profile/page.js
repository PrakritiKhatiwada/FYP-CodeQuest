"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Flame, Gem, LogOut, RotateCcw, Trophy, User } from "lucide-react";
import { Card, SectionTitle, BigButton } from "../../components/UI";
import { api } from "../../lib/api";
import { useAppData } from "../../context/AppDataContext";
import { useAuth } from "../../context/AuthContext";

// ---- Skeleton building blocks ----------------------------------------

function Bone({ className = "" }) {
  return <div className={`animate-pulse rounded-lg bg-cq-grayLight/70 ${className}`} />;
}

function ProfileSkeleton() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <div className="flex items-center gap-4 mb-6">
        <Bone className="w-16 h-16 rounded-full flex-shrink-0" />
        <div className="flex flex-col gap-2">
          <Bone className="h-6 w-40" />
          <Bone className="h-3 w-48" />
          <Bone className="h-3 w-32" />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-6">
        {[0, 1, 2].map((i) => (
          <Card key={i} className="flex flex-col items-center gap-2 py-4">
            <Bone className="w-6 h-6 rounded-full" />
            <Bone className="h-5 w-10" />
            <Bone className="h-3 w-16" />
          </Card>
        ))}
      </div>

      <Bone className="h-4 w-36 mb-2" />
      <div className="flex flex-col gap-2 mb-6">
        {[0, 1, 2].map((i) => (
          <Card key={i} className="flex items-center gap-3">
            <Bone className="h-4 flex-1" />
            <Bone className="w-32 h-2 rounded-full" />
            <Bone className="h-3 w-10" />
          </Card>
        ))}
      </div>

      <Bone className="h-4 w-32 mb-2" />
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Card key={i} className="flex flex-col items-center gap-2 py-4">
            <Bone className="w-8 h-8 rounded-full" />
            <Bone className="h-3 w-20" />
            <Bone className="h-2 w-24" />
          </Card>
        ))}
      </div>

      <div className="max-w-xs flex flex-col gap-3">
        <Bone className="h-12 w-full rounded-2xl" />
        <Bone className="h-12 w-full rounded-2xl" />
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const { reload } = useAppData();
  const { logout } = useAuth();
  const router = useRouter();
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState(null);
  const [resetting, setResetting] = useState(false);

  function load() {
    api
      .getProfile()
      .then(setProfile)
      .catch((e) => setError(e.message));
  }

  useEffect(load, []);

  async function handleReset() {
    if (!confirm("Reset all progress, XP and streak? This can't be undone.")) return;
    setResetting(true);
    try {
      await api.resetProgress();
      load();
      await reload();
    } finally {
      setResetting(false);
    }
  }

  async function handleLogout() {
    await logout();
    router.replace("/login");
  }

  if (error) return <p className="p-6 text-cq-redDark font-bold text-sm">{error}</p>;
  if (!profile) return <ProfileSkeleton />;

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <div className="flex items-center gap-4 mb-6">
        <div className="w-16 h-16 rounded-full bg-cq-blue flex items-center justify-center flex-shrink-0">
          <User size={32} className="text-white" />
        </div>
        <div>
          <h1 className="font-display font-extrabold text-2xl text-cq-ink">{profile.name}</h1>
          <p className="text-xs text-cq-gray font-semibold">{profile.email}</p>
          <p className="text-xs text-cq-gray font-semibold">
            Joined {new Date(profile.joinedAt).toLocaleDateString()}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-6">
        <Card className="flex flex-col items-center gap-1 py-4">
          <Flame size={22} fill="#FFC800" color="#E5B400" />
          <span className="font-extrabold font-display text-lg">{profile.streak}</span>
          <span className="text-[11px] text-cq-gray font-bold">Day streak</span>
        </Card>
        <Card className="flex flex-col items-center gap-1 py-4">
          <Gem size={22} fill="#1CB0F6" color="#1899D6" />
          <span className="font-extrabold font-display text-lg">{profile.xp}</span>
          <span className="text-[11px] text-cq-gray font-bold">Total XP</span>
        </Card>
        <Card className="flex flex-col items-center gap-1 py-4">
          <Trophy size={22} className="text-cq-yellowDark" />
          <span className="font-extrabold font-display text-lg">
            {profile.lessonsCompleted}/{profile.totalLessons}
          </span>
          <span className="text-[11px] text-cq-gray font-bold">Lessons done</span>
        </Card>
      </div>

      <SectionTitle>Course progress</SectionTitle>
      <div className="flex flex-col gap-2 mb-6">
        {profile.moduleProgress.map((m) => (
          <Card key={m.id} className="flex items-center gap-3">
            <span className="flex-1 font-bold font-display text-cq-ink text-sm">
              Unit {m.unit} · {m.name}
            </span>
            <div className="w-32 h-2 rounded-full bg-cq-grayLight overflow-hidden">
              <div
                className="h-full rounded-full bg-cq-green"
                style={{ width: `${(m.done / m.total) * 100}%` }}
              />
            </div>
            <span className="text-xs text-cq-gray font-bold w-10 text-right">
              {m.done}/{m.total}
            </span>
          </Card>
        ))}
      </div>

      <SectionTitle>Achievements</SectionTitle>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8">
        {profile.achievements.map((a) => (
          <Card
            key={a.id}
            className={`flex flex-col items-center text-center gap-1 py-4 ${a.unlocked ? "" : "opacity-40 grayscale"}`}
          >
            <span className="text-3xl">{a.icon}</span>
            <span className="font-extrabold font-display text-sm text-cq-ink">{a.title}</span>
            <span className="text-[11px] text-cq-gray font-semibold">{a.description}</span>
          </Card>
        ))}
      </div>

      <div className="max-w-xs flex flex-col gap-3">
        <BigButton
          onClick={handleReset}
          disabled={resetting}
          color="red"
          label={
            <span className="flex items-center justify-center gap-2">
              <RotateCcw size={16} /> {resetting ? "RESETTING…" : "RESET PROGRESS"}
            </span>
          }
        />
        <BigButton
          onClick={handleLogout}
          color="gray"
          label={
            <span className="flex items-center justify-center gap-2 text-cq-ink">
              <LogOut size={16} /> LOG OUT
            </span>
          }
        />
      </div>
    </div>
  );
}
