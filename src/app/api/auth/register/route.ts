// src\app\api\auth\register\route.ts
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { mailer } from "@/lib/email";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const { name, email, password } = await req.json();

    if (!email || !password || !name) {
      return NextResponse.json(
        { success: false, message: "Données manquantes" },
        { status: 400 }
      );
    }

    const exists = await prisma.user.findUnique({
      where: { email },
    });

    if (exists) {
      return NextResponse.json(
        { success: false, message: "Cet email est déjà utilisé." },
        { status: 400 }
      );
    }

    const hashed = await bcrypt.hash(password, 10);

    // إنشاء المستخدم (emailVerified سيكون null تلقائياً)
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashed,
        // حذفنا isVerified: false لأنها غير موجودة في الـ Schema
      },
    });

    const code = crypto.randomInt(100000, 999999).toString();

    await prisma.verificationToken.create({
      data: {
        identifier: email,
        token: code,
        expires: new Date(Date.now() + 15 * 60 * 1000),
      },
    });

    await mailer.sendMail({
      from: process.env.EMAIL_FROM,
      to: email,
      subject: "🔐 Code de vérification",
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; text-align: center; border: 1px solid #e0e0e0; border-radius: 10px;">
          <h2 style="color: #14532d;">Bienvenue chez KraftDZ !</h2>
          <p>Voici votre code de vérification :</p>
          <h1 style="font-size: 32px; color: #14532d; letter-spacing: 5px; background: #f0fdf4; display: inline-block; padding: 10px 20px; border-radius: 8px;">${code}</h1>
          <p style="color: #666;">Ce code expire dans 15 minutes.</p>
        </div>
      `,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ success: false, message: "Erreur serveur" }, { status: 500 });
  }
}