import type { Metadata } from "next";
import { Alexandria } from "next/font/google";
import "./globals.css";
import { PlatformProvider } from "@/components/PlatformProvider";

const alexandria = Alexandria({
  variable: "--font-alexandria",
  subsets: ["arabic", "latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "بريميوم للشقق الفندقية | إقامة راقية حول العالم بحجز مباشر",
  description:
    "شركة واحدة تمتلك وتدير أفخم الشقق الفندقية والمفروشة في أبرز الوجهات العالمية. توفر فوري، أسعار مباشرة، وإدارة موحدة 24/7.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${alexandria.variable} h-full scroll-smooth antialiased`}
    >
      <body
        className={`${alexandria.className} ${alexandria.variable} min-h-full bg-[#F1F5F9] text-[#0F172A] selection:bg-[#1D4ED8]/15 selection:text-[#1E293B]`}
      >
        <PlatformProvider>{children}</PlatformProvider>
      </body>
    </html>
  );
}
