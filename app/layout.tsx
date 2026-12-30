import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { AuthInitializer } from "@/components/auth/auth-initializer";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { getSiteBaseUrl, SEO_DEFAULTS } from "@/lib/seo";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-app",
});

const baseUrl = getSiteBaseUrl();

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    template: "%s | DGT Events",
    default: "DGT Events - Đặt vé sự kiện & Workshop",
  },
  description:
    "Khám phá và đặt vé sự kiện, workshop, hội thảo hot nhất chỉ trong vài giây. Thanh toán VietQR tự động, nhận vé điện tử và check-in QR tức thì tại DGT Events.",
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
    description:
      "Khám phá và đặt vé sự kiện, workshop, hội thảo hot nhất chỉ trong vài giây. Thanh toán VietQR tự động, nhận vé điện tử và check-in QR tức thì tại DGT Events.",
    url: baseUrl,
    siteName: SEO_DEFAULTS.siteName,
    images: {
      url: SEO_DEFAULTS.imageUrl,
      width: SEO_DEFAULTS.imageWidth,
      height: SEO_DEFAULTS.imageHeight,
      alt: "DGT Events - Đặt vé sự kiện & Workshop",
    },
    locale: SEO_DEFAULTS.locale,
    phoneNumbers: SEO_DEFAULTS.phoneNumbers,
    emails: SEO_DEFAULTS.emails,
    type: "website",
    countryName: SEO_DEFAULTS.countryName,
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
            {children}
            <Toaster theme="light" richColors position="bottom-right" />
          </NuqsAdapter>
        </TooltipProvider>
      </body>
    </html>
  );
}
