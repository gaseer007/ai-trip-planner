import type { Metadata } from "next";
import { Playfair_Display, DM_Sans } from "next/font/google";
import "./globals.css";
import Navigation from "@/components/Navigation";
import { Toaster } from "@/components/ui/sonner";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
});

export const metadata: Metadata = {
  title: "VOYAGER | AI Trip Planner",
  description: "Plan your next adventure with AI",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${playfair.variable} ${dmSans.variable} antialiased bg-slate-950 text-white min-h-screen font-body`}>
        <div className="flex">
          <Navigation />
          <main className="flex-1 w-full min-h-screen relative">
            {children}
          </main>
        </div>
        <Toaster position="top-center" expand={false} richColors />
      </body>
    </html>
  );
}
