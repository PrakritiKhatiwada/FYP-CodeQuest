"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { KeyRound } from "lucide-react";
import { Card, BigButton } from "../../components/UI";
import { api } from "../../lib/api";

export default function ChangePasswordPage() {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState(null);
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);

    if (newPassword !== confirmPassword) {
      setError("New passwords don't match");
      return;
    }
    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters");
      return;
    }

    setSubmitting(true);
    try {
      await api.changePassword(currentPassword, newPassword);
      setDone(true);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(err.message || "Couldn't change password");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-6">
      <div className="flex items-center gap-2 mb-6">
        <KeyRound size={20} className="text-cq-ink" />
        <h1 className="font-display font-extrabold text-2xl text-cq-ink">Change password</h1>
      </div>

      <Card>
        <p className="text-sm text-cq-gray font-semibold mb-5">
          Enter your current password and choose a new one.
        </p>

        {done ? (
          <p className="text-sm font-bold text-cq-green">
            Password changed successfully!
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <input
              type="password"
              required
              placeholder="Current password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="px-4 py-3 rounded-xl border-2 border-cq-grayLight outline-none focus:border-cq-blue font-semibold text-sm"
            />
            <input
              type="password"
              required
              placeholder="New password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="px-4 py-3 rounded-xl border-2 border-cq-grayLight outline-none focus:border-cq-blue font-semibold text-sm"
            />
            <input
              type="password"
              required
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="px-4 py-3 rounded-xl border-2 border-cq-grayLight outline-none focus:border-cq-blue font-semibold text-sm"
            />
            {error && <p className="text-cq-redDark text-sm font-bold">{error}</p>}
            <div className="mt-2">
              <BigButton
                type="submit"
                disabled={submitting}
                label={submitting ? "SAVING…" : "CHANGE PASSWORD"}
                color="green"
              />
            </div>
          </form>
        )}
      </Card>

      <p className="text-center text-sm font-semibold text-cq-gray mt-5">
        <Link href="/profile" className="text-cq-blue font-extrabold hover:underline">
          Back to profile
        </Link>
      </p>
    </div>
  );
}