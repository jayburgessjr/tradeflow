import { requireActiveTenant } from "@/lib/server-utils";
import { db } from "@/lib/db";
import { formatCurrency } from "@/lib/utils";
import { Clock, DollarSign } from "lucide-react";
import Link from "next/link";

async function getServices(tenantId: string) {
  return await db.service.findMany({
    where: { tenantId },
    include: {
      _count: {
        select: { jobs: true },
      },
    },
    orderBy: { name: "asc" },
  });
}

export default async function ServicesPage() {
  const tenant = await requireActiveTenant();
  const services = await getServices(tenant.id);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Services</h1>
          <p className="text-gray-600 mt-1">Manage your service offerings</p>
        </div>
        <Link
          href="/app/services/new"
          className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700"
        >
          Add Service
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.length > 0 ? (
          services.map((service) => (
            <div key={service.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900">{service.name}</h3>
                  {service.description && (
                    <p className="text-sm text-gray-600 mt-1">{service.description}</p>
                  )}
                </div>
                {!service.active && (
                  <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">
                    Inactive
                  </span>
                )}
              </div>

              <div className="space-y-2 text-sm">
                {service.defaultPriceMin && service.defaultPriceMax && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <DollarSign className="w-4 h-4" />
                    <span>
                      {formatCurrency(service.defaultPriceMin)} -{" "}
                      {formatCurrency(service.defaultPriceMax)}
                    </span>
                  </div>
                )}
                {service.typicalDuration && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <Clock className="w-4 h-4" />
                    <span>{service.typicalDuration} minutes</span>
                  </div>
                )}
                <div className="text-gray-500 pt-2 border-t border-gray-100">
                  Used in {service._count.jobs} job{service._count.jobs !== 1 ? "s" : ""}
                </div>
              </div>

              <Link
                href={`/app/services/${service.id}`}
                className="mt-4 block text-center text-primary-600 hover:text-primary-700 font-semibold text-sm"
              >
                Edit Service
              </Link>
            </div>
          ))
        ) : (
          <div className="col-span-full bg-white rounded-lg shadow p-12 text-center text-gray-500">
            No services yet. Add your first service to get started.
          </div>
        )}
      </div>
    </div>
  );
}
