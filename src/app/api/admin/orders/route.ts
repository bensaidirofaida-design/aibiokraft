import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(request: NextRequest) {
  try {
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { name: true, email: true } },
        items: {
          include: {
            product: { select: { name: true, images: true } },
            // جلب تفاصيل التصميم
            design: { 
              select: { 
                name: true, 
                image: true, 
                priceSmall: true, 
                priceMedium: true, 
                priceLarge: true 
              } 
            }
          }
        }
      }
    });

    const formattedOrders = orders.map(order => ({
      id: order.id,
      userId: order.userId,
      userName: order.user?.name || order.name || 'Client',
      userEmail: order.user?.email || 'Non connecté',
      
      name: order.name,
      wilaya: order.wilaya,
      baladia: order.baladia || '',
      address: order.address || '',
      deliveryType: order.deliveryType || 'HOME',
      delivery: order.delivery,
      phone: order.phone || '',
      phone2: order.phone2 || '',
      notes: order.notes || '',
      
      paymentMethod: order.paymentMethod || 'COD',
      status: order.status,
      total: order.total || 0,
      
      createdAt: order.createdAt.toISOString(),
      updatedAt: order.updatedAt?.toISOString() || order.createdAt.toISOString(),
      
      items: order.items.map(item => ({
        id: item.id,
        productId: item.productId,
        // حماية ضد المنتجات المحذوفة
        productName: item.product ? item.product.name : "Produit supprimé",
        productImage: item.product ? item.product.images : null,
        quantity: item.quantity,
        price: item.price || 0,
        
        // تفاصيل التصميم
        design: item.design ? {
            image: item.design.image,
            name: item.design.name || "Personnalisé",
            priceSmall: item.design.priceSmall,
            priceMedium: item.design.priceMedium,
            priceLarge: item.design.priceLarge
        } : null
      })),
    }));

    return NextResponse.json(formattedOrders);

  } catch (error) {
    console.error('Error fetching orders:', error);
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}