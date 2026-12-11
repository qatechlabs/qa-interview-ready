import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { SITE } from "@/lib/config";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PointerEffects } from "@/components/PointerEffects";
import { SiteMotion } from "@/components/SiteMotion";

const sans = localFont({ src: "./fonts/GeistVF.woff", variable: "--font-geist-sans", weight: "100 900" });
const display = localFont({ src: "./fonts/BricolageGrotesque.woff2", variable: "--font-display", weight: "200 800" });
const mono = localFont({ src: "./fonts/GeistMonoVF.woff", variable: "--font-geist-mono", weight: "100 900" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: `${SITE.name}: QA & SDET interview preparation`, template: `%s | ${SITE.name}` },
  description:
    "Prepare for QA, automation and SDET interviews with an ordered study path for every level, from fresher to test architect. 60-second answers with explanations, examples and code.",
  openGraph: { siteName: SITE.name, type: "website" },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${sans.variable} ${mono.variable} ${display.variable} font-sans antialiased`}>
        <PointerEffects />
        <SiteMotion />
        <SiteHeader />
        <main className="mx-auto w-full max-w-5xl px-4 pb-16 pt-6 sm:px-6">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
