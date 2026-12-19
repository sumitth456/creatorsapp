import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { providerStatus } from "@/lib/providers";

export async function POST(request: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { bookingId } = await request.json();
  const booking = await prisma.booking.findFirst({ where: { id: String(bookingId ?? ""), creatorId: user.id, status: "ACCEPTED" } });
  if (!booking) return NextResponse.json({ error: "Call not found." }, { status: 404 });
  if (!providerStatus().calling) {
    return NextResponse.json({
      error: "A calling provider is required for a real audio or video call. None is configured.",
      lobbyOnly: true
    }, { status: 503 });
  }
  return NextResponse.json({ error: "Calling provider credentials are present, but the live room exchange is not enabled in this environment." }, { status: 501 });
}
