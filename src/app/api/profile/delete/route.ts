import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth"; // تأكد من أن authOptions مستورد من هذا المسار أو قم بتعديله حسب ملفك
import { Prisma } from "@prisma/client"; // ✅ هذا هو الاستيراد الصحيح
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function DELETE() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await prisma.user.delete({
      where: { email: session.user.email },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    // التحقق من نوع الخطأ باستخدام Prisma namespace الصحيح
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    console.error("Failed to delete profile", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}