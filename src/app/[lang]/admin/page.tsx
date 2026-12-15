// src\app\[lang]\admin\page.tsx
import AdminDashboard from "@/components/admin/AdminDashboard";
import { getDictionary } from "@/get-dictionary";
import { Locale } from "@/i18n-config"; // تأكد من استيراد Locale

export default async function Page({ params: { lang } }: { params: { lang: Locale } }) {
  const dict = await getDictionary(lang);
  
  // 🔥 الخطأ كان هنا: يجب تمرير lang
  return <AdminDashboard dict={dict} lang={lang} />;
}