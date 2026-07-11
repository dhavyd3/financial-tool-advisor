import type { Metadata, Viewport } from "next";
import InitColorSchemeScript from "@mui/material/InitColorSchemeScript";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v15-appRouter";
import "./globals.css";
import { archivo, figtree } from "@/theme/fonts";
import { colorSchemeSelector } from "@/theme";
import { AppTheme } from "@/components/providers/AppTheme";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";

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
    statusBarStyle: "default",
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
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#111416" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${figtree.variable}`}
      suppressHydrationWarning
    >
      <body>
        <InitColorSchemeScript
          attribute={colorSchemeSelector}
          defaultMode="light"
        />
        <AppRouterCacheProvider>
          <AppTheme>{children}</AppTheme>
        </AppRouterCacheProvider>
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
