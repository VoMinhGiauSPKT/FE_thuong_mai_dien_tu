import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import { Suspense } from "react";
import "./globals.css";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { AuthInitializer } from "@/components/auth/auth-initializer";
import { TrafficTracker } from "@/components/shared/traffic-tracker";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { getSiteBaseUrl, SEO_DEFAULTS } from "@/lib/seo";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-app",
});

const baseUrl = getSiteBaseUrl();

const defaultDescription =
  "Đặt vé sự kiện, workshop và hội thảo dễ dàng tại DGT Events. Thanh toán VietQR tự động, nhận vé và check-in QR tức thì.";

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    template: "%s | DGT Events",
    default: "DGT Events - Đặt vé sự kiện & Workshop",
  },
  description: defaultDescription,
  keywords: [
    "đặt vé sự kiện",
    "vé workshop",
    "vé hội thảo",
    "vé âm nhạc",
    "mua vé online",
    "check-in QR",
    "DGT Events",
  ],
  openGraph: {
    title: "DGT Events - Đặt vé sự kiện & Workshop",
    description: defaultDescription,
    url: baseUrl,
    siteName: SEO_DEFAULTS.siteName,
    images: {
      url: SEO_DEFAULTS.imageUrl,
      width: SEO_DEFAULTS.imageWidth,
      height: SEO_DEFAULTS.imageHeight,
      type: SEO_DEFAULTS.imageType,
      alt: "DGT Events - Đặt vé sự kiện & Workshop",
    },
    locale: SEO_DEFAULTS.locale,
    phoneNumbers: SEO_DEFAULTS.phoneNumbers,
    emails: SEO_DEFAULTS.emails,
    type: "website",
    countryName: SEO_DEFAULTS.countryName,
  },
  twitter: {
    card: "summary_large_image",
    title: "DGT Events - Đặt vé sự kiện & Workshop",
    description: defaultDescription,
    images: [SEO_DEFAULTS.imageUrl],
  },
  verification: {
    google: "qH8LO6ffdwmvR6N9buR0buV58IBfdIXJ0cHeplIbaRw",
  },
  alternates: {
    canonical: baseUrl,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi" className={`${beVietnamPro.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <TooltipProvider>
          <NuqsAdapter>
            <AuthInitializer />
            <Suspense fallback={null}>
              <TrafficTracker />
            </Suspense>
            {children}
            <Toaster theme="light" richColors position="bottom-right" />
          </NuqsAdapter>
        </TooltipProvider>
      </body>
    </html>
  );
}
