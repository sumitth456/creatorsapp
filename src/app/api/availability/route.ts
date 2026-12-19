import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { availabilitySchema } from "@/lib/validation";

const recommended = [
  { weekday: 0, slots: [] }, { weekday: 1, slots: [{ startMinute: 600, endMinute: 780 }, { startMinute: 900, endMinute: 1080 }] },
  { weekday: 2, slots: [{ startMinute: 600, endMinute: 780 }, { startMinute: 840, endMinute: 1080 }] },
  { weekday: 3, slots: [{ startMinute: 600, endMinute: 1080 }] }, { weekday: 4, slots: [{ startMinute: 660, endMinute: 780 }, { startMinute: 840, endMinute: 1080 }] },
  { weekday: 5, slots: [{ startMinute: 600, endMinute: 960 }] }, { weekday: 6, slots: [{ startMinute: 660, endMinute: 840 }] }
];

export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const records = await prisma.availability.findMany({ where: { userId: user.id }, orderBy: [{ weekday: "asc" }, { startMinute: "asc" }] });
  const days = records.length ? Array.from({ length: 7 }, (_, weekday) => ({ weekday, slots: records.filter((slot) => slot.weekday === weekday && slot.isActive).map(({ startMinute, endMinute }) => ({ startMinute, endMinute })) })) : recommended;
  return NextResponse.json({ availability: { timezone: user.timezone, days } });
}

export async function PUT(request: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = availabilitySchema.parse(await request.json());
    if (!Intl.supportedValuesOf("timeZone").includes(body.timezone)) return NextResponse.json({ error: "Select a supported timezone." }, { status: 400 });
    await prisma.$transaction(async (tx) => {
      await tx.user.update({ where: { id: user.id }, data: { timezone: body.timezone, bookingsReadyAt: new Date() } });
      await tx.availability.deleteMany({ where: { userId: user.id } });
      const slots = body.days.flatMap((day) => day.slots.map((slot) => ({ userId: user.id, weekday: day.weekday, ...slot })));
      if (slots.length) await tx.availability.createMany({ data: slots });
    });
    return NextResponse.json({ success: true });
  } catch { return NextResponse.json({ error: "Availability contains invalid or overlapping time slots." }, { status: 400 }); }
}