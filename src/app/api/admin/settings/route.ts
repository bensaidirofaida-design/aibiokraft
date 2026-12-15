import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  // نحاول جلب الإعدادات، لو لم نجدها ننشئ واحدة افتراضية
  let settings = await prisma.settings.findFirst();
  if (!settings) {
    settings = await prisma.settings.create({
      data: { defaultPriceSmall: 0, defaultPriceMedium: 0, defaultPriceLarge: 0 }
    });
  }
  return NextResponse.json(settings);
}

export async function POST(req: Request) {
  const body = await req.json();
  const { defaultPriceSmall, defaultPriceMedium, defaultPriceLarge } = body;

  // تحديث السطر الأول والوحيد
  const firstSettings = await prisma.settings.findFirst();
  
  const updated = await prisma.settings.update({
    where: { id: firstSettings?.id },
    data: {
      defaultPriceSmall: parseFloat(defaultPriceSmall),
      defaultPriceMedium: parseFloat(defaultPriceMedium),
      defaultPriceLarge: parseFloat(defaultPriceLarge),
    }
  });

  return NextResponse.json(updated);
}