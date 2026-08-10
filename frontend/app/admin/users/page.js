"use client";

import { useEffect, useState } from "react";
import { Card, SectionTitle } from "../../../components/UI";
import { api } from "../../../lib/api";

export default function AdminUsersPage() {
  const [users, setUsers] = useState(null);
  const [usersError, setUsersError] = useState(null);

  useEffect(() => {
    api
      .adminGetUsers()
      .then(setUsers)
      .catch((e) => setUsersError(e.message));
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display font-extrabold text-2xl text-cq-ink mb-1">Users</h1>
        <p className="text-sm text-cq-gray font-semibold">Everyone registered on CodeQuest.</p>
      </div>

      <Card>
        <SectionTitle>Registered users</SectionTitle>
        {usersError && <p className="text-cq-redDark font-bold text-sm">{usersError}</p>}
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