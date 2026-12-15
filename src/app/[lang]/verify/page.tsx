import { getDictionary } from "@/get-dictionary";
import { Locale } from "@/i18n-config";
import VerifyForm from "@/components/auth/VerifyForm";

export default async function VerifyPage({ params: { lang } }: { params: { lang: Locale } }) {
  const dict = await getDictionary(lang);

  return <VerifyForm dict={dict.Auth} lang={lang} />;
}