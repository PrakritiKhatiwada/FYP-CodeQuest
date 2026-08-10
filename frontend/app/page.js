"use client";

import { useState } from "react";
import { UnitPath } from "../components/LessonPath";
import LessonScreen from "../components/LessonScreen";
import { useAppData } from "../context/AppDataContext";

export default function LearnPage() {
  const { modules, meta, refreshProgress } = useAppData();
  const [activeLessonId, setActiveLessonId] = useState(null);

  if (!modules) return null;

  function openLesson(lesson) {
    if (lesson.status === "locked") return;
    setActiveLessonId(lesson.id);
  }

  return (
    <>
      <div className="max-w-2xl mx-auto pb-10">
        {modules.map((mod) => (
          <UnitPath key={mod.id} mod={mod} onOpen={openLesson} />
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
    </>
  );
}
