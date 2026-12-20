import { createHash, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { Prisma } from "@prisma/client";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

const sessionCookie = "mara_session";
const sessionDays = 30;

function derive(password: string, salt: string) {
  return new Promise<Buffer>((resolve, reject) => scryptCallback(password, salt, 64, (error, key) => error ? reject(error) : resolve(key as Buffer)));
}
export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("base64url");
  const key = await derive(password, salt);
  return "scrypt$" + salt + "$" + key.toString("base64url");
}
export async function verifyPassword(password: string, stored: string) {
  const [scheme, salt, expectedText] = stored.split("$");
  if (scheme !== "scrypt" || !salt || !expectedText) return false;
  try {
    const expected = Buffer.from(expectedText, "base64url");
    const actual = await derive(password, salt);
    return expected.length === actual.length && timingSafeEqual(expected, actual);
  } catch { return false; }
}
export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}
export function newToken() {
  const token = randomBytes(32).toString("base64url");
  return { token, tokenHash: hashToken(token) };
}
export async function createSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + sessionDays * 86_400_000);
  await prisma.userSession.create({ data: { tokenHash: hashToken(token), userId, expiresAt } });
  const store = await cookies();
  store.set(sessionCookie, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", expires: expiresAt });
}
export async function clearSession() {
  const store = await cookies();
  const token = store.get(sessionCookie)?.value;
  if (token) await prisma.userSession.deleteMany({ where: { tokenHash: hashToken(token) } });
  store.set(sessionCookie, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
}
export async function getCurrentUser() {
  const store = await cookies();
  const token = store.get(sessionCookie)?.value;
  if (!token) return null;
  const session = await prisma.userSession.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: { include: { roles: { include: { role: true } } } } }
  });
  if (!session || session.expiresAt <= new Date() || !session.user.active || !session.user.emailVerifiedAt) {
    if (session) await prisma.userSession.delete({ where: { id: session.id } });
    store.set(sessionCookie, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
    return null;
  }
  const { passwordHash: _passwordHash, ...safeUser } = session.user;
  return { ...safeUser, isAdmin: session.user.roles.some((link) => link.role.name === "ADMIN") };
}
export async function getAdminUser() {
  const user = await getCurrentUser();
  return user?.isAdmin ? user : null;
}
export async function recordAudit(userId: string | null, action: string, entity: string, entityId?: string, details?: Record<string, unknown>) {
  await prisma.auditLog.create({ data: { userId, action, entity, entityId: entityId || null, details: details ? details as Prisma.InputJsonValue : undefined } });
}
