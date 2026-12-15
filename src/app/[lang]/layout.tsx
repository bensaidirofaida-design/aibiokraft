import type { Metadata } from "next";
import { Inter, Cairo } from "next/font/google";
import "@/app/globals.css"; 
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { Providers } from "./providers";
import { i18n, Locale } from "@/i18n-config";
import { getDictionary } from "@/get-dictionary";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const cairo = Cairo({ subsets: ["arabic"], variable: "--font-cairo" });

export const metadata: Metadata = {
  title: "A&I Bio Packaging",
  description: "Solutions d'emballage kraft personnalisées en Algérie.",
  icons: {
    icon: "/icon.png", // Next.js يديها أوتوماتيكياً من src/app/icon.png
  },
};

export async function generateStaticParams() {
  return i18n.locales.map((locale) => ({ lang: locale }));
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { lang: Locale };
}) {
  const dict = await getDictionary(params.lang);

  const isArabic = params.lang === "ar";
  const direction = isArabic ? "rtl" : "ltr";
  const fontVariable = isArabic ? cairo.variable : inter.variable;
  const fontFamily = isArabic ? "font-cairo" : "font-sans";

  return (
    <html lang={params.lang} dir={direction} suppressHydrationWarning>
      <body
        className={`${fontVariable} ${fontFamily} antialiased bg-[#f9f8f4] dark:bg-[#09090b] transition-colors duration-300`}
      >
        <Providers>
          <div className="flex flex-col min-h-screen">
            {/* Navbar with lang prop */}
            <Navbar dict={dict.Navbar} lang={params.lang} />
            
            {/* 
               🔥 التعديل هنا: 
               أضفنا pt-24 (للموبايل) و md:pt-28 (للشاشات الكبيرة)
               هذا ينزل المحتوى للأسفل لكي لا يختفي تحت النافبار المثبتة
            */}
            <main className="flex-grow pt-24 md:pt-18">
              {children}
            </main>
            
            {/* Footer with lang prop */}
            <Footer dict={dict.Footer} lang={params.lang} />
          </div>
        </Providers>
      </body>
    </html>
  );
}