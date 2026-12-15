// src\middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { i18n } from './i18n-config';
import { match as matchLocale } from '@formatjs/intl-localematcher';
import Negotiator from 'negotiator';

// دالة تحديد اللغة المناسبة للمستخدم
function getLocale(request: NextRequest): string | undefined {
  const negotiatorHeaders: Record<string, string> = {};
  request.headers.forEach((value, key) => (negotiatorHeaders[key] = value));

  const locales: string[] = [...i18n.locales];

  let languages = new Negotiator({ headers: negotiatorHeaders }).languages();

  try {
    return matchLocale(languages, locales, i18n.defaultLocale);
  } catch (e) {
    return i18n.defaultLocale;
  }
}

export async function middleware(req: NextRequest) {
  const pathname = req.nextUrl.pathname;

  // 1. استثناء الملفات الثابتة والـ API من المعالجة لتسريع الموقع
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.startsWith('/static') ||
    pathname.includes('.') // للملفات مثل logo.png, robots.txt
  ) {
    return NextResponse.next();
  }

  // 2. التحقق من وجود اللغة في الرابط (i18n Check)
  // هل الرابط يبدأ بـ /fr أو /ar ؟
  const pathnameIsMissingLocale = i18n.locales.every(
    (locale: string) => !pathname.startsWith(`/${locale}/`) && pathname !== `/${locale}`
  );

  // إذا لم تكن اللغة موجودة، قم بإعادة التوجيه (مثلاً: /admin -> /fr/admin)
  if (pathnameIsMissingLocale) {
    const locale = getLocale(req);
    return NextResponse.redirect(
      new URL(`/${locale}${pathname.startsWith('/') ? '' : '/'}${pathname}`, req.url)
    );
  }

  // 3. التحقق من الصلاحيات (Auth Check for Admin)
  // الآن نحن متأكدون أن الرابط يحتوي على لغة (مثل /fr/admin)
  // لذا نفحص هل يحتوي الرابط على كلمة /admin
  const isAdminPath = i18n.locales.some((locale: string) =>
    pathname.startsWith(`/${locale}/admin`)
  );

  if (isAdminPath) {
    const token = await getToken({
      req,
      secret: process.env.NEXTAUTH_SECRET,
    });

    // إذا لم يكن مسجلاً أو ليس أدمن
    if (!token || token.role !== "ADMIN") {
      // نستخرج اللغة الحالية من الرابط لنعيد توجيهه للصفحة الرئيسية بنفس لغته
      const currentLocale = pathname.split('/')[1]; // يأخذ fr أو ar
      return NextResponse.redirect(new URL(`/${currentLocale}`, req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  // الماتشر يجب أن يشمل كل شيء الآن ليعمل تعدد اللغات في الموقع كاملاً
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};