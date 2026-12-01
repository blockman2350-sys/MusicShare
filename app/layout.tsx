import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://musicshare-production-0231.up.railway.app"),
  title: { default: "SoundShelf", template: "%s · SoundShelf" },
  description: "Music by Tracy Blocker. Listen and share with a link.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-100 text-slate-900 antialiased">{children}</body>
    </html>
  );
}
