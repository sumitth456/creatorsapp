import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { prisma } from "@/lib/prisma";
import { emailSchema, firstZodMessage } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const email = emailSchema.parse((await request.json()).email);
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return NextResponse.json({ next: "create-password", email });
    if (!user.emailVerifiedAt) return NextResponse.json({ next: "verify", email, needsVerification: true });
    return NextResponse.json({ next: "password", email });
  } catch (error) {
    if (error instanceof ZodError) return NextResponse.json({ error: firstZodMessage(error) }, { status: 400 });
    return NextResponse.json({ error: "The account lookup could not be completed." }, { status: 503 });
  }
}
