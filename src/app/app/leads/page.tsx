import { requireActiveTenant } from "@/lib/server-utils";
import { db } from "@/lib/db";
import { LeadsKanban } from "@/components/leads-kanban";
import { Plus } from "lucide-react";
import Link from "next/link";

async function getLeads(tenantId: string) {
  return await db.lead.findMany({
    where: { tenantId },
    include: { customer: true },
    orderBy: { createdAt: "desc" },
  });
}

export default async function LeadsPage() {
  const tenant = await requireActiveTenant();
  const leads = await getLeads(tenant.id);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Leads</h1>
          <p className="text-gray-600 mt-1">Manage your lead pipeline</p>
        </div>
        <Link
          href="/app/leads/new"
          className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Add Lead
        </Link>
      </div>

      <LeadsKanban leads={leads} tenantSlug={tenant.slug} />
    </div>
  );
}
