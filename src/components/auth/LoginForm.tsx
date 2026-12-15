// src\components\auth\LoginForm.tsx
"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Mail, Lock, Loader2, AlertCircle, ArrowLeft, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

// Google Icon Component
const GoogleIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
  </svg>
);

interface LoginFormProps {
  dict: any;
  lang: string;
}

export default function LoginForm({ dict, lang }: LoginFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const isArabic = lang === "ar";

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (res?.error) {
        if (res.error === "USER_NOT_FOUND") setError(dict.error_user_not_found);
        else if (res.error === "WRONG_PASSWORD") setError(dict.error_wrong_password);
        else if (res.error === "NOT_VERIFIED") {
          setError(dict.error_not_verified);
          setTimeout(() => window.location.href = `/${lang}/verify?email=${encodeURIComponent(email)}`, 1500);
        } else setError(dict.error_invalid_credentials);
        setLoading(false);
      } else {
        router.push(`/${lang}`);
        router.refresh();
      }
    } catch (err) {
      setError(dict.error_generic);
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-[#050505] p-4 font-sans selection:bg-green-100 dark:selection:bg-green-900">
      
      {/* Background Blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-96 h-96 bg-green-200/20 dark:bg-green-900/10 rounded-full blur-3xl opacity-50" />
        <div className="absolute top-[20%] -right-[10%] w-80 h-80 bg-orange-100/20 dark:bg-orange-900/10 rounded-full blur-3xl opacity-50" />
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="relative w-full max-w-lg bg-white dark:bg-[#121212] rounded-[2.5rem] shadow-2xl shadow-gray-200/50 dark:shadow-black/50 border border-white/50 dark:border-white/5 overflow-hidden"
      >
        {/* Top Decoration Bar */}
        <div className="h-2 w-full bg-gradient-to-r from-green-600 to-green-400" />

        <div className="p-8 md:p-12">
          
          {/* Back Button */}
          <Link 
            href={`/${lang}`} 
            className="absolute top-8 left-8 p-2 rounded-full text-gray-400 hover:text-green-600 hover:bg-green-50 dark:hover:bg-white/5 transition-all"
          >
            <ArrowLeft size={20} className={isArabic ? "rotate-180" : ""} />
          </Link>

          {/* Logo & Title */}
          <div className="text-center mb-10">
            <div className="inline-block p-3 rounded-2xl bg-green-50 dark:bg-white/5 mb-4">
               <div className="relative w-10 h-10">
                 <Image src="/logo.png" alt="Logo" fill className="object-contain" />
               </div>
            </div>
            <h1 className="text-3xl font-black text-gray-900 dark:text-white mb-2 tracking-tight">
              {dict.login_title}
            </h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">
              {dict.login_subtitle}
            </p>
          </div>

          {/* Error Alert */}
          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }} 
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 rounded-2xl bg-red-50 dark:bg-red-500/10 border border-red-100 dark:border-red-500/20 flex items-start gap-3"
            >
              <AlertCircle className="text-red-500 shrink-0 mt-0.5" size={18} />
              <p className="text-sm font-bold text-red-600 dark:text-red-400">{error}</p>
            </motion.div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            
            {/* Email Field */}
            <div className="group">
              <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-1.5 ml-1 uppercase tracking-wide">
                {dict.email_label}
              </label>
              <div className="relative">
                <Mail className={`absolute ${isArabic ? "right-4" : "left-4"} top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-green-600 transition-colors`} size={20} />
                <input
                  type="email"
                  required
                  placeholder={dict.email_placeholder}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`w-full bg-gray-50 dark:bg-[#1a1a1a] text-gray-900 dark:text-white border-2 border-transparent focus:border-green-500/20 focus:bg-white dark:focus:bg-black rounded-2xl py-4 ${isArabic ? "pr-12 pl-4" : "pl-12 pr-4"} outline-none transition-all font-semibold placeholder:text-gray-400`}
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="group">
              <div className="flex justify-between items-center mb-1.5 ml-1">
                <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                  {dict.password_label}
                </label>
                <Link href={`/${lang}/forgot-password`} className="text-xs font-bold text-green-600 hover:text-green-700 dark:text-green-400 hover:underline">
  {dict.forgot_password}
</Link>
              </div>
              <div className="relative">
                <Lock className={`absolute ${isArabic ? "right-4" : "left-4"} top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-green-600 transition-colors`} size={20} />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full bg-gray-50 dark:bg-[#1a1a1a] text-gray-900 dark:text-white border-2 border-transparent focus:border-green-500/20 focus:bg-white dark:focus:bg-black rounded-2xl py-4 ${isArabic ? "pr-12 pl-4" : "pl-12 pr-4"} outline-none transition-all font-semibold placeholder:text-gray-400`}
                />
              </div>
            </div>

            {/* Submit Button */}
            <motion.button
              whileTap={{ scale: 0.98 }}
              disabled={loading}
              className="w-full bg-[#14532d] hover:bg-green-800 text-white font-bold py-4 rounded-2xl shadow-xl shadow-green-900/20 flex items-center justify-center gap-2 transition-all disabled:opacity-70 disabled:cursor-not-allowed mt-4"
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : dict.login_btn}
            </motion.button>
          </form>

          {/* Divider */}
          <div className="relative my-8 text-center">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200 dark:border-white/10"></div></div>
            <span className="relative bg-white dark:bg-[#121212] px-4 text-xs font-bold text-gray-400 uppercase tracking-wider">
              {dict.or_email}
            </span>
          </div>

          {/* Google Button */}
          <button
            onClick={() => signIn("google", { callbackUrl: `/${lang}` })}
            className="w-full flex items-center justify-center gap-3 bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/10 text-gray-700 dark:text-white font-bold py-3.5 rounded-2xl transition-all"
          >
            <GoogleIcon className="w-5 h-5" />
            <span>{dict.continue_google}</span>
          </button>

          {/* Register Link */}
          <p className="mt-8 text-center text-sm font-medium text-gray-500 dark:text-gray-400">
            {dict.no_account}{" "}
            <Link href={`/${lang}/register`} className="font-bold text-[#14532d] dark:text-green-400 hover:underline">
              {dict.register_link}
            </Link>
          </p>

        </div>
      </motion.div>
    </div>
  );
}