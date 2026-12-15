import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

// --- GET (جلب التصاميم) ---
export async function GET() {
  try {
    const designs = await prisma.design.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { name: true, email: true, role: true } }
      }
    });
    return NextResponse.json(designs);
  } catch (error) {
    return NextResponse.json({ error: "Echec" }, { status: 500 });
  }
}

// --- POST (إضافة ديزاين جديد) ---
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    // @ts-ignore
    if (session?.user?.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const body = await req.json();
    const design = await prisma.design.create({
      data: {
  name: body.name,
  image: body.image,
  // Update these lines to match your Schema:
  priceSmall: parseFloat(body.priceSmall) || parseFloat(body.price) || 0,
  priceMedium: parseFloat(body.priceMedium) || parseFloat(body.price) || 0,
  priceLarge: parseFloat(body.priceLarge) || parseFloat(body.price) || 0,
  approved: true,
  // @ts-ignore
  userId: session.user.id
}
    });
    return NextResponse.json(design);
  } catch (error) {
    return NextResponse.json({ error: "Erreur" }, { status: 500 });
  }
}

// --- PATCH (تعديل ديزاين: موافقة، اسم، سعر) ---
export async function PATCH(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    // @ts-ignore
    if (session?.user?.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const body = await req.json();
    const { id, approved, name, price } = body;

    // تجهيز البيانات المراد تحديثها ديناميكياً
    const updateData: any = {};
    if (typeof approved === 'boolean') updateData.approved = approved;
    if (name !== undefined) updateData.name = name;
    if (price !== undefined) updateData.price = parseFloat(price);

    const updated = await prisma.design.update({
      where: { id },
      data: updateData
    });

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: "Echec update" }, { status: 500 });
  }
}

// --- DELETE (حذف) ---
export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    // @ts-ignore
    if (session?.user?.role !== "ADMIN") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

    await prisma.design.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Echec delete" }, { status: 500 });
  }
}