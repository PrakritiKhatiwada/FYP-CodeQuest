"use client";

import { useEffect, useRef, useState } from "react";
import { Trash2, Plus, Pencil, X, GripVertical, ChevronUp, ChevronDown } from "lucide-react";
import { Card, SectionTitle, BigButton } from "../../../components/UI";
import { api } from "../../../lib/api";

const EMPTY_FORM = {
  type: "mcq",
  prompt: "",
  code: "",
  options: ["", "", "", ""],
  answer: "0",
  correctAnswers: [], // used by "multi" — indices of correct options
  pattern: "",
  hint: "",
  placeholder: "",
};

// Confirmed shape from GET /admin/questions?lessonId=...:
//   { lessonId, lessonTitle, questions: [...] }
function normalizeLessonData(raw) {
  if (!raw) return { lessonTitle: "", custom: [] };
  return {
    lessonTitle: raw.lessonTitle ?? "",
    custom: Array.isArray(raw.questions) ? raw.questions : [],
  };
}

// Turn a saved question (server shape) back into edit-form shape.
function questionToForm(q) {
  const hasOptions = q.type === "mcq" || q.type === "multi";
  return {
    type: q.type,
    prompt: q.prompt ?? "",
    code: q.code ?? "",
    options: hasOptions
      ? [...(q.options ?? []), "", "", "", ""].slice(0, Math.max(4, (q.options ?? []).length))
      : ["", "", "", ""],
    answer: q.answer !== undefined && q.answer !== null && !Array.isArray(q.answer) ? String(q.answer) : "0",
    correctAnswers: q.type === "multi" ? (Array.isArray(q.answer) ? q.answer : []) : [],
    pattern: q.pattern ?? "",
    hint: q.hint ?? "",
    placeholder: q.placeholder ?? "",
  };
}

// ---- Skeleton building blocks ----------------------------------------

function Bone({ className = "" }) {
  return <div className={`animate-pulse rounded-lg bg-cq-grayLight/70 ${className}`} />;
}

function PageSkeleton() {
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

  // --- edit state ---
  const [editingId, setEditingId] = useState(null); // null = add mode

  // --- reorder state ---
  const [dragIndex, setDragIndex] = useState(null);
  const [overIndex, setOverIndex] = useState(null);
  const [savingOrder, setSavingOrder] = useState(false);
  const dragging = useRef(false);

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
    setEditingId(null);
    setForm(EMPTY_FORM);
    api
      .adminGetQuestions(lessonId)
      .then((raw) => {
        setLessonData(normalizeLessonData(raw));
      })
      .catch((e) => setQuestionsError(e.message))
      .finally(() => setLoadingQuestions(false));
  }, [lessonId]);

  // Lock background scroll and allow Escape-to-close while the edit modal is open.
  useEffect(() => {
    if (editingId === null) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(e) {
      if (e.key === "Escape") cancelEdit();
    }
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editingId]);

  function refreshQuestions() {
    return api.adminGetQuestions(lessonId).then((raw) => {
      setLessonData(normalizeLessonData(raw));
    });
  }

  function toggleMultiAnswer(i) {
    setForm((f) => {
      const has = f.correctAnswers.includes(i);
      const correctAnswers = has
        ? f.correctAnswers.filter((x) => x !== i)
        : [...f.correctAnswers, i].sort((a, b) => a - b);
      return { ...f, correctAnswers };
    });
  }

  function buildBody() {
    const body = {
      lessonId,
      type: form.type,
      prompt: form.prompt.trim(),
      hint: form.hint.trim() || undefined,
    };

    if (form.type === "mcq") {
      const options = form.options.map((o) => o.trim()).filter(Boolean);
      if (options.length < 2) return { error: "Add at least 2 options." };
      const answerIndex = Number(form.answer);
      if (Number.isNaN(answerIndex) || answerIndex < 0 || answerIndex >= options.length) {
        return { error: "Pick which option is correct." };
      }
      body.options = options;
      body.answer = answerIndex;
    } else if (form.type === "multi") {
      const options = form.options.map((o) => o.trim()).filter(Boolean);
      if (options.length < 2) return { error: "Add at least 2 options." };
      const answerIndices = form.correctAnswers.filter((n) => n >= 0 && n < options.length);
      if (answerIndices.length < 1) return { error: "Pick at least one correct option." };
      body.options = options;
      body.answer = answerIndices;
    } else if (form.type === "fill") {
      if (!form.code.trim()) return { error: "Add the code/text with a blank for a fill-in-the-blank question." };
      if (!form.answer.trim()) return { error: "Add the expected answer." };
      body.code = form.code.trim();
      body.answer = form.answer.trim();
    } else if (form.type === "code") {
      if (!form.pattern.trim()) return { error: "Add a regex pattern the submitted code must match." };
      body.pattern = form.pattern.trim();
      body.placeholder = form.placeholder.trim() || undefined;
    }

    return { body };
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError(null);

    if (!form.prompt.trim()) {
      setFormError("Prompt is required.");
      return;
    }

    const { body, error } = buildBody();
    if (error) {
      setFormError(error);
      return;
    }

    setSubmitting(true);
    try {
      if (editingId) {
        await api.adminUpdateQuestion(editingId, body);
      } else {
        await api.adminCreateQuestion(body);
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      await refreshQuestions();
    } catch (err) {
      setFormError(err.message || "Couldn't save the question.");
    } finally {
      setSubmitting(false);
    }
  }

  function startEdit(q) {
    setEditingId(q.id);
    setForm(questionToForm(q));
    setFormError(null);
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError(null);
  }

  async function handleDelete(id) {
    try {
      await api.adminDeleteQuestion(id);
      if (editingId === id) cancelEdit();
      await refreshQuestions();
    } catch (err) {
      setQuestionsError(err.message);
    }
  }

  // --- reorder logic ---

  function moveItem(from, to) {
    if (!lessonData) return;
    const list = lessonData.custom;
    if (to < 0 || to >= list.length || from === to) return;

    const next = [...list];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);

    setLessonData({ ...lessonData, custom: next }); // optimistic
    persistOrder(next);
  }

  async function persistOrder(orderedList) {
    setSavingOrder(true);
    setQuestionsError(null);
    const orderedIds = orderedList.map((q) => q.id);
    try {
      await api.adminReorderQuestions(lessonId, orderedIds);
    } catch (err) {
      setQuestionsError(err.message || "Couldn't save the new order.");
      await refreshQuestions(); // roll back to server truth
    } finally {
      setSavingOrder(false);
    }
  }

  function handleDragStart(index) {
    dragging.current = true;
    setDragIndex(index);
  }

  function handleDragEnter(index) {
    if (!dragging.current || dragIndex === null || index === dragIndex) return;
    setOverIndex(index);
  }

  function handleDragEnd() {
    if (dragIndex !== null && overIndex !== null && dragIndex !== overIndex) {
      moveItem(dragIndex, overIndex);
    }
    dragging.current = false;
    setDragIndex(null);
    setOverIndex(null);
  }

  // ---- Shared form fields (used by both the "Add" card and the edit modal) ----

  function QuestionFormFields() {
    const hasOptions = form.type === "mcq" || form.type === "multi";

    return (
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div>
          <label className="block text-xs font-extrabold text-cq-gray mb-1">Type</label>
          <select
            value={form.type}
            onChange={(e) => setForm({ ...EMPTY_FORM, type: e.target.value })}
            disabled={!!editingId}
            className="w-full px-4 py-3 rounded-xl border-2 border-cq-grayLight outline-none focus:border-cq-blue font-semibold text-sm disabled:opacity-50"
          >
            <option value="mcq">Multiple choice</option>
            <option value="multi">Multiple correct answers</option>
            <option value="fill">Fill in the blank</option>
            <option value="code">Write code (regex-checked)</option>
          </select>
          {editingId && (
            <p className="text-xs text-cq-gray mt-1">
              Type can't be changed while editing — delete and re-add to change it.
            </p>
          )}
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

        {hasOptions && (
          <div className="flex flex-col gap-2">
            <label className="block text-xs font-extrabold text-cq-gray">
              Options ({form.type === "multi" ? "select all correct ones" : "select the correct one"})
            </label>
            {form.options.map((opt, i) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  type={form.type === "multi" ? "checkbox" : "radio"}
                  name={form.type === "multi" ? undefined : "correct-option"}
                  checked={form.type === "multi" ? form.correctAnswers.includes(i) : Number(form.answer) === i}
                  onChange={() =>
                    form.type === "multi" ? toggleMultiAnswer(i) : setForm({ ...form, answer: String(i) })
                  }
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
              label={submitting ? (editingId ? "SAVING…" : "ADDING…") : editingId ? "SAVE CHANGES" : "ADD QUESTION"}
              color="green"
            />
          </div>
        </div>
      </form>
    );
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
              <div className="flex items-center justify-between mb-1">
                <SectionTitle>Questions{lessonData.lessonTitle ? ` for ${lessonData.lessonTitle}` : ""}</SectionTitle>
                {savingOrder && <span className="text-xs font-bold text-cq-gray">Saving order…</span>}
              </div>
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
                  {lessonData.custom.map((q, index) => {
                    const isDragTarget = overIndex === index && dragIndex !== null && dragIndex !== index;
                    const isDragging = dragIndex === index;
                    const isBeingEdited = editingId === q.id;
                    return (
                      <li
                        key={q.id}
                        draggable
                        onDragStart={() => handleDragStart(index)}
                        onDragEnter={() => handleDragEnter(index)}
                        onDragOver={(e) => e.preventDefault()}
                        onDragEnd={handleDragEnd}
                        className={[
                          "flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold text-cq-ink transition-all",
                          isBeingEdited ? "bg-cq-blueBg ring-2 ring-cq-blue" : "bg-cq-greenBg",
                          isDragging ? "opacity-40" : "opacity-100",
                          isDragTarget ? "ring-2 ring-cq-green -translate-y-0.5" : "",
                        ].join(" ")}
                      >
                        <button
                          className="cursor-grab active:cursor-grabbing text-cq-gray/60 hover:text-cq-gray flex-shrink-0"
                          aria-label="Drag to reorder"
                          type="button"
                        >
                          <GripVertical size={16} />
                        </button>

                        <div className="flex flex-col flex-shrink-0">
                          <button
                            type="button"
                            onClick={() => moveItem(index, index - 1)}
                            disabled={index === 0}
                            className="text-cq-gray/60 hover:text-cq-gray disabled:opacity-20"
                            aria-label="Move up"
                          >
                            <ChevronUp size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveItem(index, index + 1)}
                            disabled={index === lessonData.custom.length - 1}
                            className="text-cq-gray/60 hover:text-cq-gray disabled:opacity-20"
                            aria-label="Move down"
                          >
                            <ChevronDown size={14} />
                          </button>
                        </div>

                        <span className="flex-1">
                          <span className="uppercase text-xs font-extrabold text-cq-greenDark mr-2">{q.type}</span>
                          {q.prompt}
                        </span>

                        <button
                          onClick={() => (isBeingEdited ? cancelEdit() : startEdit(q))}
                          aria-label={isBeingEdited ? "Cancel edit" : "Edit question"}
                          className="text-cq-blue flex-shrink-0"
                          type="button"
                        >
                          {isBeingEdited ? <X size={16} /> : <Pencil size={16} />}
                        </button>

                        <button
                          onClick={() => handleDelete(q.id)}
                          aria-label="Delete question"
                          className="text-cq-redDark flex-shrink-0"
                          type="button"
                        >
                          <Trash2 size={16} />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Card>

            {/* Add-question card stays inline at the bottom, same as before. */}
            {editingId === null && (
              <Card>
                <div className="flex items-center justify-between mb-1">
                  <SectionTitle>Add a question</SectionTitle>
                </div>
                <QuestionFormFields />
              </Card>
            )}
          </>
        )
      )}

      {/* Edit-question modal: pops up near the top of the screen instead of
          the form appearing inline at the bottom of the page. */}
      {editingId !== null && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-cq-ink/50 px-4 pt-10 pb-10 sm:pt-16"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) cancelEdit();
          }}
        >
          <div className="w-full max-w-lg">
            <Card>
              <div className="flex items-center justify-between mb-1">
                <SectionTitle>Edit question</SectionTitle>
                <button
                  type="button"
                  onClick={cancelEdit}
                  aria-label="Close"
                  className="text-cq-gray hover:text-cq-ink"
                >
                  <X size={18} />
                </button>
              </div>
              <QuestionFormFields />
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
