import { NextResponse } from "next/server";
import { z } from "zod";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
const schema = z.object({ breakMinutes: z.number().int().min(0).max(120), minimumNoticeHours: z.number().int().min(1).max(168), maximumAdvanceDays: z.number().int().min(1).max(365) });
export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ settings: await prisma.bookingSettings.findUnique({ where: { userId: user.id } }) ?? { breakMinutes: 15, minimumNoticeHours: 24, maximumAdvanceDays: 30 } });
}
export async function PUT(request: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const data = schema.parse(await request.json());
    const settings = await prisma.bookingSettings.upsert({ where: { userId: user.id }, create: { userId: user.id, ...data }, update: data });
    return NextResponse.json({ settings });
  } catch { return NextResponse.json({ error: "Booking rules are invalid." }, { status: 400 }); }
}