import type { Metadata, Viewport } from "next";
import { Cormorant, Montserrat, Noto_Sans_Myanmar } from "next/font/google";
import { BRAND } from "@/lib/brand";
import "./globals.css";

const cormorant = Cormorant({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-montserrat",
  display: "swap",
});

const myanmar = Noto_Sans_Myanmar({
  subsets: ["myanmar"],
  weight: ["400", "500", "600"],
  variable: "--font-myanmar",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${BRAND.name} — Handwoven Traditional Fashion`,
    template: `%s · ${BRAND.name}`,
  },
  description:
    "Ceremonial textiles, silverwork and traditional dress, handcrafted by Kachin artisans in Kachin State, Myanmar.",
  metadataBase: new URL("http://localhost:3000"),
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#5E0E14",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${montserrat.variable} ${myanmar.variable}`}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
