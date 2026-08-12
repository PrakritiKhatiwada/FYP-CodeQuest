"use client";

import { useEffect, useState } from "react";
import { Trophy } from "lucide-react";
import { Card } from "../../components/UI";
import { api } from "../../lib/api";

// ---- Skeleton building blocks ----------------------------------------

function Bone({ className = "" }) {
  return <div className={`animate-pulse rounded-lg bg-cq-grayLight/70 ${className}`} />;
}

function LeaderboardSkeleton() {
  return (
    <Card className="p-2">
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <div
          key={i}
          className={`flex items-center gap-3 px-3 py-3 rounded-xl ${
            i !== 7 ? "border-b border-cq-grayLight" : ""
          }`}
        >
          <Bone className="w-7 h-7 rounded-full flex-shrink-0" />
          <Bone className="w-7 h-7 rounded-full flex-shrink-0" />
          <Bone className="h-4 flex-1" />
          <Bone className="h-4 w-12 flex-shrink-0" />
        </div>
      ))}
    </Card>
  );
}

export default function LeaderboardPage() {
  const [leaders, setLeaders] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api
      .getLeaderboard()
      .then(setLeaders)
      .catch((e) => setError(e.message));
  }, []);

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <div className="flex items-center gap-2 mb-1">
        <Trophy className="text-cq-yellowDark" size={24} />
        <h1 className="font-display font-extrabold text-2xl text-cq-ink">Leaderboard</h1>
      </div>
      <p className="text-sm text-cq-gray font-semibold mb-6">This week's top XP earners.</p>

      {error && <p className="text-cq-redDark font-bold text-sm mb-4">{error}</p>}

      {leaders === null && !error ? (
        <LeaderboardSkeleton />
      ) : (
        <Card className="p-2">
          {(leaders ?? []).map((p) => (
            <div
              key={p.rank}
              className={`flex items-center gap-3 px-3 py-3 rounded-xl ${
                p.isYou ? "bg-cq-blue/10" : ""
              } ${p.rank !== (leaders?.length ?? 0) ? "border-b border-cq-grayLight" : ""}`}
            >
              <span
                className={`w-7 h-7 rounded-full flex items-center justify-center font-extrabold text-xs flex-shrink-0 ${
                  p.rank <= 3 ? "bg-cq-yellow text-white" : "bg-cq-grayLight text-cq-gray"
                }`}
              >
                {p.rank}
              </span>
              <span className="text-2xl">{p.avatar}</span>
              <span className={`flex-1 font-extrabold font-display ${p.isYou ? "text-cq-blueDark" : "text-cq-ink"}`}>
                {p.name}
                {p.isYou && <span className="ml-2 text-[10px] uppercase text-cq-blue">You</span>}
              </span>
              <span className="font-bold text-cq-gray text-sm">{p.xp} XP</span>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
