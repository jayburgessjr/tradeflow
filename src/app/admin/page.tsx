import { requireRole } from "@/lib/server-utils";
import { db } from "@/lib/db";
import { UserRole } from "@prisma/client";
import Link from "next/link";
import { Building2, Users, CreditCard, Calendar } from "lucide-react";

async function getAdminStats() {
  const [totalTenants, totalUsers, totalLeads, totalJobs] = await Promise.all([
    db.tenant.count(),
    db.user.count(),
    db.lead.count(),
    db.job.count(),
  ]);

  return { totalTenants, totalUsers, totalLeads, totalJobs };
}

async function getTenants() {
  return await db.tenant.findMany({
    include: {
      plan: true,
      _count: {
        select: {
          users: true,
          leads: true,
          jobs: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export default async function AdminDashboard() {
  await requireRole([UserRole.SUPER_ADMIN]);
  const stats = await getAdminStats();
  const tenants = await getTenants();

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">TradeFlow OS Admin</h1>
            <Link href="/app/dashboard" className="text-primary-600 hover:text-primary-700">
              ← Back to App
            </Link>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center gap-4">
              <div className="bg-blue-100 rounded-lg p-3">
                <Building2 className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Tenants</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalTenants}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center gap-4">
              <div className="bg-green-100 rounded-lg p-3">
                <Users className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Users</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalUsers}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center gap-4">
              <div className="bg-purple-100 rounded-lg p-3">
                <CreditCard className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Leads</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalLeads}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center gap-4">
              <div className="bg-yellow-100 rounded-lg p-3">
                <Calendar className="w-6 h-6 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Jobs</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalJobs}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tenants List */}
        <div className="bg-white rounded-lg shadow">
          <div className="border-b border-gray-200 px-6 py-4">
            <h2 className="text-lg font-semibold text-gray-900">All Tenants</h2>
          </div>
          <div className="divide-y divide-gray-200">
            {tenants.map((tenant) => (
              <div key={tenant.id} className="px-6 py-4 hover:bg-gray-50">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">{tenant.name}</h3>
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${
                          tenant.status === "ACTIVE"
                            ? "bg-green-100 text-green-800"
                            : tenant.status === "TRIAL"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {tenant.status}
                      </span>
                      <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">
                        {tenant.plan.name}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                      <div>
                        <span className="font-medium">Slug:</span> {tenant.slug}
                      </div>
                      <div>
                        <span className="font-medium">Industry:</span> {tenant.industry}
                      </div>
                      <div>
                        <span className="font-medium">Users:</span> {tenant._count.users}
                      </div>
                      <div>
                        <span className="font-medium">Leads:</span> {tenant._count.leads}
                      </div>
                    </div>
                    <div className="text-sm text-gray-500 mt-2">
                      Created: {new Date(tenant.createdAt).toLocaleDateString()}
                      {tenant.trialEndsAt && tenant.status === "TRIAL" && (
                        <span className="ml-4">
                          Trial ends: {new Date(tenant.trialEndsAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="ml-4 flex gap-2">
                    <Link
                      href={`/admin/tenants/${tenant.id}`}
                      className="text-primary-600 hover:text-primary-700 text-sm font-semibold"
                    >
                      View →
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
