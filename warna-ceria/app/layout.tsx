import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Warna Ceria",
  description: "Game mewarnai sesuai angka untuk anak-anak",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#fff3d6" };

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
