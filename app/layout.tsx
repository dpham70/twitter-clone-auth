import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
import { Toaster } from "react-hot-toast";
import { NotificationProvider } from "@/components/notifications/notification-context";
import { ThemeSync } from "@/components/theme";
import { themeScript } from "@/lib/theme";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Twitter - Share Your Thoughts",
    template: "%s | Twitter",
  },
  description:
    "A modern Twitter built with Next.js. Share your thoughts, connect with others, and stay updated with the latest conversations.",
  keywords: [
    "twitter",
    "social media",
    "microblogging",
    "tweets",
    "social network",
  ],
  authors: [{ name: "Twitter" }],
  creator: "Twitter",
  publisher: "Twitter",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL("https://twitter.com"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://twitter.com",
    siteName: "Twitter",
    title: "Twitter - Share Your Thoughts",
    description:
      "A modern Twitter built with Next.js. Share your thoughts, connect with others, and stay updated with the latest conversations.",
    images: [
      {
        url: "/logo.png",
        width: 1200,
        height: 630,
        alt: "Twitter - Share Your Thoughts",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Twitter - Share Your Thoughts",
    description:
      "A modern Twitter built with Next.js. Share your thoughts, connect with others, and stay updated with the latest conversations.",
    images: ["/logo.png"],
    creator: "@twitter",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

// Lets the layout reach the screen edges so env(safe-area-inset-*) has values.
export const viewport: Viewport = {
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // The font variables must be on <html>, where globals.css applies font-sans.
    // themeScript may add .dark to <html> before React hydrates it.
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="antialiased">
        <NotificationProvider>{children}</NotificationProvider>
        <ThemeSync />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "var(--popover)",
              color: "var(--popover-foreground)",
              border: "1px solid var(--border)",
            },
          }}
        />
        <Analytics />
      </body>
    </html>
  );
}
