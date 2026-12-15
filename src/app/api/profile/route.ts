import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth"; // تأكد من مسار authOptions الصحيح
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: {
      // جلب الديزاينات الخاصة بالمستخدم
      designs: {
        orderBy: { createdAt: 'desc' }
      },
      // جلب الطلبيات مع التفاصيل
      orders: {
        orderBy: { createdAt: 'desc' },
        include: {
          items: {
            include: {
              product: { select: { name: true, images: true } },
              design: { select: { name: true, image: true } }
            }
          }
        }
      },
    },
  });

  return NextResponse.json(user);
}