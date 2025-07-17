import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Navigation } from "@/components/layout/Navigation";
import { PWAInstaller } from "@/components/PWAInstaller";
import { ToastProvider } from "@/components/ui/Toast";
import SessionProvider from "@/components/providers/SessionProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport = "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover";

export const metadata: Metadata = {
  title: "Akıllı Rota - Smart Route Optimization",
  description: "B2B furniture material sales route optimization for Ankara Siteler region",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Akıllı Rota",
  },
  formatDetection: {
    telephone: false,
  },
  other: {
    "theme-color": "#2563eb",
    "mobile-web-app-capable": "yes",
    "apple-mobile-web-app-capable": "yes",
    "apple-mobile-web-app-status-bar-style": "default",
    "apple-mobile-web-app-title": "Akıllı Rota",
    "application-name": "Akıllı Rota",
    "msapplication-TileColor": "#2563eb",
    "msapplication-config": "/browserconfig.xml",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className="light" style={{ colorScheme: 'light' }}>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-gray-50 text-gray-900 light-mode-forced`}
      >
        <SessionProvider>
          <ToastProvider>
            <Navigation />
            <main className="min-h-screen bg-gray-50 pb-16 md:pb-0">
              {children}
            </main>
            <PWAInstaller />
          </ToastProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
