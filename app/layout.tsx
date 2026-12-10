import type { Metadata, Viewport } from "next";
import { Fraunces, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { AuthStatusToast } from "@/components/auth-status-toast";
import { Toaster } from "@/components/ui/sonner";
import { TopProgressBar } from "@/components/ui/top-progress-bar";
import "./globals.css";

// Variable font: no weight array, one file covers 400/500/700.
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jakarta",
});

// Not preloaded: the file downloads only on pages that render a tag code,
// so the finder page never pays for it.
const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: "500",
  display: "swap",
  preload: false,
  variable: "--font-jetbrains",
});

// Variable display serif for editorial headings and empty states;
// not preloaded so the finder page stays on a single font download.
const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["SOFT", "opsz"],
  display: "swap",
  preload: false,
  variable: "--font-fraunces",
});

const rawSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");
const siteUrl = rawSiteUrl && URL.canParse(rawSiteUrl) ? rawSiteUrl : undefined;

const DEFAULT_TITLE = "Uli — Printable QR Lost & Found Tags · Private Chat";
const DEFAULT_DESCRIPTION =
  "Create printable QR lost-and-found tags for bags, keys, laptops, and IDs. Print at home so finders can message you anonymously—no app or phone number shared.";

export const metadata: Metadata = {
  ...(siteUrl ? { metadataBase: new URL(siteUrl) } : {}),
  title: { default: DEFAULT_TITLE, template: "%s · Uli" },
  description: DEFAULT_DESCRIPTION,
  applicationName: "Uli",
  openGraph: {
    type: "website",
    siteName: "Uli",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [
      {
        url: "/uli-logo-1.png",
        alt: "Uli — Printable QR Lost & Found Tags",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: ["/uli-logo-1.png"],
  },
  icons: {
    icon: [
      { url: "/uli-logo-1.ico" },
      { url: "/uli-logo-1.svg", type: "image/svg+xml" },
    ],
    apple: "/uli-logo-1.png",
  },
};

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F8F5EF" },
    { media: "(prefers-color-scheme: dark)", color: "#15171A" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${jakarta.variable} ${jetbrains.variable} ${fraunces.variable}`}>
      <body className="min-h-dvh">
        <TopProgressBar />
        {children}
        <AuthStatusToast />
        <Toaster />
      </body>
    </html>
  );
}
