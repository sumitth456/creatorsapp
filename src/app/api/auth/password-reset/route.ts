import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { prisma } from "@/lib/prisma";
import { digest, sendEmail } from "@/lib/auth";
import { emailSchema, firstZodMessage } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const email = emailSchema.parse((await request.json()).email);
    const user = await prisma.user.findUnique({ where: { email } });
    if (user) {
      const token = randomBytes(32).toString("base64url");
      await prisma.passwordResetToken.deleteMany({ where: { userId: user.id } });
      await prisma.passwordResetToken.create({ data: { userId: user.id, tokenHash: digest(token), expiresAt: new Date(Date.now() + 30 * 60_000) } });
      const origin = process.env.APP_URL;
      if (!origin) throw new Error("APP_URL is not configured.");
      await sendEmail(email, "Reset your Creators.app password", origin + "/reset-password?token=" + encodeURIComponent(token));
    }
    return NextResponse.json({ message: "If an account exists, a reset link has been sent." });
  } catch (error) {
    if (error instanceof ZodError) return NextResponse.json({ error: firstZodMessage(error) }, { status: 400 });
    return NextResponse.json({ error: "Password reset delivery is not configured." }, { status: 503 });
  }
}
