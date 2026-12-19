import { randomInt } from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { assertVerificationReady, digest, hashPassword, sendVerificationEmail } from "@/lib/auth";
import { emailSchema, passwordSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const input = await request.json();
    const email = emailSchema.parse(input.email);
    const password = passwordSchema.parse(input.password);
    assertVerificationReady();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return NextResponse.json({ error: existing.emailVerifiedAt ? "An account with this email already exists." : "Verify your email or request a new verification code." }, { status: 409 });
    const user = await prisma.user.create({ data: { email, passwordHash: await hashPassword(password) } });
    const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
    await prisma.verificationCode.create({ data: { userId: user.id, codeHash: digest(code), expiresAt: new Date(Date.now() + 10 * 60_000) } });
    await sendVerificationEmail(email, code);
    return NextResponse.json({ message: "Verification email sent." }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message.includes("Email delivery")) return NextResponse.json({ error: "Email delivery is not configured. Add Resend credentials to continue." }, { status: 503 });
    return NextResponse.json({ error: "Registration could not be completed. Check the submitted details." }, { status: 400 });
  }
}