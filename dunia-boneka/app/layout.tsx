import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dunia Boneka",
  description: "Buat boneka dan tata ruangan pesta atau dapur",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#ffe9f1" };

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
