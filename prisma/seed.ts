import { PrismaClient, UserRole, TenantStatus, Industry, LeadSource, LeadUrgency, LeadStatus, JobStatus, PaidStatus, MessageTemplateType, MessageChannel, AutomationTrigger } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Create plans
  console.log("Creating plans...");
  const starterPlan = await prisma.plan.upsert({
    where: { slug: "starter" },
    update: {},
    create: {
      name: "Starter",
      slug: "starter",
      priceMonthly: 14900, // $149
      maxUsers: 3,
      maxLeadsPerMonth: 200,
      features: {
        automations: true,
        calendar: true,
        reporting: "basic",
      },
    },
  });

  const proPlan = await prisma.plan.upsert({
    where: { slug: "pro" },
    update: {},
    create: {
      name: "Pro",
      slug: "pro",
      priceMonthly: 29900, // $299
      maxUsers: 10,
      maxLeadsPerMonth: 1000,
      features: {
        automations: true,
        calendar: true,
        reporting: "advanced",
        customBranding: true,
        api: true,
      },
    },
  });

  console.log("Plans created ✅");

  // Create super admin
  console.log("Creating super admin...");
  const superAdminPassword = await bcrypt.hash("admin123", 10);
  const superAdmin = await prisma.user.upsert({
    where: { email: "admin@tradeflow.app" },
    update: {},
    create: {
      name: "Super Admin",
      email: "admin@tradeflow.app",
      password: superAdminPassword,
      role: UserRole.SUPER_ADMIN,
    },
  });

  console.log("Super admin created ✅");
  console.log("📧 Email: admin@tradeflow.app");
  console.log("🔑 Password: admin123");

  // Create demo HVAC tenant
  console.log("\nCreating demo HVAC tenant...");
  const hvacTenant = await prisma.tenant.upsert({
    where: { slug: "acme-hvac-demo" },
    update: {},
    create: {
      name: "Acme HVAC & Cooling",
      slug: "acme-hvac-demo",
      industry: Industry.HVAC,
      phone: "(555) 123-4567",
      email: "contact@acmehvac.com",
      address: "123 Main Street, Austin, TX 78701",
      timezone: "America/Chicago",
      status: TenantStatus.ACTIVE,
      planId: proPlan.id,
      workingHours: {
        monday: { start: "08:00", end: "18:00", enabled: true },
        tuesday: { start: "08:00", end: "18:00", enabled: true },
        wednesday: { start: "08:00", end: "18:00", enabled: true },
        thursday: { start: "08:00", end: "18:00", enabled: true },
        friday: { start: "08:00", end: "18:00", enabled: true },
        saturday: { start: "09:00", end: "14:00", enabled: true },
        sunday: { start: "09:00", end: "14:00", enabled: false },
      },
      onboardingCompleted: true,
    },
  });

  // Create tenant owner
  const ownerPassword = await bcrypt.hash("owner123", 10);
  const owner = await prisma.user.upsert({
    where: { email: "owner@acmehvac.com" },
    update: {},
    create: {
      name: "John Smith",
      email: "owner@acmehvac.com",
      password: ownerPassword,
      role: UserRole.OWNER,
      tenantId: hvacTenant.id,
    },
  });

  // Create staff/technicians
  const techPassword = await bcrypt.hash("tech123", 10);
  const tech1 = await prisma.user.upsert({
    where: { email: "mike@acmehvac.com" },
    update: {},
    create: {
      name: "Mike Johnson",
      email: "mike@acmehvac.com",
      password: techPassword,
      role: UserRole.STAFF,
      tenantId: hvacTenant.id,
    },
  });

  const tech2 = await prisma.user.upsert({
    where: { email: "sarah@acmehvac.com" },
    update: {},
    create: {
      name: "Sarah Davis",
      email: "sarah@acmehvac.com",
      password: techPassword,
      role: UserRole.STAFF,
      tenantId: hvacTenant.id,
    },
  });

  console.log("Demo tenant created ✅");
  console.log("📧 Owner: owner@acmehvac.com / owner123");
  console.log("📧 Tech: mike@acmehvac.com / tech123");

  // Create services
  console.log("\nCreating services...");
  const services = await prisma.service.createMany({
    data: [
      {
        tenantId: hvacTenant.id,
        name: "AC Tune-Up",
        description: "Annual air conditioning maintenance and inspection",
        defaultPriceMin: 12900,
        defaultPriceMax: 19900,
        typicalDuration: 90,
      },
      {
        tenantId: hvacTenant.id,
        name: "AC Repair",
        description: "Air conditioning repair service",
        defaultPriceMin: 15000,
        defaultPriceMax: 50000,
        typicalDuration: 120,
      },
      {
        tenantId: hvacTenant.id,
        name: "Heating Repair",
        description: "Furnace and heating system repair",
        defaultPriceMin: 15000,
        defaultPriceMax: 50000,
        typicalDuration: 120,
      },
      {
        tenantId: hvacTenant.id,
        name: "System Installation",
        description: "New HVAC system installation",
        defaultPriceMin: 500000,
        defaultPriceMax: 1500000,
        typicalDuration: 480,
      },
    ],
  });

  const allServices = await prisma.service.findMany({
    where: { tenantId: hvacTenant.id },
  });

  console.log("Services created ✅");

  // Create message templates
  console.log("\nCreating message templates...");
  const templates = await Promise.all([
    prisma.messageTemplate.create({
      data: {
        tenantId: hvacTenant.id,
        name: "Lead Auto-Reply",
        type: MessageTemplateType.LEAD_INTAKE,
        channel: MessageChannel.SMS,
        body: "Hi {{customer_name}}, we've received your request about {{issue_description}}. We'll confirm a time shortly. - Acme HVAC",
      },
    }),
    prisma.messageTemplate.create({
      data: {
        tenantId: hvacTenant.id,
        name: "Job Confirmation",
        type: MessageTemplateType.CONFIRMATION,
        channel: MessageChannel.SMS,
        body: "Your {{service_name}} is scheduled for {{job_date}} at {{job_time}}. We'll see you then! - Acme HVAC",
      },
    }),
    prisma.messageTemplate.create({
      data: {
        tenantId: hvacTenant.id,
        name: "Review Request",
        type: MessageTemplateType.REVIEW_REQUEST,
        channel: MessageChannel.SMS,
        body: "Thanks for choosing Acme HVAC! Would you mind leaving us a quick review? {{review_link}}",
      },
    }),
  ]);

  console.log("Templates created ✅");

  // Create automation rules
  console.log("\nCreating automation rules...");
  await prisma.automationRule.createMany({
    data: [
      {
        tenantId: hvacTenant.id,
        name: "Auto-reply to new leads",
        trigger: AutomationTrigger.LEAD_CREATED,
        channel: MessageChannel.SMS,
        templateId: templates[0].id,
        active: true,
      },
      {
        tenantId: hvacTenant.id,
        name: "Job confirmation message",
        trigger: AutomationTrigger.JOB_SCHEDULED,
        channel: MessageChannel.SMS,
        templateId: templates[1].id,
        active: true,
      },
      {
        tenantId: hvacTenant.id,
        name: "Request review after job",
        trigger: AutomationTrigger.JOB_COMPLETED,
        channel: MessageChannel.SMS,
        templateId: templates[2].id,
        delayMinutes: 60,
        active: true,
      },
    ],
  });

  console.log("Automation rules created ✅");

  // Create customers
  console.log("\nCreating customers...");
  const customers = await Promise.all([
    prisma.customer.create({
      data: {
        tenantId: hvacTenant.id,
        name: "Robert Williams",
        phone: "(555) 111-2222",
        email: "robert@example.com",
        address: "456 Oak Ave, Austin, TX 78702",
      },
    }),
    prisma.customer.create({
      data: {
        tenantId: hvacTenant.id,
        name: "Jennifer Brown",
        phone: "(555) 333-4444",
        email: "jennifer@example.com",
        address: "789 Pine St, Austin, TX 78703",
      },
    }),
    prisma.customer.create({
      data: {
        tenantId: hvacTenant.id,
        name: "David Martinez",
        phone: "(555) 555-6666",
        email: "david@example.com",
        address: "321 Elm Dr, Austin, TX 78704",
      },
    }),
  ]);

  console.log("Customers created ✅");

  // Create leads
  console.log("\nCreating leads...");
  await prisma.lead.createMany({
    data: [
      {
        tenantId: hvacTenant.id,
        customerId: customers[0].id,
        name: customers[0].name,
        phone: customers[0].phone!,
        email: customers[0].email,
        address: customers[0].address,
        source: LeadSource.WEBSITE_FORM,
        issueDescription: "AC not cooling properly, making strange noises",
        urgency: LeadUrgency.URGENT,
        status: LeadStatus.SCHEDULED,
      },
      {
        tenantId: hvacTenant.id,
        customerId: customers[1].id,
        name: customers[1].name,
        phone: customers[1].phone!,
        email: customers[1].email,
        address: customers[1].address,
        source: LeadSource.GOOGLE_BUSINESS,
        issueDescription: "Need annual AC tune-up before summer",
        urgency: LeadUrgency.NORMAL,
        status: LeadStatus.IN_PROGRESS,
      },
      {
        tenantId: hvacTenant.id,
        name: "Amanda Taylor",
        phone: "(555) 777-8888",
        email: "amanda@example.com",
        source: LeadSource.MISSED_CALL,
        issueDescription: "Heating system not working",
        urgency: LeadUrgency.EMERGENCY,
        status: LeadStatus.NEW,
      },
    ],
  });

  console.log("Leads created ✅");

  // Create jobs
  console.log("\nCreating jobs...");
  const now = new Date();
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const lastWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  await prisma.job.createMany({
    data: [
      {
        tenantId: hvacTenant.id,
        customerId: customers[0].id,
        serviceId: allServices[1].id, // AC Repair
        title: "AC Repair - Strange noises",
        description: "Customer reports AC making strange noises and not cooling properly",
        scheduledStart: tomorrow.toISOString(),
        scheduledEnd: new Date(tomorrow.getTime() + 2 * 60 * 60 * 1000).toISOString(),
        assignedTechId: tech1.id,
        status: JobStatus.SCHEDULED,
        price: 25000,
        paidStatus: PaidStatus.UNPAID,
      },
      {
        tenantId: hvacTenant.id,
        customerId: customers[1].id,
        serviceId: allServices[0].id, // AC Tune-Up
        title: "Annual AC Tune-Up",
        description: "Routine maintenance and inspection",
        scheduledStart: nextWeek.toISOString(),
        scheduledEnd: new Date(nextWeek.getTime() + 90 * 60 * 1000).toISOString(),
        assignedTechId: tech2.id,
        status: JobStatus.SCHEDULED,
        price: 15900,
        paidStatus: PaidStatus.UNPAID,
      },
      {
        tenantId: hvacTenant.id,
        customerId: customers[2].id,
        serviceId: allServices[0].id,
        title: "AC Tune-Up",
        description: "Pre-season maintenance",
        scheduledStart: lastWeek.toISOString(),
        scheduledEnd: new Date(lastWeek.getTime() + 90 * 60 * 1000).toISOString(),
        assignedTechId: tech1.id,
        status: JobStatus.COMPLETED,
        price: 15900,
        paidStatus: PaidStatus.PAID,
        completedAt: lastWeek,
      },
    ],
  });

  console.log("Jobs created ✅");

  console.log("\n✨ Seeding completed successfully!");
  console.log("\n📝 Demo Accounts:");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("Super Admin:");
  console.log("  Email: admin@tradeflow.app");
  console.log("  Password: admin123");
  console.log("\nDemo Tenant (Acme HVAC):");
  console.log("  Business Owner:");
  console.log("    Email: owner@acmehvac.com");
  console.log("    Password: owner123");
  console.log("  Technician:");
  console.log("    Email: mike@acmehvac.com");
  console.log("    Password: tech123");
  console.log("\nLead Capture Form:");
  console.log("  http://localhost:3000/t/acme-hvac-demo/lead");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
