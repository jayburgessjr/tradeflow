import { requireActiveTenant } from "@/lib/server-utils";
import { db } from "@/lib/db";
import { Phone, Mail, MapPin, Briefcase } from "lucide-react";
import Link from "next/link";

async function getCustomers(tenantId: string) {
  const customers = await db.customer.findMany({
    where: { tenantId },
    include: {
      jobs: {
        orderBy: { scheduledStart: "desc" },
        take: 1,
      },
      _count: {
        select: { jobs: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return customers;
}

export default async function CustomersPage() {
  const tenant = await requireActiveTenant();
  const customers = await getCustomers(tenant.id);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
          <p className="text-gray-600 mt-1">Manage your customer relationships</p>
        </div>
        <Link
          href="/app/customers/new"
          className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700"
        >
          Add Customer
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="divide-y divide-gray-200">
          {customers.length > 0 ? (
            customers.map((customer) => (
              <Link
                key={customer.id}
                href={`/app/customers/${customer.id}`}
                className="block px-6 py-4 hover:bg-gray-50"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">{customer.name}</h3>
                      <span className="text-xs px-2 py-1 bg-gray-100 text-gray-600 rounded-full">
                        {customer._count.jobs} job{customer._count.jobs !== 1 ? "s" : ""}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4" />
                        <span>{customer.phone}</span>
                      </div>
                      {customer.email && (
                        <div className="flex items-center gap-2">
                          <Mail className="w-4 h-4" />
                          <span>{customer.email}</span>
                        </div>
                      )}
                      {customer.address && (
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4" />
                          <span className="line-clamp-1">{customer.address}</span>
                        </div>
                      )}
                    </div>

                    {customer.jobs[0] && (
                      <div className="mt-2 text-sm text-gray-500">
                        Last job: {new Date(customer.jobs[0].scheduledStart).toLocaleDateString()}
                      </div>
                    )}
                  </div>
                  <span className="ml-4 text-primary-600 font-semibold text-sm">View →</span>
                </div>
              </Link>
            ))
          ) : (
            <div className="px-6 py-12 text-center text-gray-500">
              No customers yet. Add your first customer to get started.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
