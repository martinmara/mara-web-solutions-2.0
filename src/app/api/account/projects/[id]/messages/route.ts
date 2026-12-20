import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notifyAdmin, sendAutomation } from "@/lib/email";
import { rateLimit, sameOrigin } from "@/lib/security";

const schema = z.object({ body: z.string().trim().min(1).max(5000) });
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(request)) return NextResponse.json({ error: "Request origin could not be verified." }, { status: 403 });
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  try {
    const { id } = await params;
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: "Enter a message of up to 5,000 characters." }, { status: 400 });
    if (!(await rateLimit(request, "project-message", 12, 15 * 60 * 1000))) return NextResponse.json({ error: "Too many messages. Please wait and try again." }, { status: 429 });
    const project = await prisma.customerProject.findFirst({ where: { id, userId: user.id }, select: { id: true, title: true } });
    if (!project) return NextResponse.json({ error: "Project not found." }, { status: 404 });
    const message = await prisma.projectMessage.create({ data: { projectId: project.id, authorId: user.id, body: parsed.data.body }, select: { id: true, body: true, createdAt: true } });
    await Promise.allSettled([notifyAdmin("New customer project message", "Project: " + project.title + "\nFrom: " + user.email + "\n\n" + parsed.data.body), sendAutomation("project.message.created", { projectId: project.id, messageId: message.id })]);
    return NextResponse.json({ ok: true, id: message.id }, { status: 201 });
  } catch { return NextResponse.json({ error: "Unable to send your message right now." }, { status: 500 }); }
}
