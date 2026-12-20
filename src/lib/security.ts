import { createHash } from "node:crypto";
import { prisma } from "@/lib/prisma";

export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const forwardedHost = request.headers.get("x-forwarded-host");
  const host = (forwardedHost || request.headers.get("host") || "").split(",")[0].trim();
  try { return new URL(origin).host === host; } catch { return false; }
}

export async function rateLimit(request: Request, scope: string, limit: number, windowMs: number) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = request.headers.get("x-real-ip") || forwarded || "unknown";
  const windowIndex = Math.floor(Date.now() / windowMs);
  const salt = process.env.RATE_LIMIT_SECRET || process.env.DATABASE_URL || "mara-web-solutions";
  const key = createHash("sha256").update(salt + ":" + scope + ":" + ip + ":" + windowIndex).digest("hex");
  const resetAt = new Date((windowIndex + 1) * windowMs);
  const bucket = await prisma.apiRateLimitBucket.upsert({
    where: { key },
    create: { key, count: 1, resetAt },
    update: { count: { increment: 1 } },
    select: { count: true },
  });
  if (Math.random() < 0.01) {
    await prisma.apiRateLimitBucket.deleteMany({ where: { resetAt: { lt: new Date(Date.now() - 86_400_000) } } });
  }
  return bucket.count <= limit;
}