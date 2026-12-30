import type { Metadata, Viewport } from "next";
import { Cairo, Playfair_Display } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import { Navbar } from "@/components/Navbar";
import { CartDrawer } from "@/components/CartDrawer";
import { Footer } from "@/components/Footer";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { MobileAppShell } from "@/components/MobileAppShell";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-cairo",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-playfair",
});

export const viewport: Viewport = {
  themeColor: "#09090B",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: "Gold Store | المتجر الذهبي للأزياء والعطور والأحذية",
  description:
    "Gold Store — المتجر الذهبي يجمع أفضل محلات الملابس النسائية والرجالية والأطفال والأحذية والحقائب والعطور مع الطلب المباشر والدفع الآمن عبر PalPay و Jawwal Pay.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Gold Store",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: "/images/gold-store-emblem-dark.jpg",
    apple: "/images/gold-store-emblem-dark.jpg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className={`${cairo.variable} ${playfair.variable}`}>
      <body className="min-h-screen flex flex-col bg-[#F5F1E8] text-stone-900 pb-16 md:pb-0">
        <StoreProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartDrawer />
          <WhatsAppButton />
          <MobileAppShell />
        </StoreProvider>
      </body>
    </html>
  );
}
