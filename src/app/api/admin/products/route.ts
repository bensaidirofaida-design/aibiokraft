import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const products = await prisma.product.findMany({
      orderBy: { createdAt: 'desc' },
      // 🔥 هذا هو السطر الناقص: جلب بيانات الفئة مع المنتج
      include: {
        category: true // أو يمكن تحديد الحقول: { select: { name: true, id: true } }
      }
    });
    return NextResponse.json(products);
  } catch (error) {
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    
    if (!data.name || !data.price) {
      return NextResponse.json({ error: 'Nom et prix requis' }, { status: 400 });
    }

    let imagesString = '[]';
    if (data.images) {
      if (typeof data.images === 'string') imagesString = data.images;
      else imagesString = JSON.stringify(data.images);
    }

    const newProduct = await prisma.product.create({
      data: {
        name: data.name,
        description: data.description || null,
        oldPrice: data.oldPrice ? parseFloat(data.oldPrice) : null,
        price: parseFloat(data.price),
        onSale: Boolean(data.onSale),
        featured: Boolean(data.featured),
        available: data.available !== false,
        designEnabled: data.designEnabled !== false,
        images: imagesString,
        // إضافة الفئة عند الإنشاء إذا كانت موجودة
        categoryId: data.categoryId || null, 
      },
    });

    return NextResponse.json(newProduct, { status: 201 });
  } catch (error) {
    console.error('Create Error:', error);
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}
