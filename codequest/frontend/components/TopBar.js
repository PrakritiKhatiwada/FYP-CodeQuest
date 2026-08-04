"use client";

import { Flame, Gem, Heart } from "lucide-react";
import { StatPill } from "./UI";
import { useAppData } from "../context/AppDataContext";

export default function TopBar({ showLogo = true }) {
  const { progress, meta } = useAppData();
  const streak = progress?.streak ?? 0;
  const xp = progress?.xp ?? 0;
  const hearts = progress?.hearts ?? meta?.heartsMax ?? 5;

  return (
    <div className="flex items-center justify-between px-4 py-3 flex-shrink-0 border-b-2 border-cq-grayLight lg:border-b-0">
      {showLogo && (
        <div className="flex items-center gap-1.5 lg:hidden">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-extrabold bg-cq-green">
            {"</>"}
          </div>
          <span className="font-extrabold text-sm text-cq-green font-display">CodeQuest</span>
        </div>
      )}
      <div className="flex items-center gap-4 ml-auto">
        <StatPill icon={<Flame size={20} fill="#FFC800" color="#E5B400" />} value={streak} colorClass="text-cq-yellowDark" />
        <StatPill icon={<Gem size={18} fill="#1CB0F6" color="#1899D6" />} value={xp} colorClass="text-cq-blueDark" />
        <StatPill icon={<Heart size={20} fill="#FF4B4B" color="#EA2B2B" />} value={hearts} colorClass="text-cq-redDark" />
      </div>
    </div>
  );
}
