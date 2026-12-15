// src\components\auth\VerifyForm.tsx
"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Loader2, KeyRound, Mail, ArrowLeft, CheckCircle2, AlertCircle } from "lucide-react";
import Link from "next/link";

interface VerifyFormProps {
  dict: any;
  lang: string;
}

function VerifyContent({ dict, lang }: VerifyFormProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const emailFromUrl = searchParams.get("email") || "";

  const [email, setEmail] = useState(emailFromUrl);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  
  const isArabic = lang === "ar";

  useEffect(() => {
    if (emailFromUrl) setEmail(emailFromUrl);
  }, [emailFromUrl]);

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      });

      const data = await res.json();

      if (data.success) {
        setSuccess(dict.success_verified);
        setTimeout(() => {
          router.push(`/${lang}/login`); // التوجيه لصفحة الدخول بنفس اللغة
        }, 1500);
      } else {
        setError(dict.error_code_invalid);
      }
    } catch (err) {
      setError(dict.error_generic);
    } finally {
      setLoading(false);
    }
  }

  return (
    <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md bg-white dark:bg-[#121212] border border-gray-100 dark:border-white/5 rounded-[2rem] p-8 md:p-10 shadow-xl shadow-gray-100/50 dark:shadow-none"
      >
        <div className="text-center mb-8">
          <h1 className="text-3xl font-black text-[#14532d] dark:text-white mb-2">
            {dict.verify_title}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            {dict.verify_subtitle}
          </p>
        </div>

        {error && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mb-6 p-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 flex items-center gap-3 text-red-600 dark:text-red-400 text-sm font-medium">
            <AlertCircle size={18} className="shrink-0" /> {error}
          </motion.div>
        )}
        {success && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="mb-6 p-4 rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-900/30 flex items-center gap-3 text-green-600 dark:text-green-400 text-sm font-medium">
            <CheckCircle2 size={18} className="shrink-0" /> {success}
          </motion.div>
        )}

        <form onSubmit={handleVerify} className="space-y-5">
          {/* Email */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-500 mx-1">{dict.email_label}</label>
            <div className="relative">
              <Mail className={`absolute ${isArabic ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-gray-400`} size={18} />
              <input
                required
                type="email"
                placeholder={dict.email_placeholder}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                readOnly={!!emailFromUrl}
                className={`w-full bg-gray-50 dark:bg-black/20 text-gray-900 dark:text-white border border-gray-200 dark:border-white/10 rounded-xl py-3.5 ${isArabic ? 'pr-11 pl-4' : 'pl-11 pr-4'} outline-none focus:ring-2 focus:ring-[#14532d] transition-all font-medium placeholder:text-gray-400 ${emailFromUrl ? 'opacity-70 cursor-not-allowed' : ''}`}
              />
            </div>
          </div>

          {/* Code */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-gray-500 mx-1">{dict.code_label}</label>
            <div className="relative">
              <KeyRound className={`absolute ${isArabic ? 'right-4' : 'left-4'} top-1/2 -translate-y-1/2 text-gray-400`} size={18} />
              <input
                required
                type="text"
                maxLength={6}
                placeholder={dict.code_placeholder}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className={`w-full bg-gray-50 dark:bg-black/20 text-gray-900 dark:text-white border border-gray-200 dark:border-white/10 rounded-xl py-3.5 ${isArabic ? 'pr-11 pl-4' : 'pl-11 pr-4'} outline-none focus:ring-2 focus:ring-[#14532d] transition-all font-bold tracking-widest text-lg placeholder:font-normal placeholder:tracking-normal placeholder:text-gray-400`}
              />
            </div>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={loading}
            type="submit"
            className="w-full bg-[#14532d] hover:bg-green-800 text-white font-bold py-4 rounded-xl shadow-lg shadow-green-900/20 flex items-center justify-center gap-2 transition-all disabled:opacity-70 disabled:cursor-not-allowed mt-4"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin w-5 h-5" />
                {dict.verifying}
              </>
            ) : (
              dict.verify_btn
            )}
          </motion.button>
        </form>
    </motion.div>
  );
}

// المكون الرئيسي الذي يصدر للخارج
export default function VerifyForm({ dict, lang }: VerifyFormProps) {
  const isArabic = lang === "ar";
  
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f9f8f4] dark:bg-black px-4 transition-colors">
      <Link href={`/${lang}/login`} className="absolute top-8 left-8 p-2 rounded-full bg-white dark:bg-white/10 hover:bg-gray-100 dark:hover:bg-white/20 transition-colors shadow-sm z-50">
        <ArrowLeft className={`text-gray-600 dark:text-white ${isArabic ? 'rotate-180' : ''}`} size={20} />
      </Link>
      
      <Suspense fallback={<Loader2 className="animate-spin text-[#14532d]" size={40} />}>
        <VerifyContent dict={dict} lang={lang} />
      </Suspense>
    </div>
  );
}