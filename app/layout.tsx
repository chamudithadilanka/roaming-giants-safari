import type { Metadata, Viewport } from "next";
import { Kaushan_Script, Montserrat } from "next/font/google";
import "./globals.css";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800", "900"],
});

const kaushan = Kaushan_Script({
  variable: "--font-kaushan",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: "Roaming Giants Safari | Elephant Safaris in Sri Lanka",
  description:
    "Discover the Wild. Experience the Giants. Elephant jeep safaris in Minneriya, Kaudulla and Hurulu Eco Park, Sri Lanka. View packages, browse the gallery and book online.",
  keywords: ["elephant safari", "Sri Lanka safari", "Minneriya", "Kaudulla", "Habarana", "jeep safari", "The Gathering"],
  openGraph: {
    title: "Roaming Giants Safari — Sri Lanka",
    description: "Discover the Wild. Experience the Giants.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#050d06",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${montserrat.variable} ${kaushan.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
