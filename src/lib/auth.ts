import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { connectToDatabase } from "@/lib/mongodb";
import { UserModel } from "@/models/User";

export const AUTH_COOKIE_NAME = "ics_session";
export const ADMIN_AUTH_COOKIE_NAME = "ics_admin_session";
const BCRYPT_ROUNDS = 12;

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  role: "user" | "admin";
  tokenVersion?: number;
}

function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("JWT_SECRET must be configured in production.");
    }
    return new TextEncoder().encode("dev-only-insecure-fallback-secret-change-me");
  }
  return new TextEncoder().encode(secret);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function signSessionToken(
  payload: SessionPayload
): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtSecret());
}

export async function verifySessionToken(
  token: string
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (
      typeof payload.userId === "string" &&
      typeof payload.email === "string" &&
      typeof payload.name === "string" &&
      (payload.role === "user" || payload.role === "admin")
    ) {
      return {
        userId: payload.userId,
        email: payload.email,
        name: payload.name,
        role: payload.role,
        tokenVersion:
          typeof payload.tokenVersion === "number" ? payload.tokenVersion : 0,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function setAuthCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearAuthCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(AUTH_COOKIE_NAME);
}

export async function setAdminAuthCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearAdminAuthCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_AUTH_COOKIE_NAME);
}

export async function getSessionUser(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function getVerifiedSessionUser(): Promise<SessionPayload | null> {
  const user = await getSessionUser();
  if (!user) return null;
  const conn = await connectToDatabase();
  if (!conn) return null;
  const dbUser = await UserModel.findById(user.userId)
    .select("role tokenVersion")
    .lean();
  if (
    !dbUser ||
    dbUser.role !== user.role ||
    (dbUser.tokenVersion ?? 0) !== (user.tokenVersion ?? 0)
  ) {
    return null;
  }
  return user;
}

export async function requireAdminSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_AUTH_COOKIE_NAME)?.value;
  if (!token) return null;
  const session = await verifySessionToken(token);
  if (!session || session.role !== "admin") {
    return null;
  }
  const conn = await connectToDatabase();
  if (!conn) return null;
  const dbUser = await UserModel.findById(session.userId)
    .select("role tokenVersion")
    .lean();
  if (
    !dbUser ||
    dbUser.role !== "admin" ||
    (dbUser.tokenVersion ?? 0) !== (session.tokenVersion ?? 0)
  ) {
    return null;
  }
  return session;
}
