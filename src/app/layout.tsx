import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import HUDHeader from "@/components/HUDHeader";
import Footer from "@/components/Footer";
import GlobalCommandLayer from "@/components/GlobalCommandLayer";
import WhatsAppFloat from "@/components/ui/WhatsAppFloat";
import { ThemeProvider } from "@/components/ThemeProvider";
import { constructMetadata } from "@/lib/metadata";
import { getAllInsights } from "@/lib/insights";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = constructMetadata();

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#050507" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const insightsIndex = getAllInsights().map((post) => ({
    slug: post.slug,
    title: post.title,
    date: post.date,
    tags: post.tags,
  }));

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
    >
      <body className="bg-[var(--surface-canvas)] text-[var(--text-primary)] font-sans antialiased transition-colors duration-300">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
          <HUDHeader />
          {children}
          <Footer />
          <WhatsAppFloat />
          <GlobalCommandLayer insights={insightsIndex} />
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
