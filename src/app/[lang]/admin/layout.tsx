// src\app\[lang]\admin\layout.tsx
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { ReactNode } from "react";
import { getDictionary } from "@/get-dictionary";
import Navbar from "@/components/navbar";
// import Footer from "@/components/footer"; // إذا قررت تفعيله لاحقاً

// --- إعدادات الحماية (Security Layout) ---
export default async function AdminLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: { lang: string };
}) {
  const dict = await getDictionary(params.lang as "fr" | "ar");
  
  // 1. جلب بيانات الجلسة
  const session = await getServerSession(authOptions);

  // 2. إذا لم يكن مسجلاً للدخول -> توجيه لصفحة الدخول
  if (!session?.user?.email) {
    redirect(`/${params.lang}/login`);
  }

  // 3. التحقق من قاعدة البيانات هل هو ADMIN حقاً؟
  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  });

  // 4. إذا لم يكن Admin -> ارجعه للصفحة الرئيسية
  if (user?.role !== "ADMIN") {
    redirect(`/${params.lang}`);
  }

  // 5. إذا نجح في كل الاختبارات -> اعرض المحتوى
  return (
    <div className="min-h-screen bg-[#f9f8f4] dark:bg-black transition-colors duration-300">
      
      {/* 🔥 التصحيح هنا: أضفنا lang={params.lang} */}
      <Navbar dict={dict.Navbar} lang={params.lang} />
      
      {/* نضيف مسافة (Padding) كي لا يختفي المحتوى تحت النافبار المثبتة */}
      <main className="pt-24 md:pt-28">
        {children}
      </main>

      {/* <Footer dict={dict.Footer} lang={params.lang} /> */}
    </div>
  );
}
