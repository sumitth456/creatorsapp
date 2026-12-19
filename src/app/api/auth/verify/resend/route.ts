import { randomInt } from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { EmailConfigurationError, EmailDeliveryError } from "@/lib/email";
import { assertVerificationReady, digest, sendVerificationEmail } from "@/lib/auth";
import { emailSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const email = emailSchema.parse((await request.json()).email);
    assertVerificationReady();

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || user.emailVerifiedAt) {
      return NextResponse.json({ message: "If verification is required, a new code will be sent." });
    }

    const latestCode = await prisma.verificationCode.findFirst({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" }
    });
    if (latestCode && Date.now() - latestCode.createdAt.getTime() < 60_000) {
      return NextResponse.json({ error: "Please wait before requesting another code." }, { status: 429 });
    }

    const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
    const codeHash = digest(code);
    await sendVerificationEmail(email, code);

    await prisma.$transaction([
      prisma.verificationCode.deleteMany({ where: { userId: user.id } }),
      prisma.verificationCode.create({
        data: { userId: user.id, codeHash, expiresAt: new Date(Date.now() + 10 * 60_000) }
      })
    ]);

    return NextResponse.json({ message: "A new code has been sent." });
  } catch (error) {
    if (error instanceof Error && error.message.includes("Verification service")) {
      return NextResponse.json({ error: "Email verification is not configured. Try again later." }, { status: 503 });
    }
    if (error instanceof EmailConfigurationError) return NextResponse.json({ error: "Email verification is not configured. Try again later." }, { status: 503 });
    if (error instanceof EmailDeliveryError) {
      const message = error.reason === "authentication" ? "Email provider authentication failed. Check the SMTP credentials." : "Verification email could not be delivered. Try again later.";
      return NextResponse.json({ error: message }, { status: 502 });
    }
    return NextResponse.json({ error: "Code could not be sent. Check the submitted email and try again." }, { status: 400 });
  }
}
