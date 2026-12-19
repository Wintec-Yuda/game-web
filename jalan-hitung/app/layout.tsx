import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Jalan Hitung",
  description: "Jalur labirin tambah dan kurang untuk anak-anak",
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
