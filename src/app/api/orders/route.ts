import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { mailer } from "@/lib/email"; // ✅ 1. استيراد الميلر

// GET: هذا الكود يبقى كما هو (أنت وضعته هنا، رغم أنه عادة يكون في admin/orders)
export async function GET(req: Request) {
  try {
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { name: true, email: true } },
        items: {
          include: {
            product: { select: { name: true, images: true } },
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
        productName: item.product ? item.product.name : "Produit supprimé",
        productImage: item.product ? item.product.images : null,
        quantity: item.quantity,
        price: item.price || 0,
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

// POST: إنشاء طلب جديد + إرسال إيميل للأدمن
export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const body = await req.json();
    const { items, details, total } = body;

    // @ts-ignore
    const userId = session?.user?.id || null;

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Invalid order items" }, { status: 400 });
    }

    const productIds = Array.from(new Set(items.map((i: any) => i.productId)));
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
      select: { id: true, designEnabled: true }
    });
    const productMap = new Map(products.map(p => [p.id, p]));
    const missing = productIds.filter((id: string) => !productMap.has(id));
    if (missing.length > 0) {
      return NextResponse.json({ error: "Product not found" }, { status: 400 });
    }
    const blocked = items.find((i: any) => i.design && productMap.get(i.productId)?.designEnabled === false);
    if (blocked) {
      return NextResponse.json({ error: "Design not allowed for this product" }, { status: 400 });
    }

    // 1. حفظ الطلب في قاعدة البيانات
    const newOrder = await prisma.$transaction(async (tx) => {
      
      const order = await tx.order.create({
        data: {
          userId: userId,
          name: details.name,
          phone: details.phone1,
          phone2: details.phone2,
          wilaya: details.wilaya,
          baladia: details.baladia,
          address: details.address,
          deliveryType: details.deliveryType,
          notes: details.notes,
          total: parseFloat(total),
          status: "PENDING",
          paymentMethod: "COD"
        },
      });

      for (const item of items) {
        let designId = null;

        if (item.design) {
          if (item.design.id && !item.design.id.startsWith("temp-")) {
            designId = item.design.id;
          } else {
            const newDesign = await tx.design.create({
              data: {
                name: item.design.name || "Design Personnalisé",
                image: item.design.image,
                approved: true, // نعتبره مقبولاً لأنه طلب شراء
                userId: userId,
                priceSmall: 0, 
                priceMedium: 0,
                priceLarge: 0
              },
            });
            designId = newDesign.id;
          }
        }

        await tx.orderItem.create({
          data: {
            orderId: order.id,
            productId: item.productId,
            quantity: item.quantity,
            price: item.price,
            designId: designId,
          },
        });
      }

      return order;
    });

    // ✅ 2. إرسال إيميل للأدمن (بعد نجاح حفظ الطلب)
    if (process.env.ADMIN_EMAIL) {
      try {
        // تجهيز قائمة المنتجات للإيميل
        const itemsHtml = items.map((i: any) => `
          <li>
            Produit ID: ${i.productId} (Qté: ${i.quantity}) 
            ${i.design ? '- Avec Design' : ''}
          </li>
        `).join('');

        const adminLink = `${process.env.NEXTAUTH_URL}/fr/admin/orders`;

        await mailer.sendMail({
          from: `"A&I BIO PACKAGING Notification" <${process.env.EMAIL_FROM}>`,
          to: process.env.ADMIN_EMAIL, // الإيميل الذي ستستقبل عليه
          subject: `📦 Nouvelle Commande #${newOrder.id.slice(0, 8).toUpperCase()}`,
          html: `
            <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
              <h2 style="color: #14532d;">Nouvelle Commande Reçue !</h2>
              <p>Un client vient de passer une commande sur le site.</p>
              
              <div style="background-color: #f9fafb; padding: 15px; border-radius: 8px; margin: 20px 0;">
                <p><strong>Client:</strong> ${details.name}</p>
                <p><strong>Téléphone:</strong> ${details.phone1}</p>
                <p><strong>Wilaya:</strong> ${details.wilaya}</p>
                <p><strong>Total:</strong> <span style="color: #14532d; font-weight: bold; font-size: 18px;">${total} DA</span></p>
              </div>

              <h3>Détails des articles :</h3>
              <ul>${itemsHtml}</ul>

              <div style="text-align: center; margin-top: 30px;">
                <a href="${adminLink}" style="background-color: #14532d; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">
                  Gérer la commande
                </a>
              </div>
            </div>
          `,
        });
        console.log("Email notification sent to admin.");
      } catch (emailError) {
        // لا نوقف الطلب إذا فشل الإيميل، فقط نسجل الخطأ
        console.error("Failed to send admin email:", emailError);
      }
    }

    return NextResponse.json({ success: true, orderId: newOrder.id });

  } catch (error) {
    console.error("Error creating order:", error);
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}
