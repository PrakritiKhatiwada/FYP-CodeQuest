import crypto from "crypto";
import { cookies } from "next/headers";

export const COOKIE_NAME = "cq_session";
export const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

const SECRET = process.env.SESSION_SECRET || "dev-only-secret-change-me";

const b64 = (s) => Buffer.from(s).toString("base64url");
const sign = (data) => crypto.createHmac("sha256", SECRET).update(data).digest("base64url");

export function createToken(user) {
  const payload = b64(JSON.stringify({ id: user.id, exp: Date.now() + MAX_AGE * 1000 }));
  return `${payload}.${sign(payload)}`;
}

export function verifyToken(token) {
  if (typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = sign(payload);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (typeof data.id !== "string" || !data.id || typeof data.exp !== "number" || data.exp < Date.now()) {
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

export function setSessionCookie(res, user) {
  res.cookies.set(COOKIE_NAME, createToken(user), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.COOKIE_SECURE === "true",
    path: "/",
    maxAge: MAX_AGE,
  });
  return res;
}

export function clearSessionCookie(res) {
  res.cookies.set(COOKIE_NAME, "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 });
  return res;
}

// Server components / route handlers: returns the public user or null.
export async function getSessionUser() {
  const { readUsers } = await import("./users");
  const data = verifyToken(cookies().get(COOKIE_NAME)?.value);
  if (!data) return null;
  const user = (await readUsers()).find((u) => u.id === data.id);
  return user ? { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt } : null;
}
