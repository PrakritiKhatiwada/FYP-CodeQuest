"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { BigButton, Card } from "../../components/UI";
import { api } from "../../lib/api";

export default function ResetPasswordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState(null);
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("Passwords don't match");
      return;
    }
    if (!token) {
      setError("Missing or invalid reset link");
      return;
    }

    setSubmitting(true);
    try {
      await api.resetPassword(token, password);
      setDone(true);
      setTimeout(() => router.replace("/login"), 2000);
    } catch (err) {
      setError(err.message || "Couldn't reset password");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full min-h-screen flex items-center justify-center bg-cq-bgSoft px-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-base font-extrabold bg-cq-green">
            {"</>"}
          </div>
          <span className="font-extrabold text-2xl text-cq-green font-display">CodeQuest</span>
        </div>

        <Card>
          <h1 className="font-display font-extrabold text-xl text-cq-ink mb-1">Set a new password</h1>
          <p className="text-sm text-cq-gray font-semibold mb-5">Choose a new password for your account.</p>

          {done ? (
            <p className="text-sm font-bold text-cq-green">Password updated! Redirecting to log in…</p>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <input
                type="password"
                required
                placeholder="New password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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
                <BigButton type="submit" disabled={submitting} label={submitting ? "SAVING…" : "RESET PASSWORD"} color="green" />
              </div>
            </form>
          )}
        </Card>

        <p className="text-center text-sm font-semibold text-cq-gray mt-5">
          <Link href="/login" className="text-cq-blue font-extrabold hover:underline">
            Back to log in
          </Link>
        </p>
      </div>
    </div>
  );
}