"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Lock, Loader2, CheckCircle2, AlertCircle, KeyRound } from "lucide-react";

function ResetContent({ lang }: { lang: string }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const email = searchParams.get("email") || "";
  const isArabic = lang === "ar";

  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const t = isArabic ? {
    title: "تغيير كلمة المرور",
    subtitle: "أدخل الرمز الذي وصلك وكلمة المرور الجديدة.",
    code_label: "رمز التحقق",
    pass_label: "كلمة المرور الجديدة",
    btn: "تغيير كلمة المرور",
    processing: "جاري التحديث...",
    success: "تم تغيير كلمة المرور بنجاح!",
    redirect: "يتم تحويلك لصفحة الدخول...",
    error_code: "الرمز غير صحيح أو منتهي الصلاحية.",
    error_generic: "حدث خطأ ما.",
  } : {
    title: "Nouveau mot de passe",
    subtitle: "Entrez le code reçu et votre nouveau mot de passe.",
    code_label: "Code de vérification",
    pass_label: "Nouveau mot de passe",
    btn: "Changer le mot de passe",
    processing: "Mise à jour...",
    success: "Mot de passe modifié avec succès !",
    redirect: "Redirection vers la connexion...",
    error_code: "Code invalide ou expiré.",
    error_generic: "Une erreur est survenue.",
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code, newPassword }),
      });
      const data = await res.json();

      if (data.success) {
        setSuccess(true);
        setTimeout(() => router.push(`/${lang}/login`), 2000);
      } else {
        if (data.message === "INVALID_CODE" || data.message === "EXPIRED_CODE") setError(t.error_code);
        else setError(t.error_generic);
      }
    } catch (err) {
      setError(t.error_generic);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="w-full max-w-md bg-white dark:bg-[#121212] rounded-[2.5rem] shadow-2xl p-10 text-center border border-green-500/20">
        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6 animate-bounce">
          <CheckCircle2 size={40} />
        </div>
        <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-2">{t.success}</h2>
        <p className="text-gray-500">{t.redirect}</p>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-md bg-white dark:bg-[#121212] rounded-[2.5rem] shadow-2xl p-8 md:p-12 border border-white/50 dark:border-white/5"
    >
      <div className="text-center mb-8">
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
          <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide ml-1">{t.code_label}</label>
          <div className="relative">
            <KeyRound className={`absolute ${isArabic ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-gray-400`} size={20} />
            <input
              type="text"
              required
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className={`w-full bg-gray-50 dark:bg-[#1a1a1a] text-gray-900 dark:text-white rounded-2xl py-4 ${isArabic ? 'pr-12 pl-4' : 'pl-12 pr-4'} border-2 border-transparent focus:border-green-500/20 focus:bg-white dark:focus:bg-black outline-none transition-all font-bold tracking-widest text-lg`}
              placeholder="123456"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide ml-1">{t.pass_label}</label>
          <div className="relative">
            <Lock className={`absolute ${isArabic ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-gray-400`} size={20} />
            <input
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className={`w-full bg-gray-50 dark:bg-[#1a1a1a] text-gray-900 dark:text-white rounded-2xl py-4 ${isArabic ? 'pr-12 pl-4' : 'pl-12 pr-4'} border-2 border-transparent focus:border-green-500/20 focus:bg-white dark:focus:bg-black outline-none transition-all font-semibold`}
              placeholder="••••••••"
            />
          </div>
        </div>

        <button
          disabled={loading}
          className="w-full bg-[#14532d] hover:bg-green-800 text-white font-bold py-4 rounded-2xl shadow-xl shadow-green-900/20 flex items-center justify-center gap-2 transition-all disabled:opacity-70"
        >
          {loading ? <Loader2 className="animate-spin" /> : t.btn}
        </button>
      </form>
    </motion.div>
  );
}

export default function ResetPasswordPage({ params: { lang } }: { params: { lang: string } }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-[#050505] p-4 font-sans">
      <Suspense fallback={<Loader2 className="animate-spin text-green-600" size={40} />}>
        <ResetContent lang={lang} />
      </Suspense>
    </div>
  );
}