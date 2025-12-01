import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/server-utils";
import { Industry, MessageTemplateType, MessageChannel, AutomationTrigger } from "@prisma/client";

export async function POST(req: NextRequest) {
  try {
    const user = await requireUser();

    if (!user.tenantId) {
      return NextResponse.json({ error: "No tenant found" }, { status: 400 });
    }

    const { industry, phone, address, timezone, workingHours, services } = await req.json();

    // Update tenant with onboarding data
    await db.$transaction(async (tx) => {
      // Update tenant
      await tx.tenant.update({
        where: { id: user.tenantId! },
        data: {
          industry: industry as Industry,
          phone,
          address,
          timezone,
          workingHours,
          onboardingCompleted: true,
          onboardingStep: 4,
        },
      });

      // Create services
      if (services && services.length > 0) {
        await tx.service.createMany({
          data: services.map((s: any) => ({
            tenantId: user.tenantId!,
            name: s.name,
            description: s.description,
            defaultPriceMin: s.priceMin,
            defaultPriceMax: s.priceMax,
            typicalDuration: s.duration,
          })),
        });
      }

      // Create default message templates
      const templates = [
        {
          name: "Lead Auto-Reply",
          type: MessageTemplateType.LEAD_INTAKE,
          channel: MessageChannel.SMS,
          body: "Hi {{customer_name}}, we've received your request about {{issue_description}}. We'll confirm a time shortly. - {{business_name}}",
        },
        {
          name: "Job Confirmation",
          type: MessageTemplateType.CONFIRMATION,
          channel: MessageChannel.SMS,
          body: "Your {{service_name}} is scheduled for {{job_date}} at {{job_time}}. We'll see you then! - {{business_name}}",
        },
        {
          name: "24-Hour Reminder",
          type: MessageTemplateType.REMINDER,
          channel: MessageChannel.SMS,
          body: "Reminder: Your appointment with {{business_name}} is tomorrow at {{job_time}}. Reply CONFIRM or call us if you need to reschedule.",
        },
        {
          name: "2-Hour Reminder",
          type: MessageTemplateType.REMINDER,
          channel: MessageChannel.SMS,
          body: "We're on our way! Your technician will arrive in about 2 hours for your {{service_name}} appointment. - {{business_name}}",
        },
        {
          name: "Review Request",
          type: MessageTemplateType.REVIEW_REQUEST,
          channel: MessageChannel.SMS,
          body: "Thanks for choosing {{business_name}}! Would you mind leaving us a quick review? {{review_link}}",
        },
        {
          name: "Maintenance Follow-up",
          type: MessageTemplateType.MAINTENANCE_REMINDER,
          channel: MessageChannel.SMS,
          body: "It's been 6 months since your last {{service_name}}. Ready to schedule your next maintenance visit? Call us or book online: {{booking_link}}",
        },
      ];

      const createdTemplates = await Promise.all(
        templates.map((template) =>
          tx.messageTemplate.create({
            data: {
              ...template,
              tenantId: user.tenantId!,
            },
          })
        )
      );

      // Create default automation rules
      const automations = [
        {
          name: "Auto-reply to new leads",
          trigger: AutomationTrigger.LEAD_CREATED,
          channel: MessageChannel.SMS,
          templateId: createdTemplates.find((t) => t.type === MessageTemplateType.LEAD_INTAKE)?.id,
          delayMinutes: 0,
        },
        {
          name: "Job confirmation message",
          trigger: AutomationTrigger.JOB_SCHEDULED,
          channel: MessageChannel.SMS,
          templateId: createdTemplates.find((t) => t.type === MessageTemplateType.CONFIRMATION)?.id,
          delayMinutes: 0,
        },
        {
          name: "24-hour job reminder",
          trigger: AutomationTrigger.JOB_REMINDER_24H,
          channel: MessageChannel.SMS,
          templateId: createdTemplates.find(
            (t) => t.type === MessageTemplateType.REMINDER && t.name.includes("24-Hour")
          )?.id,
          delayMinutes: 0,
        },
        {
          name: "2-hour job reminder",
          trigger: AutomationTrigger.JOB_REMINDER_2H,
          channel: MessageChannel.SMS,
          templateId: createdTemplates.find(
            (t) => t.type === MessageTemplateType.REMINDER && t.name.includes("2-Hour")
          )?.id,
          delayMinutes: 0,
        },
        {
          name: "Request review after job",
          trigger: AutomationTrigger.JOB_COMPLETED,
          channel: MessageChannel.SMS,
          templateId: createdTemplates.find((t) => t.type === MessageTemplateType.REVIEW_REQUEST)?.id,
          delayMinutes: 60,
        },
        {
          name: "6-month maintenance reminder",
          trigger: AutomationTrigger.DAYS_AFTER_JOB,
          channel: MessageChannel.SMS,
          templateId: createdTemplates.find((t) => t.type === MessageTemplateType.MAINTENANCE_REMINDER)
            ?.id,
          delayDays: 180,
        },
      ];

      await tx.automationRule.createMany({
        data: automations.map((auto) => ({
          ...auto,
          tenantId: user.tenantId!,
          active: true,
        })),
      });
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Onboarding error:", error);
    return NextResponse.json(
      { error: "An error occurred during onboarding" },
      { status: 500 }
    );
  }
}
