import type { Metadata } from "next";
import { Lora, Nunito_Sans } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { AuthProvider } from "@/lib/auth-context";
import { CartProvider } from "@/lib/cart-context";
import "./globals.css";
import ChristmasGlows from "@/components/christmas";

const lora = Lora({
  subsets: ["latin"],
  variable: "--font-lora",
});

const nunitoSans = Nunito_Sans({
  subsets: ["latin"],
  variable: "--font-nunito-sans",
});

export const metadata: Metadata = {
  title: "MavunoFresh - Fresh Produce Marketplace",
  description: "Discover fresh farm produce with MavunoFresh. Connect with farmers and shop quality avocados, vegetables, fruits, and more.",
  icons: {
    icon: [
      {
        url: "/icon-light-32x32.png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/icon-dark-32x32.png",
        media: "(prefers-color-scheme: dark)",
      },
      {
        url: "/icon.svg",
        type: "image/svg+xml",
      },
    ],
    apple: "/apple-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`bg-background ${lora.variable} ${nunitoSans.variable}`}>
      <body className="font-sans antialiased">
        <AuthProvider>
          <CartProvider>
            <ChristmasGlows lights ornaments={10} snow={60} />
            {children}
            {process.env.NODE_ENV === "production" && <Analytics />}
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
