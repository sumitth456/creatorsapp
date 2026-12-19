import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { prisma } from "@/lib/prisma";
import { createSession, verifyPassword } from "@/lib/auth";
import { emailSchema, firstZodMessage } from "@/lib/validation";
import { publicUser } from "@/lib/public-user";

export async function POST(request: Request) {
  try {
    const { email: rawEmail, password } = await request.json();
    const email = emailSchema.parse(rawEmail);
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.passwordHash || !(await verifyPassword(String(password ?? ""), user.passwordHash))) {
      return NextResponse.json({ error: "Incorrect password. Try again or reset it." }, { status: 401 });
    }
    if (!user.emailVerifiedAt) {
      return NextResponse.json({ error: "Verify your email before signing in.", needsVerification: true, email }, { status: 403 });
    }
    await createSession(user.id);
    return NextResponse.json({ user: publicUser(user) });
  } catch (error) {
    if (error instanceof ZodError) return NextResponse.json({ error: firstZodMessage(error) }, { status: 400 });
    if (error instanceof Error && error.message.includes("AUTH_SECRET")) {
      return NextResponse.json({ error: "Authentication is not configured." }, { status: 503 });
    }
    return NextResponse.json({ error: "Sign in could not be completed." }, { status: 503 });
  }
}
