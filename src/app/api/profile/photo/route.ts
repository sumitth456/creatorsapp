import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const allowed = new Set(["image/jpeg", "image/png", "image/webp"]);

export async function GET() {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const asset = await prisma.avatarAsset.findUnique({ where: { userId: user.id } });
  if (!asset) return NextResponse.json({ error: "No photo saved." }, { status: 404 });
  return new NextResponse(Buffer.from(asset.bytes), {
    headers: { "Content-Type": asset.mimeType, "Cache-Control": "private, max-age=60" }
  });
}

export async function POST(request: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = await request.json();
    const mimeType = String(body.mimeType ?? "");
    const data = String(body.data ?? "");
    if (!allowed.has(mimeType)) return NextResponse.json({ error: "This file is too large. Please use a PNG or JPG under 5MB." }, { status: 400 });
    const bytes = Buffer.from(data, "base64");
    if (!bytes.length || bytes.length > 5 * 1024 * 1024) {
      return NextResponse.json({ error: "This file is too large. Please use a PNG or JPG under 5MB." }, { status: 400 });
    }
    await prisma.$transaction([
      prisma.avatarAsset.upsert({
        where: { userId: user.id },
        create: { userId: user.id, mimeType, bytes },
        update: { mimeType, bytes }
      }),
      prisma.user.update({ where: { id: user.id }, data: { avatarUrl: "/api/profile/photo" } })
    ]);
    return NextResponse.json({ avatarUrl: "/api/profile/photo?v=" + Date.now() });
  } catch {
    return NextResponse.json({ error: "Upload failed. Check your connection and try again." }, { status: 400 });
  }
}
