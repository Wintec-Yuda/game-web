import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pabrik Angka Ajaib",
  description: "Rakit mesin angka dan pecahkan teka-teki matematika",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#dff3f1" };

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
