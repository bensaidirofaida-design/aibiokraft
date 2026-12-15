import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    // Vérifier les privilèges administrateur
    await requireAdmin();

    // Récupérer les paramètres de requête
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1') || 1;
    const limit = parseInt(searchParams.get('limit') || '20') || 20;
    const search = searchParams.get('search') || '';
    const role = searchParams.get('role') || '';
    const disabled = searchParams.get('disabled');
    
    const skip = (page - 1) * limit;

    // Construire les filtres
    const where: any = {};
    
    // Filtre de recherche
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } }
      ];
    }
    
    // Filtre par rôle
    if (role) {
      where.role = role;
    }
    
    // Filtre par statut
    if (disabled !== null) {
      where.disabled = disabled === 'true';
    }

    // Récupérer les utilisateurs avec pagination
    const users = await prisma.user.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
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
        _count: {
          select: {
            designs: true,
            orders: true,
            accounts: true,
            sessions: true
          }
        }
      },
    });

    const total = await prisma.user.count({ where });

    // Formater la réponse
    const formattedUsers = users.map(user => ({
      ...user,
      createdAt: user.createdAt.toISOString(),
      updatedAt: (user.updatedAt as Date | null)?.toISOString() ?? null,
      emailVerified: (user.emailVerified as Date | null)?.toISOString() ?? null,
      stats: {
        designs: user._count.designs,
        orders: user._count.orders,
        accounts: user._count.accounts,
        sessions: user._count.sessions
      },
      // Retirer _count de la réponse
      _count: undefined
    }));

    // Retourner la réponse avec pagination
    return NextResponse.json({
      success: true,
      data: {
        users: formattedUsers,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
          hasNextPage: page * limit < total,
          hasPrevPage: page > 1
        }
      }
    });
    
  } catch (error: any) {
    console.error("Erreur GET /api/admin/users:", error);
    
    // Gérer les erreurs spécifiques
    if (error.message.includes("Non autorisé") || error.message.includes("Accès refusé")) {
      return NextResponse.json(
        { 
          success: false, 
          error: "Accès non autorisé",
          message: "Vous n'avez pas les privilèges nécessaires pour accéder à cette ressource"
        },
        { status: 403 }
      );
    }
    
    // Erreur générale
    return NextResponse.json(
      { 
        success: false, 
        error: "Erreur serveur",
        message: error.message || "Une erreur est survenue lors du chargement des utilisateurs"
      },
      { status: 500 }
    );
  }
}

// Créer un nouvel utilisateur
export async function POST(request: Request) {
  try {
    await requireAdmin();
    
    const body = await request.json();
    
    // Validation des données
    if (!body.email) {
      return NextResponse.json(
        { success: false, error: "L'email est requis" },
        { status: 400 }
      );
    }
    
    // Vérifier si l'email existe déjà
    const existingUser = await prisma.user.findUnique({
      where: { email: body.email }
    });
    
    if (existingUser) {
      return NextResponse.json(
        { success: false, error: "Cet email est déjà utilisé" },
        { status: 400 }
      );
    }
    
    // Créer l'utilisateur
    const user = await prisma.user.create({
      data: {
        name: body.name || '',
        email: body.email,
        role: body.role === 'ADMIN' ? 'ADMIN' : 'USER',
        disabled: body.disabled || false,
        // Note: Pour le mot de passe, vous aurez besoin d'un système de hachage
        // password: await hashPassword(body.password)
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        disabled: true,
        createdAt: true
      }
    });
    
    return NextResponse.json({
      success: true,
      message: "Utilisateur créé avec succès",
      data: user
    }, { status: 201 });
    
  } catch (error: any) {
    console.error("Erreur POST /api/admin/users:", error);
    
    return NextResponse.json(
      { 
        success: false, 
        error: "Erreur de création",
        message: error.message || "Impossible de créer l'utilisateur"
      },
      { status: 500 }
    );
  }
}