// src\app\[lang]\page.tsx
import { getDictionary } from "@/get-dictionary";
import { Locale } from "@/i18n-config";
import HomeClient from "@/components/HomeClient";

export default async function Page({ params: { lang } }: { params: { lang: Locale } }) {
  const dict = await getDictionary(lang);
  
  // 🔥 نمرر dict.HomeClient هنا
  return <HomeClient dict={dict.HomeClient} lang={lang} />;
}