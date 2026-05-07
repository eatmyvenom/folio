import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Inter } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import "./globals.css";

/*
 * Body face — Inter, served via next/font/google with display: swap so
 * we never block paint on a font request. The CSS variable is consumed
 * in globals.css under `--font-sans`.
 */
const inter = Inter({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

/*
 * Display face — Bricolage Grotesque (variable). Used for the JH
 * monogram, headings, and the home hero. Heavier subset because we
 * lean on bold/semi-bold weights for the editorial look.
 */
const bricolage = Bricolage_Grotesque({
  variable: "--font-display-family",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: {
    default: "JH · Jacob Hagan Photography",
    template: "%s · JH Photography",
  },
  description:
    "Wedding, event, and portrait photography by Jacob Hagan — based in Orange County, CA.",
  metadataBase: new URL("https://jacobhaganphoto.com"),
  applicationName: "JH Photography",
  authors: [{ name: "Jacob Hagan" }],
  creator: "Jacob Hagan",
  keywords: [
    "wedding photographer",
    "Orange County wedding photographer",
    "editorial wedding photography",
    "portrait photographer",
    "event photographer",
    "Jacob Hagan",
  ],
  openGraph: {
    type: "website",
    locale: "en_US",
    title: "JH · Jacob Hagan Photography",
    description:
      "Modern editorial photography in Orange County and wherever the work goes.",
    siteName: "JH Photography",
  },
  twitter: {
    card: "summary_large_image",
    title: "JH · Jacob Hagan Photography",
    description:
      "Modern editorial photography in Orange County and wherever the work goes.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#fafaf9",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${bricolage.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-bg text-ink">
        <Header />
        <main className="flex-1 flex flex-col">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
