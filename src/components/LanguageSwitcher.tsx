// src\components\LanguageSwitcher.tsx
"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Globe } from "lucide-react";

export default function LanguageSwitcher() {
  const pathname = usePathname();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isOpen, setIsOpen] = useState(false);

  // استخراج اللغة الحالية من الرابط (أول جزء بعد الدومين)
  const currentLang = pathname.split("/")[1]; 

  const switchLanguage = (newLang: string) => {
    if (!pathname) return "/";
    
    const segments = pathname.split("/");
    segments[1] = newLang; // استبدال ar بـ fr أو العكس
    const newPath = segments.join("/");

    startTransition(() => {
      router.push(newPath);
      setIsOpen(false);
    });
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 rounded-full text-[#14532d] dark:text-white hover:bg-gray-100 dark:hover:bg-white/10 transition-colors flex items-center gap-1"
      >
        <Globe size={20} />
        <span className="text-xs font-bold uppercase">{currentLang === "ar" ? "AR" : "FR"}</span>
      </button>

      {isOpen && (
        <div className="absolute top-full mt-2 right-0 bg-white dark:bg-[#1a1a1a] shadow-xl rounded-xl border border-gray-100 dark:border-white/10 p-1 w-24 z-50">
          <button
            onClick={() => switchLanguage("fr")}
            className={`w-full text-left px-3 py-2 text-sm font-bold rounded-lg hover:bg-gray-50 dark:hover:bg-white/5 ${currentLang === 'fr' ? 'text-green-600' : 'text-gray-700 dark:text-white'}`}
          >
            🇫🇷 Français
          </button>
          <button
            onClick={() => switchLanguage("ar")}
            className={`w-full text-left px-3 py-2 text-sm font-bold rounded-lg hover:bg-gray-50 dark:hover:bg-white/5 ${currentLang === 'ar' ? 'text-green-600' : 'text-gray-700 dark:text-white'}`}
          >
            🇩🇿 العربية
          </button>
        </div>
      )}
    </div>
  );
}