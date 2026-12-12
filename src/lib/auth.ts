import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "./prisma";

export const SESSION_COOKIE_NAME = "learning_hub_session";

function getJwtSecret(): Uint8Array {
  const raw =
    process.env.AUTH_SECRET ||
    "learning_hub-dev-fallback-secret-set-AUTH_SECRET-in-prod";
  return new TextEncoder().encode(raw);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export interface SessionPayload {
  userId: string;
  username: string;
  studentCode: string;
}

export async function createSessionToken(
  payload: SessionPayload
): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("14d")
    .sign(getJwtSecret());
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (
      typeof payload.userId === "string" &&
      typeof payload.username === "string" &&
      typeof payload.studentCode === "string"
    ) {
      return {
        userId: payload.userId,
        username: payload.username,
        studentCode: payload.studentCode,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function setSessionCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export interface SafeStudent {
  id: string;
  studentCode: string;
  username: string;
  displayName: string;
  avatarEmoji: string;
  gradeLevel: string;
  createdAt: Date;
}

export async function getCurrentUser(): Promise<SafeStudent | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;

    const payload = await verifySessionToken(token);
    if (!payload) return null;

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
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
    return user;
  } catch {
    return null;
  }
}

export async function generateUniqueStudentCode(): Promise<string> {
  for (let attempt = 0; attempt < 10; attempt++) {
    const num = Math.floor(1000 + Math.random() * 9000);
    const code = `STU-${num}`;
    const existing = await prisma.user.findUnique({
      where: { studentCode: code },
      select: { id: true },
    });
    if (!existing) return code;
  }
  return `STU-${Date.now().toString().slice(-5)}`;
}
