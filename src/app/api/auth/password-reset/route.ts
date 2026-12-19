import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { digest, sendEmail } from "@/lib/auth";
import { EmailConfigurationError, EmailDeliveryError } from "@/lib/email";
import { emailSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const email = emailSchema.parse((await request.json()).email);
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return NextResponse.json({ message: "If an account exists, a reset link has been sent." });

    const token = randomBytes(32).toString("base64url");
    const record = await prisma.passwordResetToken.create({
      data: { userId: user.id, tokenHash: digest(token), expiresAt: new Date(Date.now() + 30 * 60_000) }
    });

    try {
      const origin = process.env.APP_URL;
      if (!origin) throw new EmailConfigurationError();
      const resetUrl = new URL("/reset-password", origin);
      resetUrl.searchParams.set("token", token);
      await sendEmail(email, "Reset your Creators.app password", "Use this link to reset your password: " + resetUrl.toString());
      await prisma.passwordResetToken.deleteMany({ where: { userId: user.id, id: { not: record.id } } });
    } catch (error) {
      await prisma.passwordResetToken.delete({ where: { id: record.id } });
      throw error;
    }

    return NextResponse.json({ message: "If an account exists, a reset link has been sent." });
  } catch (error) {
    if (error instanceof EmailConfigurationError) {
      return NextResponse.json({ error: "Email delivery is not configured. Try again later." }, { status: 503 });
    }
    if (error instanceof EmailDeliveryError) {
      const message = error.reason === "authentication" ? "Email provider authentication failed. Check the SMTP credentials." : "Password reset email could not be delivered. Try again later.";
      return NextResponse.json({ error: message }, { status: 502 });
    }
    return NextResponse.json({ error: "Password reset could not be completed. Check the submitted details." }, { status: 400 });
  }
}
