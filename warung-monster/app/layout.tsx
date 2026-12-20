import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Warung Monster",
  description: "Belajar bahasa Inggris sambil melayani monster",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#fff0c9" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <head>
        {/* Menyamakan data dengan server lokal (lihat server/). */}
        <script src="/sync.js" />
      </head>
      <body>{children}</body>
    </html>
  );
}
