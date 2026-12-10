import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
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

export const metadata: Metadata = {
  title: { default: "Uli: QR lost-and-found tags", template: "%s · Uli" },
  description:
    "Free QR tags that let honest finders message you, without sharing your number.",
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
    { media: "(prefers-color-scheme: light)", color: "#F6F7F9" },
    { media: "(prefers-color-scheme: dark)", color: "#12171D" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${jakarta.variable} ${jetbrains.variable}`}>
      <body className="min-h-dvh">
        <TopProgressBar />
        {children}
        <AuthStatusToast />
        <Toaster />
      </body>
    </html>
  );
}
