"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BigButton, Card } from "../../../components/UI";
import { useAuth } from "../../../context/AuthContext";

export default function AdminLoginPage() {
  const { login, logout } = useAuth();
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
      if (loggedInUser?.role !== "admin") {
        await logout();
        setError("This account doesn't have admin access.");
        return;
      }
      router.replace("/admin");
    } catch (err) {
      setError(err.message || "Couldn't log in");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full min-h-screen flex items-center justify-center bg-cq-bgSoft px-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-base font-extrabold bg-cq-blue">
            {"</>"}
          </div>
          <span className="font-extrabold text-2xl text-cq-blueDark font-display">CodeQuest Admin</span>
        </div>

        <Card>
          <h1 className="font-display font-extrabold text-xl text-cq-ink mb-1">Admin login</h1>
          <p className="text-sm text-cq-gray font-semibold mb-5">Sign in with your admin account.</p>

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
            {error && <p className="text-cq-redDark text-sm font-bold">{error}</p>}
            <div className="mt-2">
              <BigButton type="submit" disabled={submitting} label={submitting ? "LOGGING IN…" : "LOG IN"} color="blue" />
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}