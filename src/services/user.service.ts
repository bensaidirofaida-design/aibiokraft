import { prisma } from "@/lib/prisma";

export class UserService {
  /**
   * Récupère les statistiques globales des utilisateurs
   */
  static async getStats() {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.setDate(now.getDate() - 30));

    const [total, active, admins, newUsers] = await Promise.all([
      // Total des utilisateurs
      prisma.user.count(),
      
      // Utilisateurs actifs (non désactivés)
      prisma.user.count({ 
        where: { disabled: false } 
      }),
      
      // Administrateurs
      prisma.user.count({ 
        where: { role: "ADMIN" } 
      }),
      
      // Nouveaux utilisateurs (30 derniers jours)
      prisma.user.count({
        where: {
          createdAt: {
            gte: thirtyDaysAgo
          }
        }
      })
    ]);

    return {
      total,
      active,
      admins,
      newUsers
    };
  }
}