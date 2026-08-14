"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BigButton, Card } from "../../components/UI";
import { useAuth } from "../../context/AuthContext";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const loggedInUser = await login(email, password);
      router.replace(loggedInUser?.role === "admin" ? "/admin" : "/");
    } catch (err) {
      setError(err.message || "Couldn't log in");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-sm">
      <div className="flex items-center justify-center gap-2 mb-8">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-base font-extrabold bg-cq-green">
          {"</>"}
        </div>
        <span className="font-extrabold text-2xl text-cq-green font-display">CodeQuest</span>
      </div>

      <Card>
        <h1 className="font-display font-extrabold text-xl text-cq-ink mb-1">Welcome back</h1>
        <p className="text-sm text-cq-gray font-semibold mb-5">Log in to keep your streak going.</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            type="email"
            required
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="px-4 py-3 rounded-xl border-2 border-cq-grayLight outline-none focus:border-cq-blue font-semibold text-sm"
          />
          <input
            type="password"
            required
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="px-4 py-3 rounded-xl border-2 border-cq-grayLight outline-none focus:border-cq-blue font-semibold text-sm"
          />
          <div className="text-right -mt-1">
            <Link href="/forgot-password" className="text-xs font-bold text-cq-blue hover:underline">
              Forgot password?
            </Link>
          </div>
          {error && <p className="text-cq-redDark text-sm font-bold">{error}</p>}
          <div className="mt-2">
            <BigButton type="submit" disabled={submitting} label={submitting ? "LOGGING IN…" : "LOG IN"} color="green" />
          </div>
        </form>
      </Card>

      <p className="text-center text-sm font-semibold text-cq-gray mt-5">
        New here?{" "}
        <Link href="/register" className="text-cq-blue font-extrabold hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}