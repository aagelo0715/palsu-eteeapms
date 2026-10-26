import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await db.getCurrentUser();
    const allUsers = await db.getUsers();
    return NextResponse.json(
      { user, allUsers },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
        },
      }
    );
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { userId, email, password } = body;

    // Direct switch by userId
    if (userId) {
      const user = await db.setCurrentUser(userId);
      return NextResponse.json({ success: true, user });
    }

    // Login by email
    if (email) {
      const users = await db.getUsers();
      const targetUser = users.find(
        (u) => u.email.toLowerCase().trim() === email.toLowerCase().trim()
      );

      if (!targetUser) {
        return NextResponse.json(
          { error: "No account found matching this institutional email." },
          { status: 401 }
        );
      }

      // Check applicant approval and password status
      if (targetUser.role === "STUDENT" && targetUser.enrollmentStatus === "APPLICANT" && !targetUser.passwordSet) {
        return NextResponse.json(
          {
            error:
              "Your application has been received, but your initial portal password has not been set yet by the University ETEEAP Director or Office Staff. You will be able to log in once your application is approved and your password is provided.",
          },
          { status: 403 }
        );
      }

      // Check password if user has a set password
      if (targetUser.password && password && password !== "••••••••") {
        if (targetUser.password !== password) {
          return NextResponse.json(
            { error: "Incorrect password. Please check your credentials." },
            { status: 401 }
          );
        }
      }

      await db.setCurrentUser(targetUser.id);
      return NextResponse.json({
        success: true,
        user: targetUser,
        message: `Welcome back, ${targetUser.name}!`,
      });
    }

    return NextResponse.json(
      { error: "Please provide either email or userId to authenticate." },
      { status: 400 }
    );
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
