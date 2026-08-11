"use client";

import { useEffect, useState } from "react";
import { Trash2, Plus } from "lucide-react";
import { Card, SectionTitle, BigButton } from "../../../components/UI";
import { api } from "../../../lib/api";

const EMPTY_FORM = {
  type: "mcq",
  prompt: "",
  code: "",
  options: ["", "", "", ""],
  answer: "0",
  pattern: "",
  hint: "",
  placeholder: "",
};

// Confirmed shape from GET /admin/questions?lessonId=...:
//   { lessonId, lessonTitle, questions: [...] }
// This backend has no separate "built-in" question source — every
// question lives in one table, so all of them are admin-added/custom.
function normalizeLessonData(raw) {
  if (!raw) return { lessonTitle: "", custom: [] };
  return {
    lessonTitle: raw.lessonTitle ?? "",
    custom: Array.isArray(raw.questions) ? raw.questions : [],
  };
}

// ---- Skeleton building blocks ----------------------------------------

function Bone({ className = "" }) {
  return <div className={`animate-pulse rounded-lg bg-cq-grayLight/70 ${className}`} />;
}

function PageSkeleton() {
  // Shown immediately on mount, before modules ever arrives.
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Bone className="h-7 w-56" />
        <Bone className="h-4 w-80" />
      </div>

      <Card>
        <Bone className="h-4 w-16 mb-2" />
        <Bone className="h-12 w-full" />
      </Card>

      <QuestionsSkeleton />

      <Card>
        <Bone className="h-4 w-32 mb-3" />
        <Bone className="h-12 w-full mb-3" />
        <Bone className="h-12 w-full mb-3" />
        <Bone className="h-12 w-full" />
      </Card>
    </div>
  );
}

function QuestionsSkeleton() {
  // Shown while a lesson's questions are (re)loading, e.g. after switching lessons.
  return (
    <Card>
      <Bone className="h-4 w-40 mb-3" />
      <ul className="flex flex-col gap-2">
        {[0, 1, 2].map((i) => (
          <li key={i} className="px-3 py-3 rounded-xl bg-cq-grayLight/20">
            <Bone className="h-4 w-full" />
          </li>
        ))}
      </ul>
    </Card>
  );
}

export default function AdminQuestionsPage() {
  const [modules, setModules] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [lessonId, setLessonId] = useState(null);
  const [lessonData, setLessonData] = useState(null);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [questionsError, setQuestionsError] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);

  useEffect(() => {
    api
      .adminGetLessons()
      .then((data) => {
        setModules(data);
        const firstLesson = data[0]?.lessons?.[0]?.id;
        if (firstLesson) setLessonId(firstLesson);
      })
      .catch((e) => setLoadError(e.message));
  }, []);

  useEffect(() => {
    if (!lessonId) return;
    setQuestionsError(null);
    setLoadingQuestions(true);
    api
      .adminGetQuestions(lessonId)
      .then((raw) => {
        setLessonData(normalizeLessonData(raw));
      })
      .catch((e) => setQuestionsError(e.message))
      .finally(() => setLoadingQuestions(false));
  }, [lessonId]);

  function refreshQuestions() {
    return api.adminGetQuestions(lessonId).then((raw) => {
      setLessonData(normalizeLessonData(raw));
    });
  }

  async function handleAddQuestion(e) {
    e.preventDefault();
    setFormError(null);

    if (!form.prompt.trim()) {
      setFormError("Prompt is required.");
      return;
    }

    const body = {
      lessonId,
      type: form.type,
      prompt: form.prompt.trim(),
      hint: form.hint.trim() || undefined,
    };

    if (form.type === "mcq") {
      const options = form.options.map((o) => o.trim()).filter(Boolean);
      if (options.length < 2) {
        setFormError("Add at least 2 options.");
        return;
      }
      const answerIndex = Number(form.answer);
      if (Number.isNaN(answerIndex) || answerIndex < 0 || answerIndex >= options.length) {
        setFormError("Pick which option is correct.");
        return;
      }
      body.options = options;
      body.answer = answerIndex;
    } else if (form.type === "fill") {
      if (!form.code.trim()) {
        setFormError("Add the code/text with a blank for a fill-in-the-blank question.");
        return;
      }
      if (!form.answer.trim()) {
        setFormError("Add the expected answer.");
        return;
      }
      body.code = form.code.trim();
      body.answer = form.answer.trim();
    } else if (form.type === "code") {
      if (!form.pattern.trim()) {
        setFormError("Add a regex pattern the submitted code must match.");
        return;
      }
      body.pattern = form.pattern.trim();
      body.placeholder = form.placeholder.trim() || undefined;
    }

    setSubmitting(true);
    try {
      await api.adminCreateQuestion(body);
      setForm(EMPTY_FORM);
      await refreshQuestions();
    } catch (err) {
      setFormError(err.message || "Couldn't add the question.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    try {
      await api.adminDeleteQuestion(id);
      await refreshQuestions();
    } catch (err) {
      setQuestionsError(err.message);
    }
  }

  if (loadError) {
    return <p className="text-cq-redDark font-bold">{loadError}</p>;
  }

  if (!modules) {
    return <PageSkeleton />;
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display font-extrabold text-2xl text-cq-ink mb-1">Manage questions</h1>
        <p className="text-sm text-cq-gray font-semibold">
          Pick a lesson, then add extra questions students will see when they play it.
        </p>
      </div>

      <Card>
        <label className="block text-sm font-extrabold text-cq-gray mb-2">Lesson</label>
        <select
          value={lessonId ?? ""}
          onChange={(e) => setLessonId(e.target.value)}
          className="w-full px-4 py-3 rounded-xl border-2 border-cq-grayLight outline-none focus:border-cq-blue font-semibold text-sm"
        >
          {modules.map((mod) => (
            <optgroup key={mod.id} label={mod.name}>
              {mod.lessons.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.title} ({l.builtInQuestionCount} built-in)
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </Card>

      {questionsError && <p className="text-cq-redDark font-bold text-sm">{questionsError}</p>}

      {loadingQuestions && !lessonData ? (
        <QuestionsSkeleton />
      ) : (
        lessonData && (
          <>
            <Card>
              <SectionTitle>Questions{lessonData.lessonTitle ? ` for ${lessonData.lessonTitle}` : ""}</SectionTitle>
              {loadingQuestions ? (
                <ul className="flex flex-col gap-2">
                  {[0, 1, 2].map((i) => (
                    <li key={i} className="px-3 py-3 rounded-xl bg-cq-grayLight/20">
                      <Bone className="h-4 w-full" />
                    </li>
                  ))}
                </ul>
              ) : lessonData.custom.length === 0 ? (
                <p className="text-sm text-cq-gray font-semibold">No custom questions yet for this lesson.</p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {lessonData.custom.map((q) => (
                    <li
                      key={q.id}
                      className="flex items-start justify-between gap-2 px-3 py-2 rounded-xl bg-cq-greenBg text-sm font-semibold text-cq-ink"
                    >
                      <span>
                        <span className="uppercase text-xs font-extrabold text-cq-greenDark mr-2">{q.type}</span>
                        {q.prompt}
                      </span>
                      <button
                        onClick={() => handleDelete(q.id)}
                        aria-label="Delete question"
                        className="text-cq-redDark flex-shrink-0"
                      >
                        <Trash2 size={16} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card>
              <SectionTitle>Add a question</SectionTitle>
              <form onSubmit={handleAddQuestion} className="flex flex-col gap-3">
                <div>
                  <label className="block text-xs font-extrabold text-cq-gray mb-1">Type</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...EMPTY_FORM, type: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border-2 border-cq-grayLight outline-none focus:border-cq-blue font-semibold text-sm"
                  >
                    <option value="mcq">Multiple choice</option>
                    <option value="fill">Fill in the blank</option>
                    <option value="code">Write code (regex-checked)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-cq-gray mb-1">Prompt</label>
                  <input
                    value={form.prompt}
                    onChange={(e) => setForm({ ...form, prompt: e.target.value })}
                    placeholder="e.g. Which tag creates a hyperlink?"
                    className="w-full px-4 py-3 rounded-xl border-2 border-cq-grayLight outline-none focus:border-cq-blue font-semibold text-sm"
                  />
                </div>

                {form.type === "mcq" && (
                  <div className="flex flex-col gap-2">
                    <label className="block text-xs font-extrabold text-cq-gray">
                      Options (select the correct one)
                    </label>
                    {form.options.map((opt, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="correct-option"
                          checked={Number(form.answer) === i}
                          onChange={() => setForm({ ...form, answer: String(i) })}
                        />
                        <input
                          value={opt}
                          onChange={(e) => {
                            const options = [...form.options];
                            options[i] = e.target.value;
                            setForm({ ...form, options });
                          }}
                          placeholder={`Option ${i + 1}`}
                          className="flex-1 px-4 py-2.5 rounded-xl border-2 border-cq-grayLight outline-none focus:border-cq-blue font-semibold text-sm"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {form.type === "fill" && (
                  <>
                    <div>
                      <label className="block text-xs font-extrabold text-cq-gray mb-1">
                        Code/text with a blank (use ____ for the blank)
                      </label>
                      <input
                        value={form.code}
                        onChange={(e) => setForm({ ...form, code: e.target.value })}
                        placeholder="<____>Hello world</p>"
                        className="w-full px-4 py-3 rounded-xl border-2 border-cq-grayLight outline-none focus:border-cq-blue font-mono text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-extrabold text-cq-gray mb-1">Correct answer</label>
                      <input
                        value={form.answer}
                        onChange={(e) => setForm({ ...form, answer: e.target.value })}
                        placeholder="p"
                        className="w-full px-4 py-3 rounded-xl border-2 border-cq-grayLight outline-none focus:border-cq-blue font-mono text-sm"
                      />
                    </div>
                  </>
                )}

                {form.type === "code" && (
                  <>
                    <div>
                      <label className="block text-xs font-extrabold text-cq-gray mb-1">
                        Regex pattern the submitted code must match
                      </label>
                      <input
                        value={form.pattern}
                        onChange={(e) => setForm({ ...form, pattern: e.target.value })}
                        placeholder="<h1>\\s*Welcome\\s*<\\/h1>"
                        className="w-full px-4 py-3 rounded-xl border-2 border-cq-grayLight outline-none focus:border-cq-blue font-mono text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-extrabold text-cq-gray mb-1">
                        Placeholder shown to the student
                      </label>
                      <input
                        value={form.placeholder}
                        onChange={(e) => setForm({ ...form, placeholder: e.target.value })}
                        placeholder="<h1>Welcome</h1>"
                        className="w-full px-4 py-3 rounded-xl border-2 border-cq-grayLight outline-none focus:border-cq-blue font-mono text-sm"
                      />
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-xs font-extrabold text-cq-gray mb-1">Hint (optional)</label>
                  <input
                    value={form.hint}
                    onChange={(e) => setForm({ ...form, hint: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border-2 border-cq-grayLight outline-none focus:border-cq-blue font-semibold text-sm"
                  />
                </div>

                {formError && <p className="text-cq-redDark text-sm font-bold">{formError}</p>}

                <div className="flex items-center gap-2 mt-1">
                  <Plus size={18} className="text-cq-green" />
                  <div className="flex-1">
                    <BigButton
                      type="submit"
                      disabled={submitting}
                      label={submitting ? "ADDING…" : "ADD QUESTION"}
                      color="green"
                    />
                  </div>
                </div>
              </form>
            </Card>
          </>
        )
      )}
    </div>
  );
}