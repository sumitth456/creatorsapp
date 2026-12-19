import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { prisma } from "@/lib/prisma";
import { createSession, digest } from "@/lib/auth";
import { firstZodMessage, normalizeIndianPhone, phoneSchema } from "@/lib/validation";
import { publicUser } from "@/lib/public-user";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const phone = phoneSchema.parse(normalizeIndianPhone(String(body.phone ?? "")));
    const code = String(body.code ?? "");
    const record = await prisma.phoneOtp.findFirst({ where: { phone }, orderBy: { createdAt: "desc" } });
    if (!record || record.expiresAt < new Date() || digest(code) !== record.codeHash) {
      return NextResponse.json({ error: "That code didn't match. Try again." }, { status: 400 });
    }
    const user = await prisma.$transaction(async (tx) => {
      const existing = await tx.user.findUnique({ where: { phone } });
      const saved = existing
        ? await tx.user.update({ where: { id: existing.id }, data: { phoneVerifiedAt: new Date() } })
        : await tx.user.create({ data: { phone, phoneVerifiedAt: new Date() } });
      await tx.phoneOtp.deleteMany({ where: { phone } });
      return saved;
    });
    await createSession(user.id);
    return NextResponse.json({ user: publicUser(user) });
  } catch (error) {
    if (error instanceof ZodError) return NextResponse.json({ error: firstZodMessage(error) }, { status: 400 });
    return NextResponse.json({ error: "Phone verification could not be completed." }, { status: 503 });
  }
}
