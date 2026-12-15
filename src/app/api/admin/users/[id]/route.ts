export const runtime = "nodejs";

import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const id = params.id;
  const { role } = await req.json();

  try {
    const user = await prisma.user.update({
      where: { id },
      data: { role },
    });

    return NextResponse.json({ user });
  } catch (error) {
    console.error("Retrying update user...");

    // retry after 300ms
    await new Promise((r) => setTimeout(r, 300));

    const user = await prisma.user.update({
      where: { id },
      data: { role },
    });

    return NextResponse.json({ user });
  }
}
