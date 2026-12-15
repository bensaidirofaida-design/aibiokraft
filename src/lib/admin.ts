import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth"; // المسار الصحيح الجديد
import { prisma } from "@/lib/prisma";

// Vérifier si l'utilisateur est administrateur
export async function requireAdmin() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      throw new Error("Non autorisé - Session utilisateur requise");
    }

    // Vérification dans la base de données pour plus de sécurité
    const user = await prisma.user.findUnique({
      where: { 
        id: session.user.id,
        disabled: false  // Vérifier que le compte n'est pas désactivé
      },
      select: { 
        id: true, 
        role: true, 
        email: true,
        disabled: true
      }
    });

    if (!user) {
      throw new Error("Compte non trouvé ou désactivé");
    }

    if (user.role !== "ADMIN") {
      throw new Error("Accès refusé - Privilèges administrateur requis");
    }

    return {
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        disabled: user.disabled
      },
      session
    };
    
  } catch (error: any) {
    console.error("Erreur de vérification admin:", error.message);
    throw error;
  }
}

// Obtenir l'utilisateur actuel avec données complètes
export async function getCurrentUser() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return null;
    }
    
    const user = await prisma.user.findUnique({
      where: { 
        id: session.user.id,
        disabled: false
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        disabled: true,
        createdAt: true,
        updatedAt: true,
        image: true,
        emailVerified: true,
      }
    });
    
    return user;
  } catch (error) {
    console.error("Erreur lors de la récupération de l'utilisateur actuel:", error);
    return null;
  }
}

// Vérifier si l'utilisateur est admin (sans lever d'erreur)
export async function isAdmin() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return false;
    }
    
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true, disabled: true }
    });
    
    return !!(user && user.role === "ADMIN" && !user.disabled);
  } catch (error) {
    console.error("Erreur de vérification isAdmin:", error);
    return false;
  }
}

// Vérifier l'authentification (sans vérification du rôle)
export async function requireAuth() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    throw new Error("Authentification requise");
  }

  // Vérifier si le compte est désactivé
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { disabled: true }
  });

  if (user?.disabled) {
    throw new Error("Votre compte a été désactivé");
  }

  return session;
}

// Obtenir le rôle de l'utilisateur actuel
export async function getUserRole() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return null;
    }
    
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true }
    });
    
    return user?.role || null;
  } catch (error) {
    console.error("Erreur lors de la récupération du rôle:", error);
    return null;
  }
}

// Vérifier les permissions
export type Permission = 'READ' | 'WRITE' | 'DELETE' | 'MANAGE_USERS';

export async function hasPermission(permission: Permission) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return false;
    }
    
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true, disabled: true }
    });
    
    if (!user || user.disabled) {
      return false;
    }
    
    // Admins ont tous les droits
    if (user.role === "ADMIN") {
      return true;
    }
    
    // Définir les permissions par rôle
    const rolePermissions: Record<string, Permission[]> = {
      ADMIN: ['READ', 'WRITE', 'DELETE', 'MANAGE_USERS'],
      USER: ['READ', 'WRITE'],
    };
    
    return rolePermissions[user.role]?.includes(permission) || false;
    
  } catch (error) {
    console.error("Erreur de vérification des permissions:", error);
    return false;
  }
}

// Middleware pour les pages
export async function withAdminAuth() {
  try {
    await requireAdmin();
    return { props: {} };
  } catch (error: any) {
    return {
      redirect: {
        destination: '/login',
        permanent: false,
      },
    };
  }
}

// Fonction pour vérifier l'accès à une ressource
export async function canAccessResource(resourceUserId: string) {
  try {
    const currentUser = await getCurrentUser();
    
    if (!currentUser) {
      return false;
    }
    
    // Admins peuvent tout accéder
    if (currentUser.role === "ADMIN") {
      return true;
    }
    
    // Utilisateurs ne peuvent accéder qu'à leurs ressources
    return currentUser.id === resourceUserId;
  } catch (error) {
    console.error("Erreur de vérification d'accès:", error);
    return false;
  }
}

// Obtenir les statistiques de l'utilisateur actuel
export async function getCurrentUserStats() {
  try {
    const user = await getCurrentUser();
    
    if (!user) {
      return null;
    }
    
    const [designsCount, ordersCount] = await Promise.all([
      prisma.design.count({ where: { userId: user.id } }),
      prisma.order.count({ where: { userId: user.id } })
    ]);
    
    return {
      ...user,
      stats: {
        designsCount,
        ordersCount
      }
    };
  } catch (error) {
    console.error("Erreur lors de la récupération des statistiques:", error);
    return null;
  }
}