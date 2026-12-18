"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Eye, EyeOff, Flame, Star, Heart } from "lucide-react";
import { BigButton, Card } from "../../components/UI";

const INPUT =
  "w-full px-4 py-3 rounded-xl border-2 border-cq-grayLight bg-cq-bgSoft outline-none focus:border-cq-blue focus:bg-white font-semibold text-sm text-cq-ink placeholder:text-cq-gray transition-colors";

const STRENGTH = [
  { label: "Too short", color: "bg-cq-grayLight", text: "text-cq-gray" },
  { label: "Weak", color: "bg-cq-red", text: "text-cq-redDark" },
  { label: "Okay", color: "bg-cq-yellow", text: "text-cq-yellowDark" },
  { label: "Good", color: "bg-cq-blue", text: "text-cq-blueDark" },
  { label: "Strong", color: "bg-cq-green", text: "text-cq-greenDark" },
];

function scorePassword(pw) {
  if (pw.length < 6) return 0;
  let score = 1;
  if (pw.length >= 10) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) score++;
  return Math.min(score, 4);
}

function Field({ id, label, hint, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between">
        <label htmlFor={id} className="text-sm font-extrabold text-cq-ink">
          {label}
        </label>
        {hint}
      </div>
      {children}
    </div>
  );
}

function PasswordInput({ id, value, onChange, placeholder, autoComplete, show, onToggle }) {
  return (
    <div className="relative">
      <input
        id={id}
        type={show ? "text" : "password"}
        required
        minLength={6}
        maxLength={72}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className={`${INPUT} pr-12`}
      />
      <button
        type="button"
        onClick={onToggle}
        aria-label={show ? "Hide password" : "Show password"}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-cq-gray hover:text-cq-ink p-1 rounded-lg"
      >
        {show ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  );
}

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const score = useMemo(() => scorePassword(password), [password]);
  const strength = STRENGTH[score];
  const confirmTouched = confirm.length > 0;
  const passwordsMatch = password === confirm;
  const canSubmit = name.trim().length >= 2 && email.trim() && password.length >= 6 && passwordsMatch && confirmTouched;

  function fail(message) {
    setError(message);
    setShakeKey((k) => k + 1);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    if (!passwordsMatch) {
      fail("Passwords don't match. Type the same password in both fields.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Couldn't create your account. Try again.");
      try {
        window.sessionStorage.setItem("cq_new_user", data.user.name);
      } catch {}
      router.push("/welcome");
    } catch (err) {
      const msg = err.message || "";
      if (/failed to fetch|networkerror/i.test(msg)) {
        fail("Can't reach the server. Check that the backend is running and try again.");
      } else {
        fail(msg || "Couldn't create your account. Try again.");
      }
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
        <h1 className="font-display font-extrabold text-2xl text-cq-ink leading-tight mb-1">Create your account</h1>
        <p className="text-sm text-cq-gray font-bold mb-4">Learn HTML, JavaScript, Python and more, one small lesson a day.</p>

        <div className="flex items-center gap-4 mb-5 py-2.5 px-3 rounded-xl bg-cq-greenBg/50 text-xs font-extrabold text-cq-ink">
          <span className="flex items-center gap-1">
            <Flame size={15} className="text-cq-yellowDark" /> Daily streaks
          </span>
          <span className="flex items-center gap-1">
            <Star size={15} className="text-cq-yellowDark" /> Earn XP
          </span>
          <span className="flex items-center gap-1">
            <Heart size={15} className="text-cq-red" /> Free forever
          </span>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate={false}>
          <Field id="name" label="Name">
            <input
              id="name"
              type="text"
              required
              minLength={2}
              maxLength={50}
              autoComplete="name"
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={INPUT}
            />
          </Field>

          <Field id="email" label="Email">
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
          </Field>

          <Field
            id="password"
            label="Password"
            hint={
              password.length > 0 && <span className={`text-xs font-extrabold ${strength.text}`}>{strength.label}</span>
            }
          >
            <PasswordInput
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              autoComplete="new-password"
              show={showPassword}
              onToggle={() => setShowPassword((s) => !s)}
            />
            <div className="flex gap-1.5 mt-0.5" aria-hidden="true">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className={`h-1.5 flex-1 rounded-full transition-colors ${
                    password.length > 0 && i <= score ? strength.color : "bg-cq-grayLight"
                  }`}
                />
              ))}
            </div>
          </Field>

          <Field
            id="confirm"
            label="Confirm password"
            hint={
              confirmTouched &&
              passwordsMatch && (
                <span className="flex items-center gap-1 text-xs font-extrabold text-cq-greenDark">
                  <Check size={14} /> Match
                </span>
              )
            }
          >
            <PasswordInput
              id="confirm"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Type it again"
              autoComplete="new-password"
              show={showPassword}
              onToggle={() => setShowPassword((s) => !s)}
            />
            {confirmTouched && !passwordsMatch && (
              <p className="text-xs font-bold text-cq-redDark">Passwords don&apos;t match yet.</p>
            )}
          </Field>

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
            disabled={submitting || !canSubmit}
            label={submitting ? "CREATING ACCOUNT…" : "CREATE ACCOUNT"}
            color="green"
          />
        </form>
      </Card>

      <p className="text-center text-sm font-semibold text-cq-gray mt-5">
        Already have an account?{" "}
        <span className="text-cq-blue font-extrabold">Log in</span>
      </p>
    </div>
  );
}
