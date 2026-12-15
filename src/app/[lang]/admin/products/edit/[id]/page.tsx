import { getDictionary } from "@/get-dictionary";
import { Locale } from "@/i18n-config";
import EditProductPage from "./EditProductForm";

export default async function Page({
  params: { lang, id },
}: {
  params: { lang: Locale; id: string };
}) {
  const dict = await getDictionary(lang);

  return <EditProductPage lang={lang} id={id} dict={dict.AdminEditProduct} />;
}