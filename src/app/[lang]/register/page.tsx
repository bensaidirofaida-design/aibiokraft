import { getDictionary } from "@/get-dictionary";
import { Locale } from "@/i18n-config";
import RegisterForm from "@/components/auth/RegisterForm";

export default async function RegisterPage({ params: { lang } }: { params: { lang: Locale } }) {
  const dict = await getDictionary(lang);

  return <RegisterForm dict={dict.Auth} lang={lang} />;
}