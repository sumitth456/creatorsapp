import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { unavailableDaysSchema } from "@/lib/validation";

export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const days = await prisma.unavailableDay.findMany({ where: { userId: user.id }, orderBy: { date: "asc" } });
  return NextResponse.json({ days: days.map((day) => ({ ...day, date: day.date.toISOString().slice(0, 10) })) });
}

export async function POST(request: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const { dates, label } = unavailableDaysSchema.parse(await request.json());
    await prisma.unavailableDay.createMany({ data: dates.map((date) => ({ userId: user.id, date: new Date(date + "T00:00:00.000Z"), label: label ?? null })), skipDuplicates: true });
    const days = await prisma.unavailableDay.findMany({ where: { userId: user.id }, orderBy: { date: "asc" } });
    return NextResponse.json({ days: days.map((day) => ({ ...day, date: day.date.toISOString().slice(0, 10) })) }, { status: 201 });
  } catch { return NextResponse.json({ error: "Choose valid unavailable dates." }, { status: 400 }); }
}

export async function DELETE(request: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await request.json();
  if (typeof id !== "string") return NextResponse.json({ error: "Date is required." }, { status: 400 });
  const removed = await prisma.unavailableDay.deleteMany({ where: { id, userId: user.id } });
  return removed.count ? NextResponse.json({ success: true }) : NextResponse.json({ error: "Date not found." }, { status: 404 });
}