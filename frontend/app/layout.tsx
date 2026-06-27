import "./globals.css";
import type { Metadata } from "next";
import { Inter } from "next/font/google";

const primaryFont = Inter({
  subsets: ["latin"],
  display: "swap",
  fallback: ["Segoe UI", "Arial", "sans-serif"],
  variable: "--font-body",
});

export const metadata: Metadata = {
  title: "ExceptionIQ - AI Exception Intelligence",
  description: "AI Exception Intelligence",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body className={`${primaryFont.variable}`}>
        {children}
      </body>
    </html>
  );
}
