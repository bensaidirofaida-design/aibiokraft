// src\app\[lang]\about\page.tsx
import AboutPage from "@/components/AboutPage";
import { getDictionary } from "@/get-dictionary";

export default async function Page({ params }: { params: { lang: string } }) {
  const dict = await getDictionary(params.lang as "fr" | "ar");
  
  return <AboutPage dict={dict} lang={params.lang} />;
}

export const dynamic = "force-dynamic";