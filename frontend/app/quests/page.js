"use client";

import { useEffect, useState } from "react";
import { Check, Gem, Target } from "lucide-react";
import { Card } from "../../components/UI";
import { api } from "../../lib/api";

// ---- Skeleton building blocks ----------------------------------------

function Bone({ className = "" }) {
  return <div className={`animate-pulse rounded-lg bg-cq-grayLight/70 ${className}`} />;
}

function QuestsSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      {[0, 1, 2, 3].map((i) => (
        <Card key={i} className="flex items-center gap-4">
          <Bone className="w-12 h-12 rounded-full flex-shrink-0" />
          <div className="flex-1 flex flex-col gap-2">
            <Bone className="h-4 w-2/3" />
            <Bone className="h-2 w-full rounded-full" />
          </div>
          <Bone className="h-4 w-10 flex-shrink-0" />
        </Card>
      ))}
    </div>
  );
}

export default function QuestsPage() {
  const [quests, setQuests] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api
      .getQuests()
      .then(setQuests)
      .catch((e) => setError(e.message));
  }, []);

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <div className="flex items-center gap-2 mb-1">
        <Target className="text-cq-green" size={24} />
        <h1 className="font-display font-extrabold text-2xl text-cq-ink">Daily Quests</h1>
      </div>
      <p className="text-sm text-cq-gray font-semibold mb-6">Finish these before the day ends for bonus XP.</p>

      {error && <p className="text-cq-redDark font-bold text-sm mb-4">{error}</p>}

      {quests === null && !error ? (
        <QuestsSkeleton />
      ) : (
        <div className="flex flex-col gap-3">
          {(quests ?? []).map((q) => (
            <Card key={q.id} className="flex items-center gap-4">
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl flex-shrink-0 ${
                  q.completed ? "bg-cq-greenBg" : "bg-cq-bgSoft"
                }`}
              >
                {q.completed ? <Check className="text-cq-green" size={24} strokeWidth={3} /> : q.icon}
              </div>
              <div className="flex-1">
                <div className="font-extrabold font-display text-cq-ink mb-1">{q.title}</div>
                <div className="h-2 rounded-full bg-cq-grayLight overflow-hidden">
                  <div
                    className={`h-full rounded-full ${q.completed ? "bg-cq-green" : "bg-cq-yellow"}`}
                    style={{ width: `${Math.min(100, (q.progress / q.target) * 100)}%` }}
                  />
                </div>
              </div>
              <div className="flex items-center gap-1 font-extrabold text-cq-blueDark text-sm flex-shrink-0">
                <Gem size={16} fill="#1CB0F6" color="#1899D6" />+{q.reward}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
