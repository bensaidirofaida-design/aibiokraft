import { getDictionary } from "@/get-dictionary";
import { Locale } from "@/i18n-config";
import AddProductForm from "./AddProductForm";

export default async function Page({
  params: { lang },
}: {
  params: { lang: Locale };
}) {
  // جلب القاموس بناءً على اللغة من الرابط
  const dict = await getDictionary(lang);

  // تمرير اللغة والترجمة الخاصة بصفحة الإضافة فقط
  return <AddProductForm lang={lang} dict={dict.AdminAddProduct} />;
}