"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Check, X, ArrowUp, ArrowDown } from "lucide-react";
import { Card, SectionTitle } from "../../../components/UI";
import { api } from "../../../lib/api";

function ConfirmModal({ open, title, message, onConfirm, onCancel }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-5">
        <h3 className="font-display font-extrabold text-lg text-cq-ink mb-2">{title}</h3>
        <p className="text-sm text-cq-gray font-semibold mb-5">{message}</p>
        <div className="flex justify-end gap-2">
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded-xl text-sm font-extrabold bg-cq-bgSoft text-cq-gray"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 rounded-xl text-sm font-extrabold bg-cq-redDark text-white"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

function Bone({ className = "" }) {
  return <div className={`animate-pulse rounded-lg bg-cq-grayLight/70 ${className}`} />;
}

function ModulesSkeleton() {
  // Mirrors the module card shape: title row + a few lesson rows + add-lesson button.
  return (
    <div className="flex flex-col gap-6">
      {[0, 1, 2].map((i) => (
        <Card key={i}>
          <div className="flex items-center justify-between mb-3">
            <Bone className="h-5 w-40" />
            <div className="flex items-center gap-2">
              <Bone className="h-7 w-7 rounded-lg" />
              <Bone className="h-7 w-7 rounded-lg" />
              <Bone className="h-7 w-7 rounded-lg" />
              <Bone className="h-7 w-7 rounded-lg" />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            {[0, 1].map((j) => (
              <div key={j} className="flex items-center justify-between px-3 py-3 rounded-xl bg-cq-bgSoft">
                <Bone className="h-4 w-32" />
                <div className="flex items-center gap-2">
                  <Bone className="h-6 w-6 rounded-lg" />
                  <Bone className="h-6 w-6 rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        </Card>
      ))}
    </div>
  );
}

export default function AdminLessonsPage() {
  const [modules, setModules] = useState(null);
  const [error, setError] = useState(null);

  const [showModuleForm, setShowModuleForm] = useState(false);
  const [moduleForm, setModuleForm] = useState({ name: "", unit: "" });
  const [savingModule, setSavingModule] = useState(false);

  const [editModuleId, setEditModuleId] = useState(null);
  const [editModuleForm, setEditModuleForm] = useState({ name: "", unit: "" });

  const [lessonFormFor, setLessonFormFor] = useState(null); // moduleId
  const [lessonForm, setLessonForm] = useState({ title: "", xp: "" });
  const [savingLesson, setSavingLesson] = useState(false);

  const [editLessonId, setEditLessonId] = useState(null);
  const [editLessonForm, setEditLessonForm] = useState({ title: "", xp: "" });

  const [rowError, setRowError] = useState(null);

  // Confirm modal state: { type: "module" | "lesson", id, name }
  const [confirmTarget, setConfirmTarget] = useState(null);

  function load() {
    api
      .adminGetLessons()
      .then(setModules)
      .catch((e) => setError(e.message));
  }

  useEffect(() => {
    load();
  }, []);

  // ---- Module handlers ----

  async function createModule(e) {
    e.preventDefault();
    setSavingModule(true);
    setRowError(null);
    try {
      await api.adminCreateModule({ name: moduleForm.name, unit: Number(moduleForm.unit) });
      setModuleForm({ name: "", unit: "" });
      setShowModuleForm(false);
      load();
    } catch (e) {
      setRowError(e.message);
    } finally {
      setSavingModule(false);
    }
  }

  function startEditModule(mod) {
    setRowError(null);
    setEditModuleId(mod.id);
    setEditModuleForm({ name: mod.name, unit: String(mod.unit) });
  }

  async function saveEditModule(id) {
    setRowError(null);
    try {
      await api.adminUpdateModule(id, { name: editModuleForm.name, unit: Number(editModuleForm.unit) });
      setEditModuleId(null);
      load();
    } catch (e) {
      setRowError(e.message);
    }
  }

  function askDeleteModule(mod) {
    setRowError(null);
    setConfirmTarget({ type: "module", id: mod.id, name: mod.name });
  }

  // ---- Lesson handlers ----

  async function createLesson(e, moduleId) {
    e.preventDefault();
    setSavingLesson(true);
    setRowError(null);
    try {
      await api.adminCreateLesson({
        moduleId,
        title: lessonForm.title,
        xp: lessonForm.xp ? Number(lessonForm.xp) : undefined,
      });
      setLessonForm({ title: "", xp: "" });
      setLessonFormFor(null);
      load();
    } catch (e) {
      setRowError(e.message);
    } finally {
      setSavingLesson(false);
    }
  }

  function startEditLesson(lesson) {
    setRowError(null);
    setEditLessonId(lesson.id);
    setEditLessonForm({ title: lesson.title, xp: String(lesson.xp) });
  }

  async function saveEditLesson(id) {
    setRowError(null);
    try {
      await api.adminUpdateLesson(id, { title: editLessonForm.title, xp: Number(editLessonForm.xp) });
      setEditLessonId(null);
      load();
    } catch (e) {
      setRowError(e.message);
    }
  }

  function askDeleteLesson(lesson) {
    setRowError(null);
    setConfirmTarget({ type: "lesson", id: lesson.id, name: lesson.title });
  }

  // ---- Reorder handlers ----

  async function moveModule(mod, direction) {
    const sorted = [...modules].sort((a, b) => a.unit - b.unit);
    const idx = sorted.findIndex((m) => m.id === mod.id);
    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= sorted.length) return;

    [sorted[idx], sorted[swapIdx]] = [sorted[swapIdx], sorted[idx]];
    setRowError(null);
    try {
      await Promise.all(sorted.map((m, i) => api.adminUpdateModule(m.id, { unit: i + 1 })));
      load();
    } catch (e) {
      setRowError(e.message);
    }
  }

  async function moveLesson(mod, lesson, direction) {
    const sorted = [...mod.lessons];
    const idx = sorted.findIndex((l) => l.id === lesson.id);
    const swapIdx = direction === "up" ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= sorted.length) return;

    [sorted[idx], sorted[swapIdx]] = [sorted[swapIdx], sorted[idx]];
    setRowError(null);
    try {
      await Promise.all(sorted.map((l, i) => api.adminUpdateLesson(l.id, { order: i })));
      load();
    } catch (e) {
      setRowError(e.message);
    }
  }

  // ---- Shared confirm-modal action ----

  async function handleConfirmDelete() {
    if (!confirmTarget) return;
    const { type, id } = confirmTarget;
    setRowError(null);
    try {
      if (type === "module") {
        await api.adminDeleteModule(id);
      } else {
        await api.adminDeleteLesson(id);
      }
      load();
    } catch (e) {
      setRowError(e.message);
    } finally {
      setConfirmTarget(null);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-extrabold text-2xl text-cq-ink mb-1">Lessons</h1>
          <p className="text-sm text-cq-gray font-semibold">Manage units and lessons.</p>
        </div>
        <button
          onClick={() => setShowModuleForm((v) => !v)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-extrabold bg-cq-blue text-white"
        >
          <Plus size={16} /> Add module
        </button>
      </div>

      {error && <p className="text-cq-redDark font-bold text-sm">{error}</p>}
      {rowError && <p className="text-cq-redDark font-bold text-sm">{rowError}</p>}

      {showModuleForm && (
        <Card>
          <form onSubmit={createModule} className="flex flex-col sm:flex-row gap-3 sm:items-end">
            <div className="flex-1">
              <label className="block text-xs font-extrabold text-cq-gray uppercase mb-1">Module name</label>
              <input
                required
                className="w-full border-2 border-cq-grayLight rounded-lg px-3 py-2 text-sm font-semibold"
                placeholder="e.g. TypeScript"
                value={moduleForm.name}
                onChange={(e) => setModuleForm((f) => ({ ...f, name: e.target.value }))}
              />
            </div>
            <div className="w-full sm:w-28">
              <label className="block text-xs font-extrabold text-cq-gray uppercase mb-1">Unit #</label>
              <input
                required
                type="number"
                min="1"
                className="w-full border-2 border-cq-grayLight rounded-lg px-3 py-2 text-sm font-semibold"
                placeholder="9"
                value={moduleForm.unit}
                onChange={(e) => setModuleForm((f) => ({ ...f, unit: e.target.value }))}
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={savingModule}
                className="px-4 py-2 rounded-xl text-sm font-extrabold bg-cq-green text-white disabled:opacity-50"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setShowModuleForm(false)}
                className="px-4 py-2 rounded-xl text-sm font-extrabold bg-cq-bgSoft text-cq-gray"
              >
                Cancel
              </button>
            </div>
          </form>
        </Card>
      )}

      {!modules && !error && <ModulesSkeleton />}

      {modules &&
        modules.map((mod) => (
          <Card key={mod.id}>
            <div className="flex items-center justify-between mb-3">
              {editModuleId === mod.id ? (
                <div className="flex items-center gap-2 flex-1">
                  <input
                    className="border-2 border-cq-grayLight rounded-lg px-2 py-1 text-sm font-extrabold w-48"
                    value={editModuleForm.name}
                    onChange={(e) => setEditModuleForm((f) => ({ ...f, name: e.target.value }))}
                  />
                  <input
                    type="number"
                    min="1"
                    className="border-2 border-cq-grayLight rounded-lg px-2 py-1 text-sm font-extrabold w-20"
                    value={editModuleForm.unit}
                    onChange={(e) => setEditModuleForm((f) => ({ ...f, unit: e.target.value }))}
                  />
                  <button
                    onClick={() => saveEditModule(mod.id)}
                    className="p-1.5 rounded-lg bg-cq-green text-white"
                    title="Save"
                  >
                    <Check size={15} />
                  </button>
                  <button
                    onClick={() => setEditModuleId(null)}
                    className="p-1.5 rounded-lg bg-cq-bgSoft text-cq-gray"
                    title="Cancel"
                  >
                    <X size={15} />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <SectionTitle>
                    Unit {mod.unit} · {mod.name}
                  </SectionTitle>
                </div>
              )}

              {editModuleId !== mod.id && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => moveModule(mod, "up")}
                    disabled={[...modules].sort((a, b) => a.unit - b.unit)[0]?.id === mod.id}
                    className="p-1.5 rounded-lg bg-cq-bgSoft text-cq-gray hover:text-cq-blue disabled:opacity-30 disabled:hover:text-cq-gray"
                    title="Move module up"
                  >
                    <ArrowUp size={15} />
                  </button>
                  <button
                    onClick={() => moveModule(mod, "down")}
                    disabled={
                      [...modules].sort((a, b) => a.unit - b.unit).slice(-1)[0]?.id === mod.id
                    }
                    className="p-1.5 rounded-lg bg-cq-bgSoft text-cq-gray hover:text-cq-blue disabled:opacity-30 disabled:hover:text-cq-gray"
                    title="Move module down"
                  >
                    <ArrowDown size={15} />
                  </button>
                  <button
                    onClick={() => startEditModule(mod)}
                    className="p-1.5 rounded-lg bg-cq-bgSoft text-cq-gray hover:text-cq-blue"
                    title="Edit module"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    onClick={() => askDeleteModule(mod)}
                    className="p-1.5 rounded-lg bg-cq-bgSoft text-cq-gray hover:text-cq-redDark"
                    title="Delete module"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2">
              {mod.lessons.map((lesson) => (
                <div
                  key={lesson.id}
                  className="flex items-center justify-between px-3 py-2 rounded-xl bg-cq-bgSoft"
                >
                  {editLessonId === lesson.id ? (
                    <div className="flex items-center gap-2 flex-1">
                      <input
                        className="border-2 border-cq-grayLight rounded-lg px-2 py-1 text-sm font-bold flex-1"
                        value={editLessonForm.title}
                        onChange={(e) => setEditLessonForm((f) => ({ ...f, title: e.target.value }))}
                      />
                      <input
                        type="number"
                        min="1"
                        className="border-2 border-cq-grayLight rounded-lg px-2 py-1 text-sm font-bold w-20"
                        value={editLessonForm.xp}
                        onChange={(e) => setEditLessonForm((f) => ({ ...f, xp: e.target.value }))}
                      />
                      <button
                        onClick={() => saveEditLesson(lesson.id)}
                        className="p-1.5 rounded-lg bg-cq-green text-white"
                        title="Save"
                      >
                        <Check size={15} />
                      </button>
                      <button
                        onClick={() => setEditLessonId(null)}
                        className="p-1.5 rounded-lg bg-white text-cq-gray"
                        title="Cancel"
                      >
                        <X size={15} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-cq-ink">{lesson.title}</span>
                        <span className="text-xs font-extrabold text-cq-gray">{lesson.xp} XP</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => moveLesson(mod, lesson, "up")}
                          disabled={mod.lessons[0]?.id === lesson.id}
                          className="p-1.5 rounded-lg bg-white text-cq-gray hover:text-cq-blue disabled:opacity-30 disabled:hover:text-cq-gray"
                          title="Move lesson up"
                        >
                          <ArrowUp size={15} />
                        </button>
                        <button
                          onClick={() => moveLesson(mod, lesson, "down")}
                          disabled={mod.lessons.slice(-1)[0]?.id === lesson.id}
                          className="p-1.5 rounded-lg bg-white text-cq-gray hover:text-cq-blue disabled:opacity-30 disabled:hover:text-cq-gray"
                          title="Move lesson down"
                        >
                          <ArrowDown size={15} />
                        </button>
                        <button
                          onClick={() => startEditLesson(lesson)}
                          className="p-1.5 rounded-lg bg-white text-cq-gray hover:text-cq-blue"
                          title="Edit lesson"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => askDeleteLesson(lesson)}
                          className="p-1.5 rounded-lg bg-white text-cq-gray hover:text-cq-redDark"
                          title="Delete lesson"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}

              {lessonFormFor === mod.id ? (
                <form
                  onSubmit={(e) => createLesson(e, mod.id)}
                  className="flex flex-col sm:flex-row gap-2 sm:items-end mt-1"
                >
                  <input
                    required
                    className="flex-1 border-2 border-cq-grayLight rounded-lg px-3 py-2 text-sm font-semibold"
                    placeholder="Lesson title"
                    value={lessonForm.title}
                    onChange={(e) => setLessonForm((f) => ({ ...f, title: e.target.value }))}
                  />
                  <input
                    type="number"
                    min="1"
                    className="w-full sm:w-24 border-2 border-cq-grayLight rounded-lg px-3 py-2 text-sm font-semibold"
                    placeholder="XP (20)"
                    value={lessonForm.xp}
                    onChange={(e) => setLessonForm((f) => ({ ...f, xp: e.target.value }))}
                  />
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={savingLesson}
                      className="px-3 py-2 rounded-xl text-sm font-extrabold bg-cq-green text-white disabled:opacity-50"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setLessonFormFor(null)}
                      className="px-3 py-2 rounded-xl text-sm font-extrabold bg-white text-cq-gray"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <button
                  onClick={() => {
                    setLessonForm({ title: "", xp: "" });
                    setLessonFormFor(mod.id);
                  }}
                  className="flex items-center gap-1.5 mt-1 px-3 py-2 rounded-xl text-sm font-extrabold text-cq-blue hover:bg-cq-bgSoft self-start"
                >
                  <Plus size={15} /> Add lesson to this module
                </button>
              )}
            </div>
          </Card>
        ))}

      <ConfirmModal
        open={!!confirmTarget}
        title={confirmTarget?.type === "module" ? "Delete module?" : "Delete lesson?"}
        message={
          confirmTarget?.type === "module"
            ? `Delete "${confirmTarget?.name}" and all its lessons? This cannot be undone.`
            : `Delete "${confirmTarget?.name}"? This cannot be undone.`
        }
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmTarget(null)}
      />
    </div>
  );
}