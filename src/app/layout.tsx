import type { Metadata } from "next";
import type { CSSProperties, ReactNode } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import { siteConfig } from "@/config/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: siteConfig.appTitle,
  description: `Surat kecil dari ${siteConfig.senderName} untuk ${siteConfig.recipientName}.`,
};

const theme = {
  "--color-bg": siteConfig.theme.background,
  "--color-surface": siteConfig.theme.surface,
  "--color-surface-soft": siteConfig.theme.surfaceSoft,
  "--color-primary": siteConfig.theme.primary,
  "--color-primary-strong": siteConfig.theme.primaryStrong,
  "--color-text": siteConfig.theme.text,
  "--color-muted": siteConfig.theme.muted,
  "--color-border": siteConfig.theme.border,
  "--color-accent": siteConfig.theme.accent,
  "--color-accent-soft": siteConfig.theme.accentSoft,
  "--color-butter": siteConfig.theme.butter,
} as CSSProperties;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      style={theme}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
