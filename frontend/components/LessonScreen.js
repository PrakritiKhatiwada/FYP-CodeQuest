"use client";

import { useEffect, useState } from "react";
import { X, Heart, Check, Star, Gem, RotateCcw } from "lucide-react";
import { BigButton } from "./UI";
import { api } from "../lib/api";

// Question types that require selecting exactly one option
const SINGLE_SELECT_TYPES = ["mcq"];
// Question types that allow selecting multiple options
const MULTI_SELECT_TYPES = ["msq", "multi", "multiple", "checkbox"];

export default function LessonScreen({ lessonId, heartsMax, onClose, onComplete }) {
  const [lesson, setLesson] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [queue, setQueue] = useState([]); // remaining question indices to answer; wrong ones get pushed to the back
  const [totalQuestions, setTotalQuestions] = useState(0);

  // hearts is now sourced from the SHARED backend progress, not reset to
  // heartsMax on every mount — otherwise losing a heart in one lesson would
  // silently "come back" full the next time any lesson is opened.
  const [hearts, setHearts] = useState(null); // null while we haven't fetched real progress yet
  const [heartsLoaded, setHeartsLoaded] = useState(false);

  const [selected, setSelected] = useState([]); // always an array now; single-select uses a 1-item array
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

  // Fetch the lesson content once.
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

  // Fetch the user's REAL current hearts from the backend, independent of
  // lesson content. This is what fixes hearts "refilling" when switching
  // lessons: we no longer assume the player starts every lesson at max.
  useEffect(() => {
    let cancelled = false;
    setHeartsLoaded(false);
    api
      .getProgress()
      .then((progress) => {
        if (cancelled) return;
        const real = Math.max(0, Math.min(heartsMax, progress.hearts ?? heartsMax));
        setHearts(real);
        setHeartsLoaded(true);
        if (real <= 0) {
          setOutOfHearts(true);
        }
      })
      .catch(() => {
        if (cancelled) return;
        // If we can't fetch real progress, fail safe to heartsMax rather
        // than blocking the lesson entirely.
        setHearts(heartsMax);
        setHeartsLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [lessonId, heartsMax]);

  function resetAttemptState() {
    if (lesson) startQueueFor(lesson);
    setSelected([]);
    setTextAnswer("");
    setFeedback(null);
    setLessonDone(false);
    setOutOfHearts(false);
    setEarnedThisLesson(0);
  }

  function isMultiSelect(q) {
    return MULTI_SELECT_TYPES.includes(q.type);
  }

  function isSingleSelect(q) {
    return SINGLE_SELECT_TYPES.includes(q.type);
  }

  function toggleOption(q, i) {
    if (isMultiSelect(q)) {
      setSelected((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]));
    } else {
      setSelected([i]);
    }
  }

  async function handleCheck() {
    const qIndex = queue[0];
    setChecking(true);
    try {
      // Send a single index for single-select (back-compat), array for multi-select
      const q = lesson.questions[qIndex];
      const payload = isMultiSelect(q)
        ? { selected, textAnswer }
        : { selected: selected[0] ?? null, textAnswer };

      const result = await api.checkAnswer(lessonId, qIndex, payload);
      setFeedback(result);
      if (result.correct) {
        setEarnedThisLesson((e) => e + result.earnedXp);
      } else {
        setHearts((h) => Math.max(0, (h ?? heartsMax) - 1));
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
    setSelected([]);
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
    // Hearts now regenerate on their own over time (see backend); this no
    // longer instantly refills them — it just resets the current lesson's
    // question queue and re-syncs with whatever the real heart count is.
    try {
      const progress = await api.getProgress();
      const real = Math.max(0, Math.min(heartsMax, progress.hearts ?? 0));
      setHearts(real);
      if (real <= 0) setOutOfHearts(true);
    } catch {
      // ignore — keep whatever we had before
    }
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

  if (!lesson || !heartsLoaded) {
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
  const multi = isMultiSelect(q);
  const single = isSingleSelect(q);
  const isChoiceType = multi || single;

  const canCheck = isChoiceType
    ? selected.length === 0
    : textAnswer.trim() === "";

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

          {multi && (
            <p className="text-xs font-bold text-cq-gray mb-3 uppercase tracking-wide">
              Select all that apply
            </p>
          )}

          {isChoiceType && (
            <div className="flex flex-col gap-3">
              {q.options.map((opt, i) => (
                <McqOption
                  key={i}
                  opt={opt}
                  i={i}
                  multi={multi}
                  feedback={feedback}
                  selected={selected}
                  answered={answered}
                  onSelect={() => toggleOption(q, i)}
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
              disabled={checking || canCheck}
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

function McqOption({ opt, i, multi, feedback, selected, answered, onSelect }) {
  const isSelected = selected.includes(i);

  // feedback.correctOption is a single index for mcq, or an array of indices for multi
  const correctSet = feedback
    ? new Set(
        Array.isArray(feedback.correctOption)
          ? feedback.correctOption
          : feedback.correctOption !== undefined && feedback.correctOption !== null
          ? [feedback.correctOption]
          : []
      )
    : new Set();

  const isCorrectOpt = answered && correctSet.has(i);
  const isWrongSelected = answered && isSelected && !isCorrectOpt;

  let classes = "border-cq-grayLight bg-white text-cq-ink";
  if (isSelected && !answered) classes = "border-cq-blue bg-[#DDF4FF] text-cq-blueDark";
  if (isCorrectOpt) classes = "border-cq-green bg-cq-greenBg text-cq-greenDark";
  if (isWrongSelected) classes = "border-cq-red bg-[#FFDFE0] text-cq-redDark";

  return (
    <button
      disabled={answered}
      onClick={onSelect}
      className={`cq-btn text-left px-4 py-3 rounded-2xl font-bold text-base border-2 font-body flex items-center gap-3 ${classes} ${
        isWrongSelected ? "cq-shake" : ""
      }`}
      style={{ "--sh": "#E5E5E5" }}
    >
      {multi && (
        <span
          className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 ${
            isSelected ? "bg-cq-blue border-cq-blue" : "border-cq-grayLight"
          }`}
        >
          {isSelected && <Check size={14} strokeWidth={4} className="text-white" />}
        </span>
      )}
      <span className="flex-1">{opt}</span>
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
      <p className="text-sm max-w-xs text-cq-gray">
        You've run out of hearts. Hearts refill over time — come back later, or check in again in a bit.
      </p>
      <div className="w-full max-w-xs mt-4 flex flex-col gap-2">
        <BigButton
          onClick={onRestart}
          label={
            <span className="flex items-center justify-center gap-2">
              <RotateCcw size={18} /> CHECK HEARTS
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