import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import bcrypt from "bcryptjs";
import { RegisterSchema } from "@/lib/validators";
import { Role } from "@prisma/client";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // 1. Zod Backend validation
    const result = RegisterSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { message: "Invalid form fields. Please double check inputs.", errors: result.error.issues },
        { status: 400 }
      );
    }

    const { name, email, password } = result.data;

    // 2. Email duplication check
    const userExists = await db.user.findUnique({
      where: { email },
    });

    if (userExists) {
      return NextResponse.json(
        { message: "A user with this email address already exists" },
        { status: 409 }
      );
    }

    // 3. Password hashing
    const hashedPassword = await bcrypt.hash(password, 10);

    // 4. First user auto-admin trigger (highly convenient for testing)
    const userCount = await db.user.count();
    const assignedRole = userCount === 0 ? Role.ADMIN : Role.USER;

    // 5. Database registration
    const newUser = await db.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: assignedRole,
      },
    });

    return NextResponse.json(
      {
        message: "User registered successfully",
        user: {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Error in registration API:", error);
    return NextResponse.json({ message: "Internal server error during registration" }, { status: 500 });
  }
}
