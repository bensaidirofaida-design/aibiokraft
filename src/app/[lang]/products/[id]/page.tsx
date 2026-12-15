import { getDictionary } from "@/get-dictionary";
import { Locale } from "@/i18n-config";
import ProductDetailsPage from "@/components/ProductDetailsPage";

export default async function Page({ params: { lang } }: { params: { lang: Locale } }) {
  const dict = await getDictionary(lang);
  return <ProductDetailsPage dict={dict} lang={lang} />;
}