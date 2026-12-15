import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  try {
    await requireAdmin();

    const [revenueData, ordersCount, usersCount, orderCustomers] = await prisma.$transaction([
      prisma.order.aggregate({
        _sum: { total: true },
        where: { status: { not: "CANCELLED" } },
      }),
      prisma.order.count(),
      prisma.user.count({
        where: { role: "USER" },
      }),
      prisma.order.findMany({
        select: { userId: true, phone: true },
      }),
    ]);

    const customerKeys = new Set<string>();
    for (const order of orderCustomers) {
      if (order.userId) {
        customerKeys.add(`user:${order.userId}`);
        continue;
      }
      if (order.phone) {
        customerKeys.add(`guest:${order.phone}`);
      }
    }

    const customersCount = Math.max(usersCount, customerKeys.size);

    return NextResponse.json(
      {
        revenue: revenueData._sum.total || 0,
        orders: ordersCount,
        customers: customersCount,
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
        },
      }
    );
  } catch (error) {
    console.error("Stats Error:", error);
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}
