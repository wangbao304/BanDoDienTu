import type { Metadata } from "next";
import { Inter, Playfair_Display, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "BlogSpace - Where Design Meets Innovation",
  description: "Explore the intersection of creativity, technology, and user experience. Discover insights that inspire and transform the way we think about digital design.",
  keywords: ["design", "development", "UI/UX", "technology", "blog", "innovation"],
  authors: [{ name: "BlogSpace Team" }],
  openGraph: {
    title: "BlogSpace - Where Design Meets Innovation",
    description: "Explore the intersection of creativity, technology, and user experience.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body
        className={`${inter.variable} ${playfair.variable} ${jetbrains.variable} font-inter antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
