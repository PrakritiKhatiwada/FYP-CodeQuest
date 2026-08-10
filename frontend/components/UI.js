"use client";

const SHADOW = {
  green: "#46A302",
  blue: "#1899D6",
  red: "#EA2B2B",
  yellow: "#E5B400",
  purple: "#A568CC",
  gray: "#cfcfcf",
};

const BG = {
  green: "#58CC02",
  blue: "#1CB0F6",
  red: "#FF4B4B",
  yellow: "#FFC800",
  purple: "#CE82FF",
  gray: "#E5E5E5",
};

export function BigButton({ onClick, disabled, label, color = "green", type = "button" }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className="cq-btn w-full py-3.5 rounded-2xl font-extrabold text-white text-base tracking-wide font-display"
      style={{
        background: disabled ? BG.gray : BG[color],
        "--sh": disabled ? SHADOW.gray : SHADOW[color],
      }}
    >
      {label}
    </button>
  );
}

export function StatPill({ icon, value, colorClass }) {
  return (
    <div className={`flex items-center gap-1 font-extrabold text-sm ${colorClass}`}>
      {icon}
      {value}
    </div>
  );
}

export function Card({ children, className = "" }) {
  return <div className={`cq-card bg-white p-4 ${className}`}>{children}</div>;
}

export function SectionTitle({ children }) {
  return <h2 className="font-display font-extrabold text-lg text-cq-ink mb-3">{children}</h2>;
}
