import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

// GET: جلب التصاميم
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    // @ts-ignore
    const userId = session?.user?.id;

    let whereCondition: any = { approved: true };

    if (userId) {
      whereCondition = {
        OR: [
          { approved: true },      
          { userId: userId }       
        ]
      };
    }

    const designs = await prisma.design.findMany({
      where: whereCondition,
      orderBy: { createdAt: "desc" }
    });

    return NextResponse.json(designs);
  } catch (error) {
    console.error("Error fetching designs:", error);
    return NextResponse.json({ error: "Fail" }, { status: 500 });
  }
}

// POST: حفظ تصميم جديد (مع تطبيق الأسعار الافتراضية من Settings)
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    // @ts-ignore
    if (!session || !session.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 1. جلب الأسعار الافتراضية من جدول الإعدادات
    const settings = await prisma.settings.findFirst();
    // إذا لم توجد إعدادات، نستخدم أصفار كقيم احتياطية
    const defaults = settings || { defaultPriceSmall: 0, defaultPriceMedium: 0, defaultPriceLarge: 0 };

    const body = await req.json();
    const { name, image } = body;

    if (!name || !image) {
      return NextResponse.json({ error: "Missing data" }, { status: 400 });
    }

    const newDesign = await prisma.design.create({
      data: {
        name,
        image,
        // @ts-ignore
        userId: session.user.id,
        approved: false, // التصميم الجديد يكون غير موافق عليه افتراضياً
        
        // 🔥 تطبيق الأسعار الافتراضية هنا بدلاً من 0
        priceSmall: defaults.defaultPriceSmall,
        priceMedium: defaults.defaultPriceMedium,
        priceLarge: defaults.defaultPriceLarge,
      },
    });

    return NextResponse.json(newDesign);
  } catch (error) {
    console.error("Error creating design:", error);
    return NextResponse.json({ error: "Failed to create design" }, { status: 500 });
  }
}