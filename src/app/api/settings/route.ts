import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    let settings = await prisma.settings.findFirst();
    
    // إذا لم توجد إعدادات، نرجع أصفار
    if (!settings) {
      return NextResponse.json({ 
        defaultPriceSmall: 0, 
        defaultPriceMedium: 0, 
        defaultPriceLarge: 0 
      });
    }

    return NextResponse.json(settings);
  } catch (error) {
    return NextResponse.json({ error: "Error" }, { status: 500 });
  }
}