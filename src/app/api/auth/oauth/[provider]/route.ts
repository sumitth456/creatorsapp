import { NextResponse } from "next/server";
import { providerStatus } from "@/lib/providers";

export async function GET(_request: Request, context: { params: Promise<{ provider: string }> }) {
  const { provider } = await context.params;
  const status = providerStatus();
  if (provider === "google" && status.google) {
    const redirect = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    redirect.searchParams.set("client_id", process.env.GOOGLE_CLIENT_ID!);
    redirect.searchParams.set("redirect_uri", (process.env.APP_URL ?? "") + "/api/auth/oauth/google/callback");
    redirect.searchParams.set("response_type", "code");
    redirect.searchParams.set("scope", "openid email profile");
    return NextResponse.redirect(redirect);
  }
  if (provider === "apple" && status.apple) {
    return NextResponse.json({ error: "Apple sign-in is configured but the callback exchange still needs the Apple private key flow." }, { status: 501 });
  }
  return NextResponse.json({ error: provider + " sign-in is not configured." }, { status: 503 });
}
