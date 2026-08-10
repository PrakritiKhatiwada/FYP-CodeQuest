"use client";

import { Lock, Check, Star } from "lucide-react";

const UNIT_BG = { blue: "bg-cq-blue", purple: "bg-cq-purple", green: "bg-cq-green" };
const NODE_BG = { blue: "#1CB0F6", purple: "#CE82FF", green: "#58CC02" };
const NODE_SHADOW = { blue: "#1899D6", purple: "#A568CC", green: "#46A302" };
const OFFSETS = [0, 55, 0, -55, 0, 55, 0, -55];
const UNIT_COLORS = ["blue", "purple", "green"];

export function UnitPath({ mod, onOpen }) {
  const color = UNIT_COLORS[(mod.unit - 1) % UNIT_COLORS.length];
  return (
    <div className="pt-2">
      <div className={`mx-4 my-4 rounded-2xl px-4 py-3 ${UNIT_BG[color]}`}>
        <div className="text-xs font-bold text-white/80">UNIT {mod.unit}</div>
        <div className="text-white font-extrabold text-lg font-display">{mod.name}</div>
      </div>
      <div className="flex flex-col items-center gap-6 py-2">
        {mod.lessons.map((lesson, i) => (
          <LessonNode
            key={lesson.id}
            lesson={lesson}
            state={lesson.status}
            color={color}
            offset={OFFSETS[i % OFFSETS.length]}
            onClick={() => onOpen(lesson, mod.id)}
          />
        ))}
      </div>
    </div>
  );
}

function LessonNode({ lesson, state, color, offset, onClick }) {
  const isCurrent = state === "unlocked";
  const bg = state === "locked" ? "#E5E5E5" : state === "done" ? "#FFC800" : NODE_BG[color];
  const shadow = state === "locked" ? "#cfcfcf" : state === "done" ? "#E5B400" : NODE_SHADOW[color];

  return (
    <div className="flex flex-col items-center" style={{ transform: `translateX(${offset}px)` }}>
      {isCurrent && (
        <div
          className="mb-1 px-3 py-1 rounded-xl text-xs font-extrabold uppercase bg-white font-display"
          style={{ color: NODE_BG[color], border: `2px solid ${NODE_BG[color]}` }}
        >
          Start
        </div>
      )}
      <button
        onClick={onClick}
        disabled={state === "locked"}
        className="cq-btn w-16 h-16 rounded-full flex items-center justify-center"
        style={{ background: bg, "--sh": shadow, cursor: state === "locked" ? "not-allowed" : "pointer" }}
      >
        {state === "locked" && <Lock size={22} className="text-cq-gray" />}
        {state === "unlocked" && <Star size={26} color="white" fill="white" />}
        {state === "done" && <Check size={26} color="white" strokeWidth={3.5} />}
      </button>
      <span
        className={`mt-1 text-xs font-bold text-center font-display ${state === "locked" ? "text-cq-gray" : "text-cq-ink"}`}
        style={{ maxWidth: 90 }}
      >
        {lesson.title}
      </span>
    </div>
  );
}
