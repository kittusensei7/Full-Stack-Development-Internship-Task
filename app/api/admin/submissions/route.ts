import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { Role } from "@prisma/client";

export async function GET(req: NextRequest) {
  try {
    // 1. Session verification
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any)?.role !== Role.ADMIN) {
      return NextResponse.json({ message: "Unauthorized: Admin access required" }, { status: 401 });
    }

    // 2. Fetch all submissions sorted by latest creation
    const submissions = await db.submission.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({ submissions });
  } catch (error) {
    console.error("Error fetching submissions:", error);
    return NextResponse.json({ message: "Internal server error during fetch" }, { status: 500 });
  }
}
