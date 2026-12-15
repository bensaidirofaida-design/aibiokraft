import ProfilePage from "@/components/ProfilePage";
import { getDictionary } from "@/get-dictionary";

export default async function Page({ params }: { params: { lang: string } }) {
  const dict = await getDictionary(params.lang as "fr" | "ar");
  
  return <ProfilePage dict={dict} lang={params.lang} />;
}

export const dynamic = "force-dynamic";