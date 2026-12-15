"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { Mail, ArrowLeft, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { getDictionary } from "@/get-dictionary"; // تأكد من استيراد دالة الترجمة أو استخدام Props مباشرة إذا كنت في Client component داخل Page

// هذا مثال لـ Page Component يستدعي Client Component أو نكتبه مباشرة
// لتبسيط الأمر سأكتبه كـ Client Component مباشرة لكن يجب وضعه في page.tsx

export default function ForgotPasswordPage({ params: { lang } }: { params: { lang: string } }) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const isArabic = lang === "ar";

  // نصوص ثابتة مؤقتاً حتى نضيفها للقاموس
  const t = isArabic ? {
    title: "استعادة كلمة المرور",
    subtitle: "أدخل بريدك الإلكتروني وسنرسل لك رمز التحقق.",
    email_label: "البريد الإلكتروني",
    send_btn: "إرسال الرمز",
    sending: "جاري الإرسال...",
    back: "العودة لتسجيل الدخول",
    error_not_found: "لم نجد حساباً بهذا البريد.",
    error_google: "هذا الحساب مسجل عبر جوجل، يرجى تسجيل الدخول باستخدامه.",
    error_generic: "حدث خطأ ما، حاول مجدداً.",
  } : {
    title: "Mot de passe oublié",
    subtitle: "Entrez votre email et nous vous enverrons un code.",
    email_label: "Adresse Email",
    send_btn: "Envoyer le code",
    sending: "Envoi en cours...",
    back: "Retour à la connexion",
    error_not_found: "Aucun compte trouvé avec cet email.",
    error_google: "Ce compte utilise Google, veuillez vous connecter avec.",
    error_generic: "Une erreur est survenue.",
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (data.success) {
        // توجيه لصفحة تغيير الباسورد مع الإيميل
        router.push(`/${lang}/reset-password?email=${encodeURIComponent(email)}`);
      } else {
        if (data.message === "USER_NOT_FOUND") setError(t.error_not_found);
        else if (data.message === "GOOGLE_ACCOUNT") setError(t.error_google);
        else setError(t.error_generic);
      }
    } catch (err) {
      setError(t.error_generic);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-[#050505] p-4 font-sans">
      <Link href={`/${lang}/login`} className="absolute top-8 left-8 p-2 rounded-full bg-white dark:bg-white/10 hover:bg-gray-100 transition-colors shadow-sm">
        <ArrowLeft className={`text-gray-600 dark:text-white ${isArabic ? 'rotate-180' : ''}`} size={20} />
      </Link>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-white dark:bg-[#121212] rounded-[2.5rem] shadow-2xl p-8 md:p-12 border border-white/50 dark:border-white/5"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 text-[#14532d] dark:text-green-400 rounded-full flex items-center justify-center mx-auto mb-4">
            <Mail size={32} />
          </div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white mb-2">{t.title}</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">{t.subtitle}</p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-2xl bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/20 flex items-center gap-3 text-red-600 dark:text-red-400 text-sm font-bold">
            <AlertCircle size={20} /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide ml-1">{t.email_label}</label>
            <div className="relative">
              <Mail className={`absolute ${isArabic ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-gray-400`} size={20} />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full bg-gray-50 dark:bg-[#1a1a1a] text-gray-900 dark:text-white rounded-2xl py-4 ${isArabic ? 'pr-12 pl-4' : 'pl-12 pr-4'} border-2 border-transparent focus:border-green-500/20 focus:bg-white dark:focus:bg-black outline-none transition-all font-semibold`}
                placeholder="name@example.com"
              />
            </div>
          </div>

          <button
            disabled={loading}
            className="w-full bg-[#14532d] hover:bg-green-800 text-white font-bold py-4 rounded-2xl shadow-xl shadow-green-900/20 flex items-center justify-center gap-2 transition-all disabled:opacity-70"
          >
            {loading ? <Loader2 className="animate-spin" /> : t.send_btn}
          </button>
        </form>
      </motion.div>
    </div>
  );
}