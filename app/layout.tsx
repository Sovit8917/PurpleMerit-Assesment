import type { Metadata } from "next";
import "@fontsource-variable/geist";
import "@fontsource-variable/inter";
import "@fontsource-variable/figtree";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/urbanist";
import "./globals.css";
import { StoreProvider } from "@/lib/store";

export const metadata: Metadata = { title: "Creators.app", description: "Login and booking flows" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-sans">
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
