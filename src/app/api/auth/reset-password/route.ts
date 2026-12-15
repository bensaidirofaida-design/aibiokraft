import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
    const { email, code, newPassword } = await req.json();

    // البحث عن التوكن
    const tokenRecord = await prisma.verificationToken.findFirst({
      where: {
        identifier: email,
        token: code,
      },
    });

    if (!tokenRecord) {
      return NextResponse.json({ success: false, message: "INVALID_CODE" }, { status: 400 });
    }

    if (new Date() > tokenRecord.expires) {
      return NextResponse.json({ success: false, message: "EXPIRED_CODE" }, { status: 400 });
    }

    // تشفير كلمة المرور الجديدة
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // تحديث المستخدم
    await prisma.user.update({
      where: { email },
      data: { password: hashedPassword },
    });

    // حذف التوكن
    await prisma.verificationToken.delete({
      where: { id: tokenRecord.id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ success: false, message: "SERVER_ERROR" }, { status: 500 });
  }
}