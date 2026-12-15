import { getDictionary } from "@/get-dictionary";
import { Locale } from "@/i18n-config";
import LoginForm from "@/components/auth/LoginForm";

export default async function LoginPage({ params: { lang } }: { params: { lang: Locale } }) {
  const dict = await getDictionary(lang);
  return <LoginForm dict={dict.LoginPage} lang={lang} />;
}