import { getDictionary } from "@/get-dictionary";
import { Locale } from "@/i18n-config";
import CheckoutPage from "@/components/CheckoutPage";

export default async function Page({ params: { lang } }: { params: { lang: Locale } }) {
  const dict = await getDictionary(lang);
  return <CheckoutPage dict={dict} lang={lang} />;
}