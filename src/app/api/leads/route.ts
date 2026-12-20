import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const leadSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.email().max(190),
  phone: z.string().max(40).optional().or(z.literal("")),
  service: z.string().max(160).optional(),
  budget: z.string().max(80).optional(),
  description: z.string().max(5000).optional(),
  locale: z.enum(["sq","en","it"]).default("en"),
  type: z.enum(["CUSTOM_PROJECT","FREELANCE_SERVICE","GENERAL_ENQUIRY"]).default("GENERAL_ENQUIRY"),
  consent: z.union([z.literal("true"),z.literal(true)]),
});
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = leadSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({error:"Please check the required fields and consent."},{status:400});
    if (!process.env.DATABASE_URL) return NextResponse.json({error:"Lead storage is not configured yet. Please contact us by email."},{status:503});
    const lead = await prisma.lead.create({data:{
      name:parsed.data.name,email:parsed.data.email,phone:parsed.data.phone||null,
      service:parsed.data.service||null,budget:parsed.data.budget||null,
      description:parsed.data.description||null,locale:parsed.data.locale,type:parsed.data.type,
      consent:true,source:"website"
    },select:{id:true}});
    return NextResponse.json({ok:true,id:lead.id},{status:201});
  } catch {
    return NextResponse.json({error:"Unable to submit your enquiry right now."},{status:500});
  }
}
