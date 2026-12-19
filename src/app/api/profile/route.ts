import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { firstZodMessage, profileSchema, usernameSchema } from "@/lib/validation";
import { publicUser } from "@/lib/public-user";

function suggestionsFor(username: string, firstName?: string | null, lastName?: string | null) {
  const base = username.replace(/[^a-zA-Z0-9]/g, "").toLowerCase() || "creator";
  const first = (firstName ?? "").replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
  const last = (lastName ?? "").replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
  return Array.from(new Set([
    first && last ? first + "." + last : "",
    base + "_k",
    "its" + base,
    base + "1",
    first && last ? first + last : "",
    base + ".creator"
  ].filter(Boolean))).slice(0, 6);
}

export async function PATCH(request: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const data = profileSchema.parse(await request.json());
    const taken = await prisma.user.findFirst({ where: { username: { equals: data.username, mode: "insensitive" }, id: { not: user.id } }, select: { id: true } });
    if (taken) {
      const suggestions = [];
      for (const candidate of suggestionsFor(data.username, data.firstName, data.lastName)) {
        const exists = await prisma.user.findFirst({ where: { username: { equals: candidate, mode: "insensitive" } }, select: { id: true } });
        if (!exists) suggestions.push(candidate);
        if (suggestions.length === 3) break;
      }
      return NextResponse.json({ error: "This username is already taken.", suggestions }, { status: 409 });
    }
    const updated = await prisma.user.update({ where: { id: user.id }, data });
    return NextResponse.json({ user: publicUser(updated) });
  } catch (error) {
    if (error instanceof ZodError) return NextResponse.json({ error: firstZodMessage(error) }, { status: 400 });
    return NextResponse.json({ error: "Profile details are invalid." }, { status: 400 });
  }
}

export async function GET(request: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const username = new URL(request.url).searchParams.get("username")?.trim() ?? "";
  const parsed = usernameSchema.safeParse(username);
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid username." }, { status: 400 });
  const existing = await prisma.user.findFirst({ where: { username: { equals: parsed.data, mode: "insensitive" }, id: { not: user.id } } });
  const suggestions = [];
  if (existing) {
    for (const candidate of suggestionsFor(parsed.data, user.firstName, user.lastName)) {
      const taken = await prisma.user.findFirst({ where: { username: { equals: candidate, mode: "insensitive" } }, select: { id: true } });
      if (!taken) suggestions.push(candidate);
      if (suggestions.length === 3) break;
    }
  }
  return NextResponse.json({ available: !existing, suggestions });
}
