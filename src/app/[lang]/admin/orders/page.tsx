import { getDictionary } from "@/get-dictionary";
import { Locale } from "@/i18n-config";
import AdminOrdersClient from "@/components/admin/AdminOrdersClient";

export default async function Page({ params: { lang } }: { params: { lang: Locale } }) {
  const dict = await getDictionary(lang);

  // 🔥 يجب تمرير lang هنا أيضاً
  return <AdminOrdersClient dict={dict.AdminOrders} lang={lang} />;
}