import { getDictionary } from "@/get-dictionary";
import { Locale } from "@/i18n-config";
import AdminDesignsClient from "@/components/admin/AdminDesignsClient";

export default async function Page({ params: { lang } }: { params: { lang: Locale } }) {
  const dict = await getDictionary(lang);

  // 🔥 يجب تمرير lang هنا أيضاً
  return <AdminDesignsClient dict={dict.AdminDesignsPage} lang={lang} />;
}