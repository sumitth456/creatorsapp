import { randomInt } from "node:crypto";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { prisma } from "@/lib/prisma";
import { digest, sendVerificationEmail } from "@/lib/auth";
import { emailSchema, firstZodMessage } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const email = emailSchema.parse((await request.json()).email);
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || user.emailVerifiedAt) {
      return NextResponse.json({ message: "If verification is required, a new code will be sent." });
    }
    const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
    await prisma.$transaction([
      prisma.verificationCode.deleteMany({ where: { userId: user.id } }),
      prisma.verificationCode.create({ data: { userId: user.id, codeHash: digest(code), expiresAt: new Date(Date.now() + 600_000) } })
    ]);
    await sendVerificationEmail(email, code);
    return NextResponse.json({ message: "A new code has been sent." });
  } catch (error) {
    if (error instanceof ZodError) return NextResponse.json({ error: firstZodMessage(error) }, { status: 400 });
    return NextResponse.json({ error: "Code could not be sent. Check email delivery configuration." }, { status: 503 });
  }
}
