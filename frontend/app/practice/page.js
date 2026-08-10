"use client";

import { useState } from "react";
import { Check, Dumbbell, Lock, Star } from "lucide-react";
import { Card, SectionTitle } from "../../components/UI";
import LessonScreen from "../../components/LessonScreen";
import { useAppData } from "../../context/AppDataContext";

const STATUS_STYLE = {
  locked: { icon: Lock, className: "text-cq-gray", bg: "bg-cq-grayLight" },
  unlocked: { icon: Star, className: "text-white", bg: "bg-cq-blue" },
  done: { icon: Check, className: "text-white", bg: "bg-cq-yellow" },
};

export default function PracticePage() {
  const { modules, meta, refreshProgress } = useAppData();
  const [activeLessonId, setActiveLessonId] = useState(null);

  if (!modules) return null;

  function openLesson(lesson) {
    if (lesson.status === "locked") return;
    setActiveLessonId(lesson.id);
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <div className="flex items-center gap-2 mb-1">
        <Dumbbell className="text-cq-green" size={24} />
        <h1 className="font-display font-extrabold text-2xl text-cq-ink">Practice</h1>
      </div>
      <p className="text-sm text-cq-gray font-semibold mb-6">
        Pick any unlocked lesson to review it and pick up a little extra XP.
      </p>

      <div className="flex flex-col gap-6">
        {modules.map((mod) => (
          <div key={mod.id}>
            <SectionTitle>
              Unit {mod.unit} · {mod.name}
            </SectionTitle>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {mod.lessons.map((lesson) => {
                const style = STATUS_STYLE[lesson.status];
                const Icon = style.icon;
                const disabled = lesson.status === "locked";
                return (
                  <button
                    key={lesson.id}
                    onClick={() => openLesson(lesson)}
                    disabled={disabled}
                    className={`text-left ${disabled ? "cursor-not-allowed opacity-60" : "hover:border-cq-blue"}`}
                  >
                    <Card className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${style.bg}`}>
                        <Icon size={18} className={style.className} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-extrabold font-display text-cq-ink truncate">{lesson.title}</div>
                        <div className="text-xs text-cq-gray font-semibold">
                          {lesson.questionCount} questions · {lesson.xp} XP
                        </div>
                      </div>
                    </Card>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {activeLessonId && (
        <LessonScreen
          lessonId={activeLessonId}
          heartsMax={meta?.heartsMax ?? 5}
          onClose={() => {
            setActiveLessonId(null);
            refreshProgress();
          }}
          onComplete={refreshProgress}
        />
      )}
    </div>
  );
}
