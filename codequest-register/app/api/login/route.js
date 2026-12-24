import { NextResponse } from "next/server";
import { readUsers, verifyPassword, publicUser } from "../../../lib/users";
import { setSessionCookie } from "../../../lib/session";

export const runtime = "nodejs";

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ message: "Invalid request." }, { status: 400 });
  }

  const email = String(body?.email ?? "").trim().toLowerCase();
  const password = String(body?.password ?? "");

  if (!email || !password) {
    return NextResponse.json({ message: "Enter your email and password." }, { status: 400 });
  }

  const users = await readUsers();
  const user = users.find((u) => u.email === email);
  if (!verifyPassword(password, user?.passwordHash)) {
    return NextResponse.json({ message: "Incorrect email or password." }, { status: 401 });
  }

  const res = NextResponse.json({ user: publicUser(user) });
  return setSessionCookie(res, user);
}
