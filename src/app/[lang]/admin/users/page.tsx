import { getDictionary } from "@/get-dictionary";
import { Locale } from "@/i18n-config";
import AdminUsers from "@/components/admin/AdminUsers";

export default async function Page({ params: { lang } }: { params: { lang: Locale } }) {
  const dict = await getDictionary(lang);

  // 🔥 يجب تمرير lang هنا أيضاً
  return <AdminUsers dict={dict.AdminUsersPage} lang={lang} />;
}