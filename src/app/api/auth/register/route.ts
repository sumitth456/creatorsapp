import { randomInt } from "node:crypto";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { prisma } from "@/lib/prisma";
import { digest, hashPassword, sendVerificationEmail } from "@/lib/auth";
import { emailSchema, firstZodMessage, passwordSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const input = await request.json();
    const email = emailSchema.parse(input.email);
    const password = passwordSchema.parse(input.password);
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing?.emailVerifiedAt) {
      return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    }
    if (existing && !existing.emailVerifiedAt) {
      return NextResponse.json({
        error: "This email still needs verification. Request a new code to continue.",
        needsVerification: true,
        email
      }, { status: 409 });
    }

    const passwordHash = await hashPassword(password);
    const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
    const user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({ data: { email, passwordHash } });
      await tx.verificationCode.create({
        data: { userId: created.id, codeHash: digest(code), expiresAt: new Date(Date.now() + 10 * 60_000) }
      });
      return created;
    });

    try {
      await sendVerificationEmail(email, code);
    } catch {
      return NextResponse.json({
        error: "Account created, but the verification email could not be sent. Request a new code.",
        needsVerification: true,
        email: user.email
      }, { status: 503 });
    }

    return NextResponse.json({ message: "Verification email sent.", email }, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) return NextResponse.json({ error: firstZodMessage(error) }, { status: 400 });
    if (error instanceof Error && error.message.includes("AUTH_SECRET")) {
      return NextResponse.json({ error: "Authentication is not configured." }, { status: 503 });
    }
    return NextResponse.json({ error: "Registration could not be completed. Try again in a moment." }, { status: 503 });
  }
}
