import { NextResponse } from "next/server";
import { getSessionUser } from "../../../lib/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ message: "Not signed in." }, { status: 401 });
  }
  return NextResponse.json({ user });
}
