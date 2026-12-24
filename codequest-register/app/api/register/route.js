import { NextResponse } from "next/server";
import crypto from "crypto";
import { readUsers, writeUsers, hashPassword, publicUser } from "../../../lib/users";
import { setSessionCookie } from "../../../lib/session";

export const runtime = "nodejs";

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: "Invalid request." }, { status: 400 });
  }

  const name = String(body?.name ?? "").trim();
  const email = String(body?.email ?? "").trim().toLowerCase();
  const password = String(body?.password ?? "");

  if (name.length < 2 || name.length > 50) {
    return NextResponse.json({ message: "Name must be between 2 and 50 characters." }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ message: "Enter a valid email address." }, { status: 400 });
  }
  if (password.length < 6 || password.length > 72) {
    return NextResponse.json({ message: "Password must be between 6 and 72 characters." }, { status: 400 });
  }

  const users = await readUsers();
  if (users.some((u) => u.email === email)) {
    return NextResponse.json({ message: "An account with this email already exists." }, { status: 409 });
  }

  const user = {
    id: crypto.randomUUID(),
    name,
    email,
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
  };

  await writeUsers([...users, user]);

  const res = NextResponse.json({ user: publicUser(user) }, { status: 201 });
  return setSessionCookie(res, user);
}
