import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lab Warna",
  description: "Campur warna di kuali lalu hidupkan gambar",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#f3e8ff" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
