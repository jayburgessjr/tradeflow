import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { generateTenantSlug } from "@/lib/utils";
import bcrypt from "bcryptjs";
import { UserRole, TenantStatus, Industry } from "@prisma/client";

export async function POST(req: NextRequest) {
  try {
    const { name, email, password, businessName } = await req.json();

    // Validation
    if (!name || !email || !password || !businessName) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters" },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await db.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Email already in use" },
        { status: 400 }
      );
    }

    // Get the default starter plan
    let starterPlan = await db.plan.findUnique({
      where: { slug: "starter" },
    });

    // Create starter plan if it doesn't exist
    if (!starterPlan) {
      starterPlan = await db.plan.create({
        data: {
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
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate unique tenant slug
    const tenantSlug = generateTenantSlug(businessName);

    // Create tenant and user in a transaction
    const result = await db.$transaction(async (tx) => {
      // Create tenant with 14-day trial
      const tenant = await tx.tenant.create({
        data: {
          name: businessName,
          slug: tenantSlug,
          industry: Industry.HVAC, // Default, will be updated in onboarding
          phone: "", // Will be set in onboarding
          email: email,
          status: TenantStatus.TRIAL,
          planId: starterPlan!.id,
          trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
          onboardingCompleted: false,
          onboardingStep: 0,
        },
      });

      // Create owner user
      const user = await tx.user.create({
        data: {
          name,
          email,
          password: hashedPassword,
          role: UserRole.OWNER,
          tenantId: tenant.id,
        },
      });

      return { tenant, user };
    });

    return NextResponse.json({
      success: true,
      tenantSlug: result.tenant.slug,
    });
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json(
      { error: "An error occurred during signup" },
      { status: 500 }
    );
  }
}
