import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { LeadSource, LeadUrgency, AutomationTrigger } from "@prisma/client";

export async function POST(
  req: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const { slug } = params;

    // Find tenant by slug
    const tenant = await db.tenant.findUnique({
      where: { slug },
    });

    if (!tenant) {
      return NextResponse.json(
        { error: "Invalid form link" },
        { status: 404 }
      );
    }

    const body = await req.json();
    const {
      name,
      phone,
      email,
      address,
      issueDescription,
      urgency,
      preferredTimeWindow,
    } = body;

    if (!name || !phone || !issueDescription) {
      return NextResponse.json(
        { error: "Name, phone, and issue description are required" },
        { status: 400 }
      );
    }

    // Create the lead
    const lead = await db.lead.create({
      data: {
        tenantId: tenant.id,
        name,
        phone,
        email,
        address,
        issueDescription,
        urgency: urgency || LeadUrgency.NORMAL,
        preferredTimeWindow,
        source: LeadSource.WEBSITE_FORM,
      },
    });

    // TODO: Trigger automation for LEAD_CREATED
    // This would be handled by the automation engine we'll build
    // For now, we'll just create the lead

    return NextResponse.json({ success: true, leadId: lead.id });
  } catch (error) {
    console.error("Lead capture error:", error);
    return NextResponse.json(
      { error: "Failed to submit request" },
      { status: 500 }
    );
  }
}
