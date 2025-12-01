import { requireActiveTenant } from "@/lib/server-utils";
import { db } from "@/lib/db";
import { formatCurrency } from "@/lib/utils";
import { Calendar, User, DollarSign, Clock } from "lucide-react";
import Link from "next/link";
import { JobStatus } from "@prisma/client";

async function getJobs(tenantId: string) {
  return await db.job.findMany({
    where: { tenantId },
    include: {
      customer: true,
      service: true,
      assignedTech: true,
    },
    orderBy: { scheduledStart: "asc" },
  });
}

async function getTechnicians(tenantId: string) {
  return await db.user.findMany({
    where: {
      tenantId,
      role: { in: ["OWNER", "STAFF"] },
    },
  });
}

const statusColors: Record<JobStatus, string> = {
  [JobStatus.SCHEDULED]: "bg-blue-100 text-blue-800",
  [JobStatus.IN_PROGRESS]: "bg-yellow-100 text-yellow-800",
  [JobStatus.COMPLETED]: "bg-green-100 text-green-800",
  [JobStatus.CANCELLED]: "bg-red-100 text-red-800",
  [JobStatus.NO_SHOW]: "bg-gray-100 text-gray-800",
};

export default async function JobsPage() {
  const tenant = await requireActiveTenant();
  const jobs = await getJobs(tenant.id);
  const techs = await getTechnicians(tenant.id);

  const upcomingJobs = jobs.filter(
    (j) => j.status === JobStatus.SCHEDULED && new Date(j.scheduledStart) >= new Date()
  );
  const pastJobs = jobs.filter(
    (j) => j.status === JobStatus.COMPLETED || new Date(j.scheduledStart) < new Date()
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Jobs & Calendar</h1>
          <p className="text-gray-600 mt-1">Manage your scheduled jobs</p>
        </div>
        <Link
          href="/app/jobs/new"
          className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700"
        >
          Schedule Job
        </Link>
      </div>

      {/* Upcoming Jobs */}
      <div className="bg-white rounded-lg shadow">
        <div className="border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-900">Upcoming Jobs</h2>
        </div>
        <div className="divide-y divide-gray-200">
          {upcomingJobs.length > 0 ? (
            upcomingJobs.map((job) => (
              <div key={job.id} className="px-6 py-4 hover:bg-gray-50">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {job.customer.name}
                      </h3>
                      <span className={`text-xs px-2 py-1 rounded-full ${statusColors[job.status]}`}>
                        {job.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                      <div className="flex items-center gap-2 text-gray-600">
                        <Calendar className="w-4 h-4" />
                        <span>
                          {new Date(job.scheduledStart).toLocaleDateString()} at{" "}
                          {new Date(job.scheduledStart).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <User className="w-4 h-4" />
                        <span>{job.assignedTech?.name || "Unassigned"}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <Clock className="w-4 h-4" />
                        <span>{job.service?.name || "Service"}</span>
                      </div>
                      {job.price && (
                        <div className="flex items-center gap-2 text-gray-600">
                          <DollarSign className="w-4 h-4" />
                          <span>{formatCurrency(job.price)}</span>
                        </div>
                      )}
                    </div>

                    {job.description && (
                      <p className="text-sm text-gray-600 mt-2">{job.description}</p>
                    )}
                  </div>
                  <Link
                    href={`/app/jobs/${job.id}`}
                    className="ml-4 text-primary-600 hover:text-primary-700 text-sm font-semibold"
                  >
                    View →
                  </Link>
                </div>
              </div>
            ))
          ) : (
            <div className="px-6 py-12 text-center text-gray-500">
              No upcoming jobs scheduled
            </div>
          )}
        </div>
      </div>

      {/* Past Jobs */}
      <div className="bg-white rounded-lg shadow">
        <div className="border-b border-gray-200 px-6 py-4">
          <h2 className="text-lg font-semibold text-gray-900">Past Jobs</h2>
        </div>
        <div className="divide-y divide-gray-200">
          {pastJobs.length > 0 ? (
            pastJobs.slice(0, 10).map((job) => (
              <div key={job.id} className="px-6 py-4 hover:bg-gray-50 opacity-75">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-gray-900">{job.customer.name}</h3>
                      <span className={`text-xs px-2 py-1 rounded-full ${statusColors[job.status]}`}>
                        {job.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <span>{new Date(job.scheduledStart).toLocaleDateString()}</span>
                      <span>{job.service?.name || "Service"}</span>
                      {job.price && <span>{formatCurrency(job.price)}</span>}
                    </div>
                  </div>
                  <Link
                    href={`/app/jobs/${job.id}`}
                    className="ml-4 text-primary-600 hover:text-primary-700 text-sm font-semibold"
                  >
                    View →
                  </Link>
                </div>
              </div>
            ))
          ) : (
            <div className="px-6 py-12 text-center text-gray-500">No past jobs</div>
          )}
        </div>
      </div>
    </div>
  );
}
