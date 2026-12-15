import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Roket Hitung",
  description: "Mewarnai sambil berhitung tambah dan kurang",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#ece9ff" };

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
