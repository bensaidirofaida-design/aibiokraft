import ProductsPage from "@/components/ProductsPage"; // ✅ استيراد المكون
import { getDictionary } from "@/get-dictionary";

export default async function Page({ params }: { params: { lang: string } }) {
  const dict = await getDictionary(params.lang as "fr" | "ar"); // ✅ جلب القاموس
  
  return <ProductsPage dict={dict} lang={params.lang} />; // ✅ تمرير البيانات
}