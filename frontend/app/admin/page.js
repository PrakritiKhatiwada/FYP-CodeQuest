"use client";

import { useEffect, useState } from "react";
import { Trash2, Plus, Lock } from "lucide-react";
import { Card, SectionTitle, BigButton } from "../../components/UI";
import { api } from "../../lib/api";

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

export default function AdminPage() {
  const [modules, setModules] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [lessonId, setLessonId] = useState(null);
  const [lessonData, setLessonData] = useState(null);
  const [questionsError, setQuestionsError] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);

  const [users, setUsers] = useState(null);
  const [usersError, setUsersError] = useState(null);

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
    api
      .adminGetUsers()
      .then(setUsers)
      .catch((e) => setUsersError(e.message));
  }, []);

  useEffect(() => {
    if (!lessonId) return;
    setQuestionsError(null);
    api
      .adminGetQuestions(lessonId)
      .then(setLessonData)
      .catch((e) => setQuestionsError(e.message));
  }, [lessonId]);

  function refreshQuestions() {
    return api.adminGetQuestions(lessonId).then(setLessonData);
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
    return <p className="text-cq-gray font-bold font-display">Loading…</p>;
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

      {lessonData && (
        <>
          <Card>
            <SectionTitle>Built-in questions</SectionTitle>
            <ul className="flex flex-col gap-2">
              {lessonData.builtIn.map((q, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 px-3 py-2 rounded-xl bg-cq-bgSoft text-sm font-semibold text-cq-ink"
                >
                  <Lock size={14} className="text-cq-gray mt-0.5 flex-shrink-0" />
                  <span>
                    <span className="uppercase text-xs font-extrabold text-cq-gray mr-2">{q.type}</span>
                    {q.prompt}
                  </span>
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <SectionTitle>Admin-added questions</SectionTitle>
            {lessonData.custom.length === 0 ? (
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
      )}

      <Card>
        <SectionTitle>Registered users</SectionTitle>
        {usersError && <p className="text-cq-redDark font-bold text-sm">{usersError}</p>}
        {!users && !usersError && (
          <p className="text-sm text-cq-gray font-semibold">Loading users…</p>
        )}
        {users && users.length === 0 && (
          <p className="text-sm text-cq-gray font-semibold">No users yet.</p>
        )}
        {users && users.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs font-extrabold text-cq-gray uppercase border-b-2 border-cq-grayLight">
                  <th className="py-2 pr-3">Name</th>
                  <th className="py-2 pr-3">Email</th>
                  <th className="py-2 pr-3">Role</th>
                  <th className="py-2 pr-3">Joined</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-cq-grayLight last:border-0">
                    <td className="py-2 pr-3 font-bold text-cq-ink">{u.name}</td>
                    <td className="py-2 pr-3 text-cq-gray font-semibold">{u.email}</td>
                    <td className="py-2 pr-3">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-extrabold ${
                          u.role === "admin" ? "bg-cq-blue text-white" : "bg-cq-bgSoft text-cq-gray"
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="py-2 pr-3 text-cq-gray font-semibold">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}