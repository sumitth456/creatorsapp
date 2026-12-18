import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSession, digest } from "@/lib/auth";
import { emailSchema } from "@/lib/validation";
import { publicUser } from "@/lib/public-user";

export async function POST(request: Request) {
  try {
    const { email: rawEmail, code } = await request.json();
    const email = emailSchema.parse(rawEmail);
    const user = await prisma.user.findUnique({ where: { email } });
    const record = user && await prisma.verificationCode.findFirst({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });
    if (!user || !record || record.expiresAt < new Date() || digest(String(code ?? "")) !== record.codeHash) return NextResponse.json({ error: "The verification code is invalid or expired." }, { status: 400 });
    await prisma.$transaction([prisma.user.update({ where: { id: user.id }, data: { emailVerifiedAt: new Date() } }), prisma.verificationCode.deleteMany({ where: { userId: user.id } })]);
    await createSession(user.id);
    return NextResponse.json({ user: publicUser({ ...user, emailVerifiedAt: new Date() }) });
  } catch { return NextResponse.json({ error: "Verification could not be completed." }, { status: 400 }); }
}