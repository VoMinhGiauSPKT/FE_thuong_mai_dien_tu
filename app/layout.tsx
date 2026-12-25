import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { AuthInitializer } from "@/components/auth/auth-initializer";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-app",
});

export const metadata: Metadata = {
  title: "DGT Events - Đặt vé sự kiện & Workshop",
  description: "Hệ thống TMĐT đặt vé sự kiện, workshop và check-in QR động",
};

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
