import DesignsPage from "@/components/DesignsPage";
import { getDictionary } from "@/get-dictionary";

export default async function Page({ params }: { params: { lang: string } }) {
  const dict = await getDictionary(params.lang as "fr" | "ar");
  
  return <DesignsPage dict={dict} lang={params.lang} />;
}

export const dynamic = "force-dynamic";