import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { bookingActionSchema } from "@/lib/validation";

export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const bookings = await prisma.booking.findMany({ where: { creatorId: user.id }, orderBy: { startsAt: "asc" } });
  return NextResponse.json({ bookings });
}

export async function PATCH(request: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const input = bookingActionSchema.parse(await request.json());
    if (input.action === "cancel-all") {
      const result = await prisma.booking.updateMany({ where: { creatorId: user.id, status: { in: ["PENDING", "ACCEPTED"] } }, data: { status: "CANCELLED" } });
      return NextResponse.json({ count: result.count, refundsRequireProvider: true });
    }
    const booking = await prisma.booking.findFirst({ where: { id: input.bookingId, creatorId: user.id } });
    if (!booking) return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    if (input.action === "accept") {
      if (booking.status !== "PENDING") return NextResponse.json({ error: "This request is no longer pending." }, { status: 409 });
      const settings = await prisma.bookingSettings.findUnique({ where: { userId: user.id } });
      const buffer = (settings?.breakMinutes ?? 15) * 60_000;
      const starts = booking.startsAt.getTime();
      const ends = starts + booking.durationMin * 60_000;
      const conflict = await prisma.booking.findFirst({ where: { creatorId: user.id, status: "ACCEPTED", id: { not: booking.id }, startsAt: { lt: new Date(ends + buffer) } } });
      if (conflict && conflict.startsAt.getTime() + conflict.durationMin * 60_000 + buffer > starts) return NextResponse.json({ error: "This time conflicts with another confirmed call." }, { status: 409 });
    } else if (input.action === "decline" && booking.status !== "PENDING") {
      return NextResponse.json({ error: "Only pending requests can be declined." }, { status: 409 });
    } else if (input.action === "cancel" && booking.status !== "ACCEPTED") {
      return NextResponse.json({ error: "Only upcoming confirmed calls can be cancelled." }, { status: 409 });
    }
    const status = input.action === "accept" ? "ACCEPTED" : input.action === "decline" ? "DECLINED" : "CANCELLED";
    const updated = await prisma.booking.update({ where: { id: booking.id }, data: { status, declineReason: input.action === "decline" ? input.reason ?? null : undefined } });
    return NextResponse.json({ booking: updated, refundRequiresProvider: input.action === "cancel" || input.action === "decline" });
  } catch { return NextResponse.json({ error: "Booking action could not be completed." }, { status: 400 }); }
}