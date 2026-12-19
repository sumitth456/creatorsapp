import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { prisma } from "@/lib/prisma";
import { digest, hashPassword } from "@/lib/auth";
import { firstZodMessage, passwordSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const { token, password } = await request.json();
    if (typeof token !== "string" || token.length < 20) return NextResponse.json({ error: "Reset link is invalid or expired." }, { status: 400 });
    const safePassword = passwordSchema.parse(password);
    const record = await prisma.passwordResetToken.findUnique({ where: { tokenHash: digest(token) } });
    if (!record || record.expiresAt < new Date()) return NextResponse.json({ error: "Reset link is invalid or expired." }, { status: 400 });
    await prisma.$transaction([
      prisma.user.update({ where: { id: record.userId }, data: { passwordHash: await hashPassword(safePassword) } }),
      prisma.passwordResetToken.deleteMany({ where: { userId: record.userId } }),
      prisma.session.deleteMany({ where: { userId: record.userId } })
    ]);
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof ZodError) return NextResponse.json({ error: firstZodMessage(error) }, { status: 400 });
    return NextResponse.json({ error: "Password could not be reset." }, { status: 400 });
  }
}
