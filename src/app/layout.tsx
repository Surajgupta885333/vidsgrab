import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { cn } from "@/lib/utils";
import { ClientToaster } from "@/components/ClientToaster";
import { CookieConsent } from "@/components/CookieConsent";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/seo";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#2563eb",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default:
      "VidsGrab — #1 Free YouTube Video Downloader & Instagram Reels Downloader 2026",
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  keywords: [
    "youtube video downloader",
    "instagram reels downloader",
    "youtube shorts downloader free",
    "download youtube videos online free",
    "free instagram video downloader",
    "youtube to mp3 downloader",
    "youtube downloader",
    "youtube to mp4",
    "download youtube shorts",
    "online video downloader",
    "best youtube downloader 2026",
    "instagram video downloader free",
    "save youtube videos",
    "4k video download",
  ],
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: "technology",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title:
      "VidsGrab — Free YouTube Video Downloader & Instagram Reels Downloader",
    description:
      "Download YouTube videos online free in MP4, MP3, 1080p & 4K. Best YouTube Shorts downloader free + Instagram Reels downloader. No signup.",
    type: "website",
    url: SITE_URL,
    siteName: SITE_NAME,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "VidsGrab — YouTube Video Downloader & Instagram Reels Downloader Free",
    description:
      "Download YouTube videos online free. YouTube to MP3 downloader, Shorts downloader, and free Instagram video downloader — no signup.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {
    // Add when available: google: "your-google-verification-code",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={cn("font-sans", inter.variable)}>
      <body className="min-h-screen bg-[hsl(var(--background))] antialiased">
        {children}
        <ClientToaster />
        <CookieConsent />
      </body>
    </html>
  );
}