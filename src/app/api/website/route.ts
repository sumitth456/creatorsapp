import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { firstZodMessage, websiteSchema } from "@/lib/validation";
import { publicUser } from "@/lib/public-user";

export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({
    website: {
      themeColor: user.themeColor,
      themeFont: user.themeFont,
      username: user.username,
      completedAt: user.websiteCompletedAt
    }
  });
}

export async function PUT(request: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const data = websiteSchema.parse(await request.json());
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        themeColor: data.themeColor,
        themeFont: data.themeFont,
        websiteCompletedAt: data.complete ? new Date() : user.websiteCompletedAt
      }
    });
    return NextResponse.json({ user: publicUser(updated) });
  } catch (error) {
    if (error instanceof ZodError) return NextResponse.json({ error: firstZodMessage(error) }, { status: 400 });
    return NextResponse.json({ error: "Website settings could not be saved." }, { status: 400 });
  }
}
