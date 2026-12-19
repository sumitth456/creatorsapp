import { randomInt } from "node:crypto";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { prisma } from "@/lib/prisma";
import { digest, sendSms } from "@/lib/auth";
import { firstZodMessage, normalizeIndianPhone, phoneSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const phone = phoneSchema.parse(normalizeIndianPhone(String((await request.json()).phone ?? "")));
    const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
    const existing = await prisma.user.findUnique({ where: { phone } });
    await prisma.phoneOtp.deleteMany({ where: { phone } });
    await prisma.phoneOtp.create({
      data: { phone, userId: existing?.id, codeHash: digest(code), expiresAt: new Date(Date.now() + 10 * 60_000) }
    });
    try {
      await sendSms(phone, "Your Creators.app code is " + code + ". It expires in 10 minutes.");
    } catch {
      return NextResponse.json({ error: "SMS delivery is not configured. Add Twilio credentials to send a real code." }, { status: 503 });
    }
    return NextResponse.json({ message: "Verification code sent.", phone });
  } catch (error) {
    if (error instanceof ZodError) return NextResponse.json({ error: firstZodMessage(error) }, { status: 400 });
    return NextResponse.json({ error: "The verification code could not be sent." }, { status: 503 });
  }
}
