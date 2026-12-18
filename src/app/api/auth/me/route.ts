import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { publicUser } from "@/lib/public-user";
export async function GET() {
  const user = await currentUser();
  return user ? NextResponse.json({ user: publicUser(user) }) : NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}