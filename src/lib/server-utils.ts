import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { UserRole, TenantStatus } from "@prisma/client";

export async function getCurrentUser() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return null;
  }

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    include: { tenant: true },
  });

  return user;
}

export async function requireUser() {
  const user = await getCurrentUser();

  if (!user) {
    throw new Error("Unauthorized");
  }

  return user;
}

export async function requireTenant() {
  const user = await requireUser();

  if (!user.tenantId || !user.tenant) {
    throw new Error("No tenant found");
  }

  return user.tenant;
}

export async function requireRole(allowedRoles: UserRole[]) {
  const user = await requireUser();

  if (!allowedRoles.includes(user.role)) {
    throw new Error("Insufficient permissions");
  }

  return user;
}

export async function requireActiveTenant() {
  const tenant = await requireTenant();

  if (tenant.status === TenantStatus.CANCELLED) {
    throw new Error("Subscription cancelled");
  }

  if (tenant.status === TenantStatus.PAST_DUE) {
    throw new Error("Subscription past due");
  }

  // Check trial expiration
  if (tenant.status === TenantStatus.TRIAL && tenant.trialEndsAt) {
    if (new Date() > tenant.trialEndsAt) {
      throw new Error("Trial expired");
    }
  }

  return tenant;
}

export async function getTenantBySlug(slug: string) {
  return await db.tenant.findUnique({
    where: { slug },
  });
}
