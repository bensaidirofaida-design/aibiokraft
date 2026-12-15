import { getDictionary } from "@/get-dictionary";
import { Locale } from "@/i18n-config";
import AdminSettings from "@/components/admin/AdminSettings";

export default async function Page({ params: { lang } }: { params: { lang: Locale } }) {
  const dict = await getDictionary(lang);
  // Pass 'lang' prop here:
  return <AdminSettings dict={dict.AdminSettingsPage} lang={lang} />;
}