import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kuas Ajaib",
  description: "Gosok gambar untuk membangunkan hewan-hewan",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#e4f7ee" };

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
