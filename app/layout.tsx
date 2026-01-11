import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Build-in-Trust",
  description: "Secure construction project management",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}