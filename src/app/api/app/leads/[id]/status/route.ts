import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireActiveTenant } from "@/lib/server-utils";
import { LeadStatus } from "@prisma/client";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const tenant = await requireActiveTenant();
    const { id } = params;
    const { status } = await req.json();

    if (!Object.values(LeadStatus).includes(status)) {
      return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    }

    // Verify lead belongs to tenant
    const lead = await db.lead.findFirst({
      where: { id, tenantId: tenant.id },
    });

    if (!lead) {
      return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    // Update lead status
    const updatedLead = await db.lead.update({
      where: { id },
      data: { status },
    });

    return NextResponse.json(updatedLead);
  } catch (error) {
    console.error("Update lead status error:", error);
    return NextResponse.json(
      { error: "Failed to update lead status" },
      { status: 500 }
    );
  }
}
