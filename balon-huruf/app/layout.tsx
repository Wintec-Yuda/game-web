import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Balon Huruf",
  description: "Pecahkan balon huruf untuk menyusun kata",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#dff1ff" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
