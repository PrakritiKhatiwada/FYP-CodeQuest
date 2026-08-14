"use client";

import { useState } from "react";
import Link from "next/link";
import { BigButton, Card } from "../../components/UI";
import { api } from "../../lib/api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState(null);
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await api.forgotPassword(email);
      setSent(true);
    } catch (err) {
      setError(err.message || "Couldn't send reset email");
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
          <h1 className="font-display font-extrabold text-xl text-cq-ink mb-1">Reset your password</h1>
          <p className="text-sm text-cq-gray font-semibold mb-5">
            Enter your email and we'll send you a link to reset your password.
          </p>

          {sent ? (
            <p className="text-sm font-bold text-cq-green">
              If an account exists for that email, a reset link is on its way. Check your inbox.
            </p>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <input
                type="email"
                required
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="px-4 py-3 rounded-xl border-2 border-cq-grayLight outline-none focus:border-cq-blue font-semibold text-sm"
              />
              {error && <p className="text-cq-redDark text-sm font-bold">{error}</p>}
              <div className="mt-2">
                <BigButton type="submit" disabled={submitting} label={submitting ? "SENDING…" : "SEND RESET LINK"} color="green" />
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