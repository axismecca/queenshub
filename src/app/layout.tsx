import type { Metadata } from "next";
import { Jost, Source_Serif_4, Space_Mono } from "next/font/google";
import JsonLd from "@/components/JsonLd";
import { websiteSchema } from "@/lib/schema";
import { SITE_NAME, SITE_ORIGIN } from "@/lib/site";
import "./globals.css";

const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
});

const spaceMono = Space_Mono({
  variable: "--font-space-mono",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  title: "QUEENSHUB — Who Runs Queens, and How to Reach Them",
  // Keep under 160 characters or search results truncate it.
  description:
    "Who governs your Queens address: community board, council member, assembly member, state senator, representative. Free, no account, no tracking.",
  keywords: [
    "Queens NYC",
    "community board",
    "city council district",
    "who is my council member",
    "Queens government",
    "civic association",
  ],
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    title: "QUEENSHUB — Who Runs Queens",
    description: "Six layers of government sit on your address. Here are all of them.",
    type: "website",
    url: "/",
    siteName: SITE_NAME,
    locale: "en_US",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "QUEENSHUB, a guide to the Borough of Queens. Who runs Queens? Six layers of government sit on your address. queenshub.pages.dev",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "QUEENSHUB — Who Runs Queens",
    description: "Six layers of government sit on your address. Here are all of them.",
    images: ["/og.png"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${jost.variable} ${sourceSerif.variable} ${spaceMono.variable} h-full antialiased`}
    >
      <body className="grain min-h-full flex flex-col">
        {/* Show `.reveal` content when scripts are off. */}
        <noscript>
          <style>{".reveal{opacity:1!important;transform:none!important}"}</style>
        </noscript>
        {/* Skip link, WCAG 2.4.1 Bypass Blocks. */}
        <a
          href="#main"
          /* `display` stays unprefixed: Tailwind variants do not apply to custom classes. */
          className="display sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[200] focus:border-[2.5px] focus:border-ink focus:bg-atomic focus:px-5 focus:py-3 focus:text-ink"
        >
          Skip to content
        </a>
        <JsonLd data={websiteSchema()} />
        {children}
      </body>
    </html>
  );
}
