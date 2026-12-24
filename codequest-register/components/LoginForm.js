"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { BigButton, Card } from "./UI";

const INPUT =
  "w-full px-4 py-3 rounded-xl border-2 border-cq-grayLight bg-cq-bgSoft outline-none focus:border-cq-blue focus:bg-white font-semibold text-sm text-cq-ink placeholder:text-cq-gray transition-colors";

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  function fail(message) {
    setError(message);
    setShakeKey((k) => k + 1);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Couldn't log you in. Try again.");
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      const msg = err.message || "";
      fail(/failed to fetch|networkerror/i.test(msg) ? "Can't reach the server. Try again in a moment." : msg);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-sm py-8">
      <div className="flex items-center justify-center gap-2 mb-6">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-base font-extrabold bg-cq-green">
          {"</>"}
        </div>
        <span className="font-extrabold text-2xl text-cq-green font-display">CodeQuest</span>
      </div>

      <Card className="p-6">
        <h1 className="font-display font-extrabold text-2xl text-cq-ink leading-tight mb-1">Welcome back</h1>
        <p className="text-sm text-cq-gray font-bold mb-5">Log in to keep your streak going.</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className="text-sm font-extrabold text-cq-ink">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={INPUT}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="password" className="text-sm font-extrabold text-cq-ink">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={show ? "text" : "password"}
                required
                autoComplete="current-password"
                placeholder="Your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`${INPUT} pr-12`}
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                aria-label={show ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-cq-gray hover:text-cq-ink p-1 rounded-lg"
              >
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div aria-live="polite">
            {error && (
              <p
                key={shakeKey}
                role="alert"
                className="cq-shake text-cq-redDark text-sm font-bold bg-red-50 border-2 border-red-100 rounded-xl px-3 py-2"
              >
                {error}
              </p>
            )}
          </div>

          <BigButton
            type="submit"
            disabled={submitting}
            label={submitting ? "LOGGING IN…" : "LOG IN"}
            color="green"
          />
        </form>
      </Card>

      <p className="text-center text-sm font-semibold text-cq-gray mt-5">
        New to CodeQuest?{" "}
        <Link href="/register" className="text-cq-blue font-extrabold hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
