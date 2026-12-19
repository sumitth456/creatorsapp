import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { firstZodMessage, unavailableDaysSchema } from "@/lib/validation";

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
    const start = new Date(dates.slice().sort()[0] + "T00:00:00.000Z");
    const end = new Date(dates.slice().sort().at(-1) + "T23:59:59.999Z");
    const conflicts = await prisma.booking.findMany({
      where: { creatorId: user.id, status: { in: ["PENDING", "ACCEPTED"] }, startsAt: { gte: start, lte: end } },
      orderBy: { startsAt: "asc" }
    });
    await prisma.unavailableDay.createMany({
      data: dates.map((date) => ({ userId: user.id, date: new Date(date + "T00:00:00.000Z"), label: label ?? null })),
      skipDuplicates: true
    });
    const days = await prisma.unavailableDay.findMany({ where: { userId: user.id }, orderBy: { date: "asc" } });
    return NextResponse.json({
      days: days.map((day) => ({ ...day, date: day.date.toISOString().slice(0, 10) })),
      existingBookings: conflicts.map((booking) => ({ id: booking.id, fanName: booking.fanName, startsAt: booking.startsAt, callType: booking.callType })),
      message: "These days are blocked for new bookings. Existing booked calls stay booked."
    }, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) return NextResponse.json({ error: firstZodMessage(error) }, { status: 400 });
    return NextResponse.json({ error: "Choose valid unavailable dates." }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await request.json();
  if (typeof id !== "string") return NextResponse.json({ error: "Date is required." }, { status: 400 });
  const removed = await prisma.unavailableDay.deleteMany({ where: { id, userId: user.id } });
  return removed.count ? NextResponse.json({ success: true }) : NextResponse.json({ error: "Date not found." }, { status: 404 });
}
