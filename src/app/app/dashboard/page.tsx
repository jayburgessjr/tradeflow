import { requireActiveTenant } from "@/lib/server-utils";
import { db } from "@/lib/db";
import { formatCurrency } from "@/lib/utils";
import { TrendingUp, Users, Calendar, Star, Phone, CheckCircle } from "lucide-react";
import { LeadSource, LeadStatus, JobStatus } from "@prisma/client";

async function getDashboardData(tenantId: string) {
  const now = new Date();
  const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const [
    newLeads7Days,
    newLeads30Days,
    scheduledJobs7Days,
    scheduledJobs30Days,
    completedJobs30Days,
    leadsBySource,
    jobsByStatus,
    totalRevenue,
    recentLeads,
    upcomingJobs,
  ] = await Promise.all([
    db.lead.count({
      where: { tenantId, createdAt: { gte: last7Days } },
    }),
    db.lead.count({
      where: { tenantId, createdAt: { gte: last30Days } },
    }),
    db.job.count({
      where: { tenantId, createdAt: { gte: last7Days } },
    }),
    db.job.count({
      where: { tenantId, createdAt: { gte: last30Days } },
    }),
    db.job.count({
      where: {
        tenantId,
        status: JobStatus.COMPLETED,
        completedAt: { gte: last30Days },
      },
    }),
    db.lead.groupBy({
      by: ["source"],
      where: { tenantId, createdAt: { gte: last30Days } },
      _count: true,
    }),
    db.job.groupBy({
      by: ["status"],
      where: { tenantId },
      _count: true,
    }),
    db.job.aggregate({
      where: {
        tenantId,
        status: { in: [JobStatus.SCHEDULED, JobStatus.COMPLETED] },
      },
      _sum: { price: true },
    }),
    db.lead.findMany({
      where: { tenantId },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    db.job.findMany({
      where: {
        tenantId,
        status: JobStatus.SCHEDULED,
        scheduledStart: { gte: now },
      },
      orderBy: { scheduledStart: "asc" },
      take: 5,
      include: {
        customer: true,
        service: true,
        assignedTech: true,
      },
    }),
  ]);

  return {
    newLeads7Days,
    newLeads30Days,
    scheduledJobs7Days,
    scheduledJobs30Days,
    completedJobs30Days,
    leadsBySource,
    jobsByStatus,
    totalRevenue: totalRevenue._sum.price || 0,
    recentLeads,
    upcomingJobs,
  };
}

export default async function DashboardPage() {
  const tenant = await requireActiveTenant();
  const data = await getDashboardData(tenant.id);

  const stats = [
    {
      name: "New Leads (7 days)",
      value: data.newLeads7Days,
      icon: TrendingUp,
      color: "text-blue-600",
      bg: "bg-blue-100",
    },
    {
      name: "New Leads (30 days)",
      value: data.newLeads30Days,
      icon: Phone,
      color: "text-green-600",
      bg: "bg-green-100",
    },
    {
      name: "Jobs Booked (30 days)",
      value: data.scheduledJobs30Days,
      icon: Calendar,
      color: "text-purple-600",
      bg: "bg-purple-100",
    },
    {
      name: "Jobs Completed (30 days)",
      value: data.completedJobs30Days,
      icon: CheckCircle,
      color: "text-emerald-600",
      bg: "bg-emerald-100",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Welcome back to TradeFlow OS</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.name} className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className={`${stat.bg} rounded-lg p-3`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Revenue Card */}
      <div className="bg-gradient-to-r from-primary-500 to-primary-700 rounded-lg shadow-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-primary-100 text-sm font-medium">Total Revenue</p>
            <p className="text-4xl font-bold mt-2">{formatCurrency(data.totalRevenue)}</p>
            <p className="text-primary-100 text-sm mt-1">From scheduled and completed jobs</p>
          </div>
          <div className="bg-white/20 rounded-full p-4">
            <TrendingUp className="w-8 h-8" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Leads by Source */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Leads by Source (Last 30 days)
          </h2>
          <div className="space-y-3">
            {data.leadsBySource.length > 0 ? (
              data.leadsBySource.map((item) => (
                <div key={item.source} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 capitalize">
                    {item.source.toLowerCase().replace(/_/g, " ")}
                  </span>
                  <span className="text-sm font-semibold text-gray-900">{item._count}</span>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500 text-center py-4">No leads yet</p>
            )}
          </div>
        </div>

        {/* Jobs by Status */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Jobs by Status</h2>
          <div className="space-y-3">
            {data.jobsByStatus.length > 0 ? (
              data.jobsByStatus.map((item) => (
                <div key={item.status} className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 capitalize">
                    {item.status.toLowerCase().replace(/_/g, " ")}
                  </span>
                  <span className="text-sm font-semibold text-gray-900">{item._count}</span>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500 text-center py-4">No jobs yet</p>
            )}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Leads */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Leads</h2>
          <div className="space-y-3">
            {data.recentLeads.length > 0 ? (
              data.recentLeads.map((lead) => (
                <div key={lead.id} className="border-b border-gray-100 pb-3 last:border-0">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-gray-900">{lead.name}</p>
                      <p className="text-sm text-gray-600">{lead.phone}</p>
                      {lead.issueDescription && (
                        <p className="text-sm text-gray-500 mt-1 line-clamp-1">
                          {lead.issueDescription}
                        </p>
                      )}
                    </div>
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${
                        lead.status === LeadStatus.NEW
                          ? "bg-blue-100 text-blue-800"
                          : lead.status === LeadStatus.SCHEDULED
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {lead.status}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500 text-center py-4">No recent leads</p>
            )}
          </div>
        </div>

        {/* Upcoming Jobs */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Upcoming Jobs</h2>
          <div className="space-y-3">
            {data.upcomingJobs.length > 0 ? (
              data.upcomingJobs.map((job) => (
                <div key={job.id} className="border-b border-gray-100 pb-3 last:border-0">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-gray-900">{job.customer.name}</p>
                      <p className="text-sm text-gray-600">{job.service?.name || "Service"}</p>
                      <p className="text-sm text-gray-500">
                        {new Date(job.scheduledStart).toLocaleDateString()} at{" "}
                        {new Date(job.scheduledStart).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                      {job.assignedTech && (
                        <p className="text-xs text-gray-500 mt-1">
                          Tech: {job.assignedTech.name}
                        </p>
                      )}
                    </div>
                    {job.price && (
                      <span className="text-sm font-semibold text-primary-600">
                        {formatCurrency(job.price)}
                      </span>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-gray-500 text-center py-4">No upcoming jobs</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
