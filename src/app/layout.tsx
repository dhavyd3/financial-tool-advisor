import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Sora } from "next/font/google";
import "./globals.css";
import { NebulaBackground } from "@/components/NebulaBackground";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";

const display = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});
const body = Sora({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "WealthConnect — Your Financial Health Score",
    template: "%s · WealthConnect",
  },
  description:
    "Check your Financial Health across 5 pillars in 60 seconds. Free, private, mobile-first.",
  applicationName: "WealthConnect",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "WealthConnect",
  },
  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/apple-touch-icon.png",
  },
  openGraph: {
    type: "website",
    siteName: "WealthConnect",
    title: "WealthConnect — Your Financial Health Score",
    description:
      "Check your Financial Health across 5 pillars in 60 seconds. Free & private.",
  },
};

export const viewport: Viewport = {
  themeColor: "#0B0B12",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className="min-h-screen">
        <NebulaBackground />
        {children}
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
