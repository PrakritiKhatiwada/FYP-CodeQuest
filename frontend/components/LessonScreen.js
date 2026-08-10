"use client";

import { useEffect, useState } from "react";
import { X, Heart, Check, Star, Gem, RotateCcw } from "lucide-react";
import { BigButton } from "./UI";
import { api } from "../lib/api";

export default function LessonScreen({ lessonId, heartsMax, onClose, onComplete }) {
  const [lesson, setLesson] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [queue, setQueue] = useState([]); // remaining question indices to answer; wrong ones get pushed to the back
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [hearts, setHearts] = useState(heartsMax);
  const [selected, setSelected] = useState(null);
  const [textAnswer, setTextAnswer] = useState("");
  const [feedback, setFeedback] = useState(null); // { correct, hint, correctOption }
  const [checking, setChecking] = useState(false);
  const [lessonDone, setLessonDone] = useState(false);
  const [outOfHearts, setOutOfHearts] = useState(false);
  const [earnedThisLesson, setEarnedThisLesson] = useState(0);

  function startQueueFor(data) {
    setQueue(data.questions.map((_, i) => i));
    setTotalQuestions(data.questions.length);
  }

  function loadLesson() {
    setLoadError(null);
    return api
      .getLesson(lessonId)
      .then((data) => {
        setLesson(data);
        startQueueFor(data);
      })
      .catch((e) => setLoadError(e.message));
  }

  useEffect(() => {
    let cancelled = false;
    setLoadError(null);
    api
      .getLesson(lessonId)
      .then((data) => {
        if (cancelled) return;
        setLesson(data);
        startQueueFor(data);
      })
      .catch((e) => !cancelled && setLoadError(e.message));
    return () => {
      cancelled = true;
    };
  }, [lessonId]);

  function resetAttemptState() {
    if (lesson) startQueueFor(lesson);
    setHearts(heartsMax);
    setSelected(null);
    setTextAnswer("");
    setFeedback(null);
    setLessonDone(false);
    setOutOfHearts(false);
    setEarnedThisLesson(0);
  }

  async function handleCheck() {
    const qIndex = queue[0];
    setChecking(true);
    try {
      const result = await api.checkAnswer(lessonId, qIndex, { selected, textAnswer });
      setFeedback(result);
      if (result.correct) {
        setEarnedThisLesson((e) => e + result.earnedXp);
      } else {
        setHearts((h) => Math.max(0, h - 1));
        api.loseHeart().catch(() => {});
      }
    } catch (e) {
      setLoadError(e.message);
    } finally {
      setChecking(false);
    }
  }

  async function handleNext() {
    if (feedback && !feedback.correct && hearts <= 0) {
      setOutOfHearts(true);
      return;
    }

    const [current, ...rest] = queue;
    // Wrong answers go back to the end of the queue so the student sees them again
    // before the lesson can be marked complete; correct ones drop off for good.
    const nextQueue = feedback?.correct ? rest : [...rest, current];

    setFeedback(null);
    setSelected(null);
    setTextAnswer("");
    setQueue(nextQueue);

    if (nextQueue.length === 0) {
      try {
        await api.completeLesson(lessonId, earnedThisLesson);
      } catch (e) {
        setLoadError(e.message);
      }
      setLessonDone(true);
      onComplete?.();
    }
  }

  async function restartLesson() {
    resetAttemptState();
    api.refillHearts().catch(() => {});
  }

  if (loadError) {
    return (
      <FullScreenCenter>
        <p className="text-cq-redDark font-bold mb-4">{loadError}</p>
        <div className="w-full max-w-xs flex flex-col gap-2">
          <BigButton
            onClick={lesson ? () => setLoadError(null) : loadLesson}
            label="TRY AGAIN"
            color="blue"
          />
          <button onClick={onClose} className="w-full py-3 font-extrabold text-sm text-cq-gray">
            BACK TO PATH
          </button>
        </div>
      </FullScreenCenter>
    );
  }

  if (!lesson) {
    return (
      <FullScreenCenter>
        <p className="text-cq-gray font-bold font-display">Loading lesson…</p>
      </FullScreenCenter>
    );
  }

  if (outOfHearts) return <OutOfHearts onRestart={restartLesson} onClose={onClose} />;
  if (lessonDone) return <LessonComplete xp={earnedThisLesson} onContinue={onClose} />;

  if (queue.length === 0) {
    return (
      <FullScreenCenter>
        <p className="text-cq-gray font-bold font-display">Loading lesson…</p>
      </FullScreenCenter>
    );
  }

  const qIndex = queue[0];
  const q = lesson.questions[qIndex];
  const answered = feedback !== null;
  const resolved = totalQuestions - queue.length;
  const pct = Math.round(((resolved + (answered ? 1 : 0)) / totalQuestions) * 100);

  return (
    <div className="fixed inset-0 z-50 bg-white flex flex-col">
      <div className="flex items-center gap-3 px-4 py-4 flex-shrink-0 max-w-2xl w-full mx-auto">
        <button onClick={onClose} aria-label="Close lesson">
          <X size={26} className="text-cq-gray" />
        </button>
        <div className="flex-1 h-3 rounded-full bg-cq-grayLight">
          <div
            className="h-full rounded-full bg-cq-green transition-all duration-300"
            style={{ width: `${Math.max(6, pct)}%` }}
          />
        </div>
        <div className="flex items-center gap-1 font-extrabold text-cq-redDark">
          <Heart size={20} fill="#FF4B4B" color="#EA2B2B" />
          {hearts}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto cq-scroll px-5 flex justify-center">
        <div className="w-full max-w-md pt-4">
          <p className="text-xl font-extrabold mb-5 text-cq-ink font-display">{q.prompt}</p>

          {q.type === "mcq" && (
            <div className="flex flex-col gap-3">
              {q.options.map((opt, i) => (
                <McqOption
                  key={i}
                  opt={opt}
                  i={i}
                  feedback={feedback}
                  selected={selected}
                  answered={answered}
                  onSelect={() => setSelected(i)}
                />
              ))}
            </div>
          )}

          {(q.type === "fill" || q.type === "code") && (
            <div>
              {q.code && (
                <pre className="p-3 rounded-xl text-sm mb-3 overflow-x-auto font-mono bg-cq-bgSoft text-cq-ink border-2 border-cq-grayLight">
                  {q.code}
                </pre>
              )}
              <textarea
                disabled={answered}
                value={textAnswer}
                onChange={(e) => setTextAnswer(e.target.value)}
                placeholder={q.type === "code" ? "Type your code here…" : "Type the missing piece…"}
                rows={q.type === "code" ? 3 : 1}
                className={`w-full px-3 py-3 rounded-xl text-sm font-mono outline-none resize-none border-2 ${
                  feedback && !feedback.correct ? "cq-shake" : ""
                } ${answered ? (feedback.correct ? "border-cq-green" : "border-cq-red") : "border-cq-grayLight"}`}
              />
            </div>
          )}
        </div>
      </div>

      <div
        className={`flex-shrink-0 px-5 py-4 ${
          answered ? (feedback.correct ? "bg-cq-greenBg" : "bg-[#FFDFE0]") : "bg-white border-t-2 border-cq-grayLight"
        }`}
      >
        <div className="max-w-md mx-auto">
          {answered && (
            <div className="cq-slideup mb-3">
              <p
                className={`font-extrabold text-base flex items-center gap-2 ${
                  feedback.correct ? "text-cq-greenDark" : "text-cq-redDark"
                }`}
              >
                {feedback.correct ? (
                  <>
                    <Check size={20} strokeWidth={4} /> Nicely done!
                  </>
                ) : (
                  <>
                    <X size={20} strokeWidth={4} /> Correct solution:
                  </>
                )}
              </p>
              {!feedback.correct && feedback.hint && (
                <p className="text-sm font-semibold mt-1 font-mono text-cq-redDark">{feedback.hint}</p>
              )}
            </div>
          )}
          {!answered ? (
            <BigButton
              onClick={handleCheck}
              disabled={checking || (q.type === "mcq" ? selected === null : textAnswer.trim() === "")}
              label={checking ? "CHECKING…" : "CHECK"}
              color="green"
            />
          ) : (
            <BigButton onClick={handleNext} label="CONTINUE" color={feedback.correct ? "green" : "red"} />
          )}
        </div>
      </div>
    </div>
  );
}

function FullScreenCenter({ children }) {
  return (
    <div className="fixed inset-0 z-50 bg-white flex flex-col items-center justify-center text-center px-6">
      {children}
    </div>
  );
}

function McqOption({ opt, i, feedback, selected, answered, onSelect }) {
  const isSelected = selected === i;
  const isCorrectOpt = answered && feedback.correctOption === i;
  const isWrongSelected = answered && isSelected && !isCorrectOpt;

  let classes = "border-cq-grayLight bg-white text-cq-ink";
  if (isSelected && !answered) classes = "border-cq-blue bg-[#DDF4FF] text-cq-blueDark";
  if (isCorrectOpt) classes = "border-cq-green bg-cq-greenBg text-cq-greenDark";
  if (isWrongSelected) classes = "border-cq-red bg-[#FFDFE0] text-cq-redDark";

  return (
    <button
      disabled={answered}
      onClick={onSelect}
      className={`cq-btn text-left px-4 py-3 rounded-2xl font-bold text-base border-2 font-body ${classes} ${
        isWrongSelected ? "cq-shake" : ""
      }`}
      style={{ "--sh": "#E5E5E5" }}
    >
      {opt}
    </button>
  );
}

function LessonComplete({ xp, onContinue }) {
  return (
    <div className="fixed inset-0 z-50 bg-white flex flex-col items-center justify-center text-center gap-3 px-6 cq-pop">
      <div className="w-20 h-20 rounded-full flex items-center justify-center bg-cq-greenBg">
        <Star size={40} fill="#58CC02" color="#46A302" />
      </div>
      <h2 className="text-2xl font-extrabold text-cq-ink font-display">Lesson Complete!</h2>
      <div className="flex items-center gap-2 mt-2 px-4 py-2 rounded-xl bg-cq-blue/10">
        <Gem size={20} fill="#1CB0F6" color="#1899D6" />
        <span className="font-extrabold text-lg text-cq-blueDark">+{xp} XP</span>
      </div>
      <div className="w-full max-w-xs mt-4">
        <BigButton onClick={onContinue} label="CONTINUE" color="green" />
      </div>
    </div>
  );
}

function OutOfHearts({ onRestart, onClose }) {
  return (
    <div className="fixed inset-0 z-50 bg-white flex flex-col items-center justify-center text-center gap-3 px-6 cq-pop">
      <div className="w-20 h-20 rounded-full flex items-center justify-center bg-[#FFDFE0]">
        <Heart size={40} color="#EA2B2B" />
      </div>
      <h2 className="text-2xl font-extrabold text-cq-ink font-display">Out of hearts!</h2>
      <p className="text-sm max-w-xs text-cq-gray">You've run out of hearts. Restart the lesson to try again.</p>
      <div className="w-full max-w-xs mt-4 flex flex-col gap-2">
        <BigButton
          onClick={onRestart}
          label={
            <span className="flex items-center justify-center gap-2">
              <RotateCcw size={18} /> RESTART LESSON
            </span>
          }
          color="blue"
        />
        <button onClick={onClose} className="w-full py-3 font-extrabold text-sm text-cq-gray">
          BACK TO PATH
        </button>
      </div>
    </div>
  );
}
