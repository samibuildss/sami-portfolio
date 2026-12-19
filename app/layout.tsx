import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Geist, Geist_Mono } from "next/font/google";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

const siteUrl = getSiteUrl();
const siteTitle = "Sami Houtsonen – AI-verktyg och egna projekt";
const siteDescription =
  "Portfolio för Sami Houtsonen: egna AI-projekt, GARVIS under utveckling och mindre verktyg. Öppen för seriösa samarbeten och tydligt avgränsade uppdrag.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  alternates: {
    canonical: "/",
  },
  title: siteTitle,
  description: siteDescription,
  applicationName: "samidev.se",
  authors: [{ name: "Sami Houtsonen", url: siteUrl }],
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
  },
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    url: siteUrl,
    siteName: "samidev.se",
    locale: "sv_SE",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
  },
};

export const viewport: Viewport = {
  themeColor: "#0b0c0a",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="sv"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${bricolage.variable} h-full overflow-x-hidden antialiased`}
    >
      <head>
        {/* Marks that scripts run, so scroll animations never hide content when
            JavaScript fails to load. */}
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.classList.add('js')",
          }}
        />
      </head>
      <body className="min-h-full overflow-x-hidden bg-[#0b0c0a] text-[#f4f0e3]">
        {children}
      </body>
    </html>
  );
}
