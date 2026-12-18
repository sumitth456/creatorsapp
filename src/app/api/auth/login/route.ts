import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSession, verifyPassword } from "@/lib/auth";
import { emailSchema } from "@/lib/validation";
import { publicUser } from "@/lib/public-user";

export async function POST(request: Request) {
  try {
    const { email: rawEmail, password } = await request.json();
    const email = emailSchema.parse(rawEmail);
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.passwordHash || !(await verifyPassword(String(password ?? ""), user.passwordHash))) return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
    if (!user.emailVerifiedAt) return NextResponse.json({ error: "Verify your email before signing in." }, { status: 403 });
    await createSession(user.id);
    return NextResponse.json({ user: publicUser(user) });
  } catch { return NextResponse.json({ error: "Sign in could not be completed." }, { status: 400 }); }
}