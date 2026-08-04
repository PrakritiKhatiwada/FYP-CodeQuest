"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Flame, Target, Trophy } from "lucide-react";
import { Card, SectionTitle } from "./UI";
import { api } from "../lib/api";
import { useAppData } from "../context/AppDataContext";

export default function RightPanel() {
  const { progress } = useAppData();
  const [quests, setQuests] = useState(null);
  const [leaders, setLeaders] = useState(null);

  useEffect(() => {
    api.getQuests().then(setQuests).catch(() => setQuests([]));
    api.getLeaderboard().then(setLeaders).catch(() => setLeaders([]));
  }, [progress?.xp, progress?.streak]);

  return (
    <aside className="hidden xl:flex flex-col w-80 flex-shrink-0 px-4 py-6 gap-4">
      <Card className="bg-cq-yellowDark/10 border-cq-yellow flex items-center gap-3">
        <Flame size={32} fill="#FFC800" color="#E5B400" />
        <div>
          <div className="font-extrabold font-display text-cq-ink text-lg">{progress?.streak ?? 0} day streak</div>
          <div className="text-xs text-cq-gray font-semibold">Come back tomorrow to keep it up!</div>
        </div>
      </Card>

      <Card>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Target size={20} className="text-cq-green" />
            <span className="font-display font-extrabold text-cq-ink">Daily Quests</span>
          </div>
          <Link href="/quests" className="text-xs font-extrabold text-cq-blue hover:underline">
            VIEW ALL
          </Link>
        </div>
        <div className="flex flex-col gap-3">
          {(quests ?? []).slice(0, 3).map((q) => (
            <div key={q.id}>
              <div className="flex items-center justify-between text-xs font-bold mb-1">
                <span className="text-cq-ink">
                  {q.icon} {q.title}
                </span>
                <span className="text-cq-gray">
                  {q.progress}/{q.target}
                </span>
              </div>
              <div className="h-2 rounded-full bg-cq-grayLight overflow-hidden">
                <div
                  className={`h-full rounded-full ${q.completed ? "bg-cq-green" : "bg-cq-yellow"}`}
                  style={{ width: `${Math.min(100, (q.progress / q.target) * 100)}%` }}
                />
              </div>
            </div>
          ))}
          {quests === null && <div className="text-xs text-cq-gray font-semibold">Loading quests…</div>}
        </div>
      </Card>

      <Card>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Trophy size={20} className="text-cq-yellowDark" />
            <span className="font-display font-extrabold text-cq-ink">Leaderboard</span>
          </div>
          <Link href="/leaderboard" className="text-xs font-extrabold text-cq-blue hover:underline">
            VIEW ALL
          </Link>
        </div>
        <div className="flex flex-col gap-2">
          {(leaders ?? []).slice(0, 5).map((p) => (
            <div
              key={p.rank}
              className={`flex items-center gap-2 px-2 py-1.5 rounded-xl text-sm font-bold ${
                p.isYou ? "bg-cq-blue/10 text-cq-blueDark" : "text-cq-ink"
              }`}
            >
              <span className="w-5 text-cq-gray text-xs font-extrabold">{p.rank}</span>
              <span className="text-lg">{p.avatar}</span>
              <span className="flex-1 truncate">{p.name}</span>
              <span className="text-cq-gray text-xs">{p.xp} XP</span>
            </div>
          ))}
          {leaders === null && <div className="text-xs text-cq-gray font-semibold">Loading leaderboard…</div>}
        </div>
      </Card>
    </aside>
  );
}
