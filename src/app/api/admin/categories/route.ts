import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// جلب الفئات
export async function GET() {
  const categories = await prisma.category.findMany({ orderBy: { createdAt: 'desc' } });
  return NextResponse.json(categories);
}

// إضافة فئة جديدة
export async function POST(req: Request) {
  try {
    const { name } = await req.json();
    const category = await prisma.category.create({ data: { name } });
    return NextResponse.json(category);
  } catch (e) {
    return NextResponse.json({ error: "Erreur creation" }, { status: 500 });
  }
}

// حذف فئة (نحتاج id) - يمكن وضعها في ملف منفصل [id]/route.ts أو هنا باستخدام SearchParams
export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });
  
  try {
    await prisma.category.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (e) {
    return NextResponse.json({ error: "Erreur suppression" }, { status: 500 });
  }
}