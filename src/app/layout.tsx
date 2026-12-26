import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/layout/AuthContext";
import { ErpStoreProvider } from "@/components/layout/ErpStoreContext";
import { ToastProvider } from "@/components/ui/Toast";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "AuraP2P — P2P Mini ERP",
  description:
    "Luxury-minimalist Procurement-to-Pay Mini ERP modeled after Epicor Kinetic workflows.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "P2P ERP",
  },
};

export const viewport: Viewport = {
  themeColor: "#172221",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="font-sans bg-canvas text-ink antialiased min-h-screen">
        <AuthProvider>
          <ErpStoreProvider>
            <ToastProvider>{children}</ToastProvider>
          </ErpStoreProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
