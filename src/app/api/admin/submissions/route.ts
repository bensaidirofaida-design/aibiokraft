import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET() {
  try {
    const allDesigns = await prisma.design.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { name: true, email: true } }
      }
    });
    return NextResponse.json(allDesigns);
  } catch (error) {
    return NextResponse.json({ error: "Fail" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    // نستقبل الأسعار الثلاثة
    const { id, approved, name, priceSmall, priceMedium, priceLarge } = body;

    const updateData: any = {};
    
    if (approved !== undefined) updateData.approved = approved;
    if (name !== undefined) updateData.name = name;
    
    // تحديث الأسعار إذا تم إرسالها
    if (priceSmall !== undefined) updateData.priceSmall = parseFloat(priceSmall);
    if (priceMedium !== undefined) updateData.priceMedium = parseFloat(priceMedium);
    if (priceLarge !== undefined) updateData.priceLarge = parseFloat(priceLarge);

    const updatedDesign = await prisma.design.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json(updatedDesign);
  } catch (error) {
    console.error("Error updating:", error);
    return NextResponse.json({ error: "Fail" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });
  await prisma.design.delete({ where: { id } });
  return NextResponse.json({ success: true });
}