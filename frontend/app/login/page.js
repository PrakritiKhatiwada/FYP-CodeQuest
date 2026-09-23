"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BigButton } from "../../components/UI";
import { useAuth } from "../../context/AuthContext";

// Original owl mascot for the center of the illustration — round body,
// big soft eyes, simple wing/foot shapes; deliberately different head
// shape, eye style and proportions from any existing branded owl so it
// reads as CodeQuest's own character.
function OwlMascot({ size = 92 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      <ellipse cx="50" cy="93" rx="26" ry="4" fill="#0F172A" opacity="0.12" />
      {/* wings */}
      <path d="M18 46 Q6 58 14 78 Q22 70 26 54 Z" fill="#2E8A2E" />
      <path d="M82 46 Q94 58 86 78 Q78 70 74 54 Z" fill="#2E8A2E" />
      {/* body */}
      <path d="M50 8 C24 8 16 34 18 56 C20 78 32 92 50 92 C68 92 80 78 82 56 C84 34 76 8 50 8 Z" fill="#4FBE33" />
      {/* belly */}
      <path d="M50 48 C38 48 32 60 34 72 C36 84 42 90 50 90 C58 90 64 84 66 72 C68 60 62 48 50 48 Z" fill="#DFF6C8" />
      {/* eyes */}
      <circle cx="37" cy="42" r="13" fill="#153B2E" />
      <circle cx="63" cy="42" r="13" fill="#153B2E" />
      <circle cx="37" cy="42" r="6.5" fill="#8BE05A" />
      <circle cx="63" cy="42" r="6.5" fill="#8BE05A" />
      <circle cx="39" cy="39" r="2" fill="#0F2E22" />
      <circle cx="65" cy="39" r="2" fill="#0F2E22" />
      {/* beak */}
      <path d="M46 52 L54 52 L50 60 Z" fill="#F4A93B" />
      {/* feet */}
      <rect x="41" y="88" width="6" height="8" rx="2" fill="#F4A93B" />
      <rect x="53" y="88" width="6" height="8" rx="2" fill="#F4A93B" />
    </svg>
  );
}

// Small original character crew — flat, simple, each a different silhouette
// and palette so the group reads as "a community of learners", not a copy
// of any existing mascot family.
function SideCharacter({ hair, skin, top, bottom, flip }) {
  return (
    <svg width="52" height="86" viewBox="0 0 52 86" style={flip ? { transform: "scaleX(-1)" } : undefined}>
      <rect x="16" y="4" width="20" height="20" rx="9" fill={hair} />
      <circle cx="26" cy="18" r="11" fill={skin} />
      <rect x="12" y="30" width="28" height="30" rx="10" fill={top} />
      <rect x="14" y="58" width="10" height="22" rx="4" fill={bottom} />
      <rect x="28" y="58" width="10" height="22" rx="4" fill={bottom} />
    </svg>
  );
}

// Small original line icons — used instead of emoji everywhere in this page.
function Icon({ name, className = "w-5 h-5" }) {
  const common = { className, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };
  switch (name) {
    case "puzzle":
      return (
        <svg {...common}>
          <path d="M9 4h4a1 1 0 0 1 1 1v2.2a1.8 1.8 0 1 0 0 3.6V13a1 1 0 0 1-1 1h-2.2a1.8 1.8 0 1 1-3.6 0H5a1 1 0 0 1-1-1V9h2.2a1.8 1.8 0 1 0 0-3.6V4a1 1 0 0 1 1-1h2Z" />
        </svg>
      );
    case "flame":
      return (
        <svg {...common}>
          <path d="M12 2c1 3-2 4-2 7a4 4 0 0 0 8 0c0-1-.5-2-1-2 1 4-1 6-3 7a5 5 0 0 1-2-9c-1 1-2 2-2 4a3 3 0 0 0 3 3" />
        </svg>
      );
    case "target":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="8" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="12" cy="12" r="0.6" fill="currentColor" />
        </svg>
      );
    case "trophy":
      return (
        <svg {...common}>
          <path d="M8 4h8v4a4 4 0 0 1-8 0V4Z" />
          <path d="M5 5H3v2a3 3 0 0 0 3 3M19 5h2v2a3 3 0 0 1-3 3" />
          <path d="M10 14v2h4v-2M9 20h6M12 16v4" />
        </svg>
      );
    case "eye":
      return (
        <svg {...common}>
          <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );
    case "eyeOff":
      return (
        <svg {...common}>
          <path d="M3 3l18 18" />
          <path d="M10.6 5.2A10.6 10.6 0 0 1 12 5c6.5 0 10 6 10 6a13.8 13.8 0 0 1-3.4 3.9M6.6 6.6C4 8.3 2 11 2 11s3.5 6 10 6c1.3 0 2.5-.2 3.5-.6" />
          <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
        </svg>
      );
    default:
      return null;
  }
}

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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
    <div className="fixed inset-0 w-screen h-screen grid md:grid-cols-2 bg-white overflow-y-auto overflow-x-hidden">
      {/* Illustration side */}
      <div className="hidden md:flex flex-col items-center relative bg-gradient-to-br from-[#8CE85E] via-[#4FBE33] to-[#2E8A2E] px-10 pt-20 pb-10 text-white overflow-hidden">
        {/* dotted grid backdrop */}
        <div
          className="absolute inset-0 opacity-[0.12]"
          style={{ backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)", backgroundSize: "22px 22px" }}
        />
        {/* soft glow */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-72 h-72 rounded-full bg-white/15 blur-3xl" />

        <div className="relative w-full max-w-md">
          <div className="flex justify-center">
            <div className="inline-flex items-center gap-2 bg-white/95 rounded-full pl-2 pr-4 py-1.5 shadow-md">
              <span className="w-7 h-7 rounded-full bg-[#2E8A2E] flex items-center justify-center text-sm text-white">{"</>"}</span>
              <span className="text-sm font-bold text-[#1D4A38]">CodeQuest</span>
            </div>
          </div>

          <div className="relative mt-8 flex items-center justify-center gap-6">
            {/* left-side characters */}
            <div className="flex flex-col gap-5">
              <SideCharacter hair="#1F2937" skin="#C99A6C" top="#F472B6" bottom="#34D399" />
              <SideCharacter hair="#7C3AED" skin="#F5C6A0" top="#312E81" bottom="#7C3AED" flip />
            </div>

            {/* owl in the middle, on its own soft plate */}
            <div className="w-40 h-40 rounded-full bg-white shadow-xl flex items-center justify-center ring-4 ring-white/40">
              <OwlMascot size={100} />
            </div>

            {/* right-side characters */}
            <div className="flex flex-col gap-5">
              <SideCharacter hair="#0F172A" skin="#E7B98F" top="#FDBA74" bottom="#0EA5E9" />
              <SideCharacter hair="#92400E" skin="#F5C6A0" top="#FDE68A" bottom="#92400E" flip />
            </div>
          </div>

          <div className="text-center mt-8">
            <p className="font-display font-extrabold text-2xl leading-snug drop-shadow-sm">
              Learn. Practice. Ship.
            </p>
            <p className="text-sm text-white/90 font-semibold mt-1">
              The place your whole coding journey lives.
            </p>
          </div>

          {/* feature + achievement chips to fill out the lower space */}
          <div className="mt-10 grid grid-cols-4 gap-3 max-w-sm mx-auto">
            {[
              ["puzzle", "Hands-on"],
              ["flame", "Streaks"],
              ["target", "Goals"],
              ["trophy", "Badges"],
            ].map(([icon, l]) => (
              <div key={l} className="bg-white/15 rounded-2xl py-3 flex flex-col items-center gap-1.5">
                <Icon name={icon} className="w-5 h-5 text-white" />
                <p className="text-[11px] text-white/85 font-semibold">{l}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Form side */}
      <div className="flex flex-col justify-center items-center px-8 py-12">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2 mb-8 md:hidden">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-base font-extrabold bg-cq-green">
            {"</>"}
          </div>
          <span className="font-extrabold text-2xl text-cq-ink font-display">CodeQuest</span>
        </div>

        <h1 className="font-display font-extrabold text-2xl text-cq-ink mb-1">Sign in to your account</h1>
        <p className="text-sm text-cq-gray font-semibold mb-6">Log in to keep your streak going.</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="text-xs font-extrabold tracking-wide text-cq-ink mb-1.5 block">EMAIL</label>
            <input
              type="email"
              required
              placeholder="e.g. code12@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border-2 border-cq-grayLight outline-none focus:border-cq-green font-semibold text-sm"
            />
          </div>

          <div>
            <label className="text-xs font-extrabold tracking-wide text-cq-ink mb-1.5 block">PASSWORD</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                placeholder="Your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 pr-11 rounded-xl border-2 border-cq-grayLight outline-none focus:border-cq-green font-semibold text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-cq-gray text-sm"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <Icon name="eyeOff" className="w-4 h-4" /> : <Icon name="eye" className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && <p className="text-cq-redDark text-sm font-bold">{error}</p>}

          <div className="mt-2">
            <BigButton type="submit" disabled={submitting} label={submitting ? "LOGGING IN…" : "LOG IN"} color="green" />
          </div>

          <div className="text-center">
            <Link href="/forgot-password" className="text-sm font-bold text-cq-green hover:underline">
              Forgot password?
            </Link>
          </div>
        </form>

        <p className="text-center text-sm font-semibold text-cq-gray mt-6">
          New here?{" "}
          <Link href="/register" className="text-cq-green font-extrabold hover:underline">
            Create an account
          </Link>
        </p>
      </div>
      </div>
    </div>
  );
}
