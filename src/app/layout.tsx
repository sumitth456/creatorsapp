import type { Metadata } from "next";
import type { ReactNode } from "react";
import { DM_Sans, Figtree, Geist, Inter, Urbanist } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree" });
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm" });
const urbanist = Urbanist({ subsets: ["latin"], variable: "--font-urbanist" });

export const metadata: Metadata = {
  title: "Creators.app | Your time, your terms",
  description: "Manage creator calls, booking requests, and availability with Creators.app."
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body className={[inter.variable, geist.variable, figtree.variable, dmSans.variable, urbanist.variable].join(" ")} style={{ fontFamily: "var(--font-inter), Inter, sans-serif" }}>{children}</body>
    </html>
  );
}
