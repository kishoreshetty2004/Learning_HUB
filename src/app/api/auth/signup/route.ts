import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  createSessionToken,
  generateUniqueStudentCode,
  hashPassword,
  setSessionCookie,
} from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawUsername = String(body.username ?? "")
      .trim()
      .toLowerCase()
      .replace(/\s+/g, " ");
    const displayName = String(body.displayName ?? "").trim();
    const password = String(body.password ?? "");
    const avatarEmoji = String(body.avatarEmoji ?? "🦁").trim() || "🦁";
    const gradeLevel = String(body.gradeLevel ?? "Class 1-3").trim() || "Class 1-3";

    if (!/^[a-z0-9_ ]{3,32}$/.test(rawUsername)) {
      return NextResponse.json(
        {
          error:
            "Username must be 3–32 characters using letters, numbers, spaces, or underscores.",
        },
        { status: 400 }
      );
    }

    if (displayName.length < 2 || displayName.length > 40) {
      return NextResponse.json(
        { error: "Student name must be between 2 and 40 characters." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters long." },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({
      where: { username: rawUsername },
      select: { id: true },
    });

    if (existing) {
      return NextResponse.json(
        { error: "That username is already taken. Try adding a lucky number!" },
        { status: 409 }
      );
    }

    const [passwordHash, studentCode] = await Promise.all([
      hashPassword(password),
      generateUniqueStudentCode(),
    ]);

    const user = await prisma.user.create({
      data: {
        studentCode,
        username: rawUsername,
        displayName,
        passwordHash,
        avatarEmoji,
        gradeLevel,
      },
      select: {
        id: true,
        studentCode: true,
        username: true,
        displayName: true,
        avatarEmoji: true,
        gradeLevel: true,
        createdAt: true,
      },
    });

    const token = await createSessionToken({
      userId: user.id,
      username: user.username,
      studentCode: user.studentCode,
    });
    await setSessionCookie(token);

    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json(
      { error: "Could not create student account. Please try again." },
      { status: 500 }
    );
  }
}
