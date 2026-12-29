"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BigButton } from "../../components/UI";
import { useAuth } from "../../context/AuthContext";
import styles from "./login.module.scss";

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
function Icon({ name, className = styles.icon }) {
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
    <div className={styles.page}>
      {/* Illustration side */}
      <div className={styles.illustration}>
        {/* dotted grid backdrop */}
        <div className={styles.dots} />
        {/* soft glow */}
        <div className={styles.glow} />

        <div className={styles.content}>
          <div className={styles.badgeRow}>
            <div className={styles.badge}>
              <span className={styles.badgeIcon}>{"</>"}</span>
              <span className={styles.badgeText}>CodeQuest</span>
            </div>
          </div>

          <div className={styles.crewRow}>
            {/* left-side characters */}
            <div className={styles.crewColumn}>
              <SideCharacter hair="#1F2937" skin="#C99A6C" top="#F472B6" bottom="#34D399" />
              <SideCharacter hair="#7C3AED" skin="#F5C6A0" top="#312E81" bottom="#7C3AED" flip />
            </div>

            {/* owl in the middle, on its own soft plate */}
            <div className={styles.owlPlate}>
              <OwlMascot size={100} />
            </div>

            {/* right-side characters */}
            <div className={styles.crewColumn}>
              <SideCharacter hair="#0F172A" skin="#E7B98F" top="#FDBA74" bottom="#0EA5E9" />
              <SideCharacter hair="#92400E" skin="#F5C6A0" top="#FDE68A" bottom="#92400E" flip />
            </div>
          </div>

          <div className={styles.tagline}>
            <p className={styles.headline}>
              Learn. Practice. Ship.
            </p>
            <p className={styles.subheadline}>
              The place your whole coding journey lives.
            </p>
          </div>

          {/* feature + achievement chips to fill out the lower space */}
          <div className={styles.chips}>
            {[
              ["puzzle", "Hands-on"],
              ["flame", "Streaks"],
              ["target", "Goals"],
              ["trophy", "Badges"],
            ].map(([icon, l]) => (
              <div key={l} className={styles.chip}>
                <Icon name={icon} className={styles.featureIcon} />
                <p className={styles.chipLabel}>{l}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Form side */}
      <div className={styles.formSide}>
      <div className={styles.formPanel}>
        <div className={styles.mobileBrand}>
          <div className={styles.mobileLogo}>
            {"</>"}
          </div>
          <span className={styles.mobileTitle}>CodeQuest</span>
        </div>

        <h1 className={styles.title}>Sign in to your account</h1>
        <p className={styles.subtitle}>Log in to keep your streak going.</p>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label className={styles.label}>EMAIL</label>
            <input
              type="email"
              required
              placeholder="e.g. code12@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={styles.input}
            />
          </div>

          <div className={styles.field}>
            <label className={styles.label}>PASSWORD</label>
            <div className={styles.passwordWrap}>
              <input
                type={showPassword ? "text" : "password"}
                required
                placeholder="Your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`${styles.input} ${styles.passwordInput}`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className={styles.toggle}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <Icon name="eyeOff" className={styles.toggleIcon} /> : <Icon name="eye" className={styles.toggleIcon} />}
              </button>
            </div>
          </div>

          {error && <p className={styles.error}>{error}</p>}

          <div className={styles.submitWrap}>
            <BigButton type="submit" disabled={submitting} label={submitting ? "LOGGING IN…" : "LOG IN"} color="green" />
          </div>

          <div className={styles.forgot}>
            <Link href="/forgot-password">
              Forgot password?
            </Link>
          </div>
        </form>

        <p className={styles.footer}>
          New here?{" "}
          <Link href="/register">
            Create an account
          </Link>
        </p>
      </div>
      </div>
    </div>
  );
}
