import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { Role, SubmissionStatus } from "@prisma/client";

// Guard helper to check if admin
async function checkAdminAuth() {
  const session = await getServerSession(authOptions);
  return session && (session.user as any)?.role === Role.ADMIN;
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    if (!(await checkAdminAuth())) {
      return NextResponse.json({ message: "Unauthorized: Admin access required" }, { status: 401 });
    }

    const { id } = params;
    const body = await req.json();
    const { status } = body;

    if (!status || !Object.values(SubmissionStatus).includes(status)) {
      return NextResponse.json({ message: "Invalid status state provided" }, { status: 400 });
    }

    const updatedSubmission = await db.submission.update({
      where: { id },
      data: { status: status as SubmissionStatus },
    });

    return NextResponse.json({
      message: "Submission updated successfully",
      submission: updatedSubmission,
    });
  } catch (error) {
    console.error("Error updating submission:", error);
    return NextResponse.json({ message: "Internal server error during update" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    if (!(await checkAdminAuth())) {
      return NextResponse.json({ message: "Unauthorized: Admin access required" }, { status: 401 });
    }

    const { id } = params;

    await db.submission.delete({
      where: { id },
    });

    return NextResponse.json({
      message: "Submission deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting submission:", error);
    return NextResponse.json({ message: "Internal server error during deletion" }, { status: 500 });
  }
}
