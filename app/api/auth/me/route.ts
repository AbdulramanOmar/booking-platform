import { NextResponse } from "next/server";
import { getSessionCookieName, getSessionUser } from "@/lib/auth";

export async function GET() {
  const session = await getSessionUser();
  return NextResponse.json({ user: session });
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(getSessionCookieName());
  return res;
}
