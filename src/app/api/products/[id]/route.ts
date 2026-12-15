import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const product = await prisma.product.findUnique({
      where: { id: params.id },
      include: {
        // 🔥 التعديل هنا: جلب بيانات الفئة لتظهر في صفحة المنتج
        category: {
          select: { name: true, id: true } 
        },
        reviews: {
          orderBy: { createdAt: "desc" },
          include: {
            user: {
              select: { name: true, image: true },
            },
          },
        },
      },
    });

    if (!product) {
      return NextResponse.json({ error: "Produit non trouvé" }, { status: 404 });
    }

    return NextResponse.json({
      product,
      reviews: product.reviews,
    });
  } catch (error) {
    console.error("Error fetching product:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}