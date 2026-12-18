import { NextResponse } from "next/server";
import { z } from "zod";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const pricingSchema = z.object({ videoPriceInPaise: z.number().int().min(100).max(100_000_000), voicePriceInPaise: z.number().int().min(100).max(100_000_000) });
export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const pricing = await prisma.creatorPricing.findUnique({ where: { userId: user.id } });
  return NextResponse.json({ pricing: pricing ?? { videoPriceInPaise: 150000, voicePriceInPaise: 80000 } });
}
export async function PUT(request: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const data = pricingSchema.parse(await request.json());
    const pricing = await prisma.creatorPricing.upsert({ where: { userId: user.id }, create: { userId: user.id, ...data }, update: data });
    return NextResponse.json({ pricing });
  } catch { return NextResponse.json({ error: "Prices must be whole amounts above zero." }, { status: 400 }); }
}