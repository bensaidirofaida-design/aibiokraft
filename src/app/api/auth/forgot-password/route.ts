// src\app\api\auth\forgot-password\route.ts
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { mailer } from "@/lib/email";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const { email } = await req.json();

    const user = await prisma.user.findUnique({
      where: { email },
    });

    // لا نخبر المستخدم إذا كان الإيميل غير موجود لأسباب أمنية، لكن سنرسل خطأ هنا للتوضيح
    if (!user) {
      return NextResponse.json(
        { success: false, message: "USER_NOT_FOUND" },
        { status: 404 }
      );
    }

    // إذا كان الحساب Google فقط
    if (!user.password) {
        return NextResponse.json(
            { success: false, message: "GOOGLE_ACCOUNT" },
            { status: 400 }
        );
    }

    // إنشاء كود 6 أرقام
    const code = crypto.randomInt(100000, 999999).toString();

    // حذف أي توكن قديم لنفس الإيميل لتجنب التكرار
    await prisma.verificationToken.deleteMany({
      where: { identifier: email },
    });

    // حفظ التوكن الجديد
    await prisma.verificationToken.create({
      data: {
        identifier: email,
        token: code,
        expires: new Date(Date.now() + 15 * 60 * 1000), // 15 دقيقة
      },
    });

    // إرسال الإيميل
    await mailer.sendMail({
      from: process.env.EMAIL_FROM,
      to: email,
      subject: "🔑 Réinitialisation du mot de passe",
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; text-align: center; border: 1px solid #e0e0e0; border-radius: 10px;">
          <h2 style="color: #14532d;">Réinitialisation du mot de passe</h2>
          <p>Utilisez le code ci-dessous pour changer votre mot de passe :</p>
          <h1 style="font-size: 32px; color: #14532d; letter-spacing: 5px; background: #f0fdf4; display: inline-block; padding: 10px 20px; border-radius: 8px;">${code}</h1>
          <p style="color: #666;">Ce code expire dans 15 minutes.</p>
        </div>
      `,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ success: false, message: "SERVER_ERROR" }, { status: 500 });
  }
}