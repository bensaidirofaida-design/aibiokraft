import { getDictionary } from "@/get-dictionary";
import { Locale } from "@/i18n-config";
import AdminProductsPage from "@/components/admin/AdminProductsPage"; // تأكد من الاسم الصحيح للمكون

export default async function Page({ params: { lang } }: { params: { lang: Locale } }) {
  const dict = await getDictionary(lang);

  // 🔥 يجب تمرير lang هنا أيضاً
  return <AdminProductsPage dict={dict.AdminProductsPage} lang={lang} />;
}