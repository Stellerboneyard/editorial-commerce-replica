import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Editorial Commerce & Octaboot Bespoke Scrollytelling Replica",
  description:
    "Interactive 3D editorial lookbook, orbital sneaker wheel, and scroll-scrubbed bespoke garment anatomy experience.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased selection:bg-neutral-900 selection:text-white">
        {children}
      </body>
    </html>
  );
}
