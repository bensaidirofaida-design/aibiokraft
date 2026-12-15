import { UserService } from "@/services/user.service";
import { requireAdmin } from "@/lib/admin";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    await requireAdmin();
    
    const stats = await UserService.getStats();
    
    return NextResponse.json({
      success: true,
      data: stats
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: "Erreur serveur",
        message: error.message || "Erreur lors du chargement des statistiques"
      },
      { status: 500 }
    );
  }
}