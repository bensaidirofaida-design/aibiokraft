import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const product = await prisma.product.findUnique({
      where: { id: params.id },
      // لا تضع select هنا لتجلب كل الحقول بما فيها categoryId
      // أو إذا كان لديك include، تأكد من عدم استثناء الحقول
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json(product);
  } catch (error) {
    return NextResponse.json({ error: "Error fetching product" }, { status: 500 });
  }
}

// دالة التعديل (PATCH) يجب أن تسمح بتعديل categoryId أيضاً
export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json();
    const { name, description, price, oldPrice, images, onSale, featured, available, categoryId, designEnabled } = body;

    const updatedProduct = await prisma.product.update({
      where: { id: params.id },
      data: {
        name,
        description,
        price,
        oldPrice,
        images,
        onSale,
        featured,
        available,
        designEnabled,
        categoryId: categoryId || null, // 🔥 تحديث الفئة
      },
    });

    return NextResponse.json(updatedProduct);
  } catch (error) {
    console.error("Update Error:", error);
    return NextResponse.json({ error: "Error updating product" }, { status: 500 });
  }
}

// DELETE (كما هي)
export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.product.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Error deleting product" }, { status: 500 });
  }
}

