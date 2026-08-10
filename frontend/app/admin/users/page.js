"use client";

import { useEffect, useState } from "react";
import { Pencil, Trash2, Check, X } from "lucide-react";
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

export default function AdminUsersPage() {
  const [users, setUsers] = useState(null);
  const [usersError, setUsersError] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ name: "", email: "", role: "" });
  const [savingId, setSavingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [rowError, setRowError] = useState(null);

  // { id, name } of the user pending delete confirmation
  const [confirmTarget, setConfirmTarget] = useState(null);

  function loadUsers() {
    api
      .adminGetUsers()
      .then(setUsers)
      .catch((e) => setUsersError(e.message));
  }

  useEffect(() => {
    loadUsers();
  }, []);

  function startEdit(u) {
    setRowError(null);
    setEditingId(u.id);
    setEditForm({ name: u.name, email: u.email, role: u.role });
  }

  function cancelEdit() {
    setEditingId(null);
    setRowError(null);
  }

  async function saveEdit(id) {
    setSavingId(id);
    setRowError(null);
    try {
      const updated = await api.adminUpdateUser(id, editForm);
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...updated } : u)));
      setEditingId(null);
    } catch (e) {
      setRowError(e.message);
    } finally {
      setSavingId(null);
    }
  }

  function askDelete(u) {
    setRowError(null);
    setConfirmTarget({ id: u.id, name: u.name });
  }

  async function handleConfirmDelete() {
    if (!confirmTarget) return;
    const id = confirmTarget.id;
    setDeletingId(id);
    setRowError(null);
    try {
      await api.adminDeleteUser(id);
      setUsers((prev) => prev.filter((u) => u.id !== id));
    } catch (e) {
      setRowError(e.message);
    } finally {
      setDeletingId(null);
      setConfirmTarget(null);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display font-extrabold text-2xl text-cq-ink mb-1">Users</h1>
        <p className="text-sm text-cq-gray font-semibold">Everyone registered on CodeQuest.</p>
      </div>

      <Card>
        <SectionTitle>Registered users</SectionTitle>
        {usersError && <p className="text-cq-redDark font-bold text-sm">{usersError}</p>}
        {rowError && <p className="text-cq-redDark font-bold text-sm">{rowError}</p>}
        {!users && !usersError && <p className="text-sm text-cq-gray font-semibold">Loading users…</p>}
        {users && users.length === 0 && <p className="text-sm text-cq-gray font-semibold">No users yet.</p>}
        {users && users.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs font-extrabold text-cq-gray uppercase border-b-2 border-cq-grayLight">
                  <th className="py-2 pr-3">Name</th>
                  <th className="py-2 pr-3">Email</th>
                  <th className="py-2 pr-3">Role</th>
                  <th className="py-2 pr-3">Joined</th>
                  <th className="py-2 pr-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const isEditing = editingId === u.id;
                  return (
                    <tr key={u.id} className="border-b border-cq-grayLight last:border-0">
                      <td className="py-2 pr-3 font-bold text-cq-ink">
                        {isEditing ? (
                          <input
                            className="border-2 border-cq-grayLight rounded-lg px-2 py-1 text-sm font-bold w-full"
                            value={editForm.name}
                            onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                          />
                        ) : (
                          u.name
                        )}
                      </td>
                      <td className="py-2 pr-3 text-cq-gray font-semibold">
                        {isEditing ? (
                          <input
                            className="border-2 border-cq-grayLight rounded-lg px-2 py-1 text-sm font-semibold w-full"
                            value={editForm.email}
                            onChange={(e) => setEditForm((f) => ({ ...f, email: e.target.value }))}
                          />
                        ) : (
                          u.email
                        )}
                      </td>
                      <td className="py-2 pr-3">
                        {isEditing ? (
                          <select
                            className="border-2 border-cq-grayLight rounded-lg px-2 py-1 text-sm font-bold"
                            value={editForm.role}
                            onChange={(e) => setEditForm((f) => ({ ...f, role: e.target.value }))}
                          >
                            <option value="student">student</option>
                            <option value="admin">admin</option>
                          </select>
                        ) : (
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs font-extrabold ${
                              u.role === "admin" ? "bg-cq-blue text-white" : "bg-cq-bgSoft text-cq-gray"
                            }`}
                          >
                            {u.role}
                          </span>
                        )}
                      </td>
                      <td className="py-2 pr-3 text-cq-gray font-semibold">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-2 pr-3">
                        {isEditing ? (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => saveEdit(u.id)}
                              disabled={savingId === u.id}
                              className="p-1.5 rounded-lg bg-cq-green text-white disabled:opacity-50"
                              title="Save"
                            >
                              <Check size={15} />
                            </button>
                            <button
                              onClick={cancelEdit}
                              className="p-1.5 rounded-lg bg-cq-bgSoft text-cq-gray"
                              title="Cancel"
                            >
                              <X size={15} />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => startEdit(u)}
                              className="p-1.5 rounded-lg bg-cq-bgSoft text-cq-gray hover:text-cq-blue"
                              title="Edit"
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              onClick={() => askDelete(u)}
                              disabled={deletingId === u.id}
                              className="p-1.5 rounded-lg bg-cq-bgSoft text-cq-gray hover:text-cq-redDark disabled:opacity-50"
                              title="Delete"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <ConfirmModal
        open={!!confirmTarget}
        title="Delete user?"
        message={`Delete "${confirmTarget?.name}"? This cannot be undone.`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmTarget(null)}
      />
    </div>
  );
}