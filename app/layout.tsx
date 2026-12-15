
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "MENA | Business Management",
    template: "%s | MENA",
  },
  description:
    "MENA is a secure business management platform for daily financial reporting, branch operations, and consolidated business insights.",
  applicationName: "MENA",
  keywords: [
    "MENA",
    "Business Management",
    "Financial Reporting",
    "Daily Reports",
    "Branch Management",
    "Business Operations",
  ],
  robots: {
    index: false,
    follow: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#fafaf8",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-[#fafaf8] font-sans text-slate-900">
        {children}
      </body>
    </html>
  );
}
