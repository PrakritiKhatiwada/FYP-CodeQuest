"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BigButton, Card } from "../../components/UI";
import { useAuth } from "../../context/AuthContext";

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await register(name, email, password);
      router.replace("/");
    } catch (err) {
      setError(err.message || "Couldn't create your account");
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
        <h1 className="font-display font-extrabold text-xl text-cq-ink mb-1">Create your account</h1>
        <p className="text-sm text-cq-gray font-semibold mb-5">Start learning to code today, for free.</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            type="text"
            required
            minLength={2}
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="px-4 py-3 rounded-xl border-2 border-cq-grayLight outline-none focus:border-cq-blue font-semibold text-sm"
          />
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
            minLength={6}
            placeholder="Password (min. 6 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="px-4 py-3 rounded-xl border-2 border-cq-grayLight outline-none focus:border-cq-blue font-semibold text-sm"
          />
          {error && <p className="text-cq-redDark text-sm font-bold">{error}</p>}
          <div className="mt-2">
            <BigButton
              type="submit"
              disabled={submitting}
              label={submitting ? "CREATING ACCOUNT…" : "CREATE ACCOUNT"}
              color="green"
            />
          </div>
        </form>
      </Card>

      <p className="text-center text-sm font-semibold text-cq-gray mt-5">
        Already have an account?{" "}
        <Link href="/login" className="text-cq-blue font-extrabold hover:underline">
          Log in
        </Link>
      </p>
    </div>
  );
}
