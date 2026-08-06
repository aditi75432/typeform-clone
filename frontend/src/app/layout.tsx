import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Typeform — Ask awesomely",
  description:
    "Create beautiful, conversational forms and surveys. Build, share, and collect responses one question at a time.",
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} h-full bg-white antialiased`}>
      <body className="min-h-full flex flex-col bg-white text-[#262627]">
        {children}
      </body>
    </html>
  );
}
