import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { profileSchema } from "@/lib/validation";
import { publicUser } from "@/lib/public-user";

export async function PATCH(request: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const data = profileSchema.parse(await request.json());
    const taken = await prisma.user.findFirst({ where: { username: { equals: data.username, mode: "insensitive" }, id: { not: user.id } }, select: { id: true } });
    if (taken) return NextResponse.json({ error: "That username is already taken." }, { status: 409 });
    const updated = await prisma.user.update({ where: { id: user.id }, data });
    return NextResponse.json({ user: publicUser(updated) });
  } catch { return NextResponse.json({ error: "Profile details are invalid." }, { status: 400 }); }
}

export async function GET(request: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const username = new URL(request.url).searchParams.get("username")?.trim();
  if (!username || !/^[a-zA-Z0-9_]{3,30}$/.test(username)) return NextResponse.json({ error: "Enter a valid username." }, { status: 400 });
  const existing = await prisma.user.findFirst({ where: { username: { equals: username, mode: "insensitive" }, id: { not: user.id } } });
  return NextResponse.json({ available: !existing });
}