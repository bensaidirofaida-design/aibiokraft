// src\app\api\auth\verify\route.ts
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { email, code } = await req.json();

    // البحث عن التوكن
    const tokenRecord = await prisma.verificationToken.findFirst({
      where: {
        identifier: email,
        token: code,
      },
    });

    if (!tokenRecord) {
      return NextResponse.json({ success: false, message: "Code invalide" }, { status: 400 });
    }

    // التحقق من انتهاء الصلاحية
    if (new Date() > tokenRecord.expires) {
      return NextResponse.json({ success: false, message: "Code expiré" }, { status: 400 });
    }

    // 🔥 التعديل هنا: تفعيل الحساب بوضع تاريخ في emailVerified
    await prisma.user.update({
      where: { email },
      data: { 
        emailVerified: new Date() 
      },
    });

    // حذف التوكن بعد الاستخدام
    await prisma.verificationToken.delete({
      where: { id: tokenRecord.id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ success: false, message: "Erreur serveur" }, { status: 500 });
  }
}