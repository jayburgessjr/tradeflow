import { requireActiveTenant } from "@/lib/server-utils";
import { db } from "@/lib/db";
import { MessageSquare, Mail, Smartphone } from "lucide-react";
import { MessageChannel } from "@prisma/client";

async function getAutomations(tenantId: string) {
  return await db.automationRule.findMany({
    where: { tenantId },
    include: { template: true },
    orderBy: { trigger: "asc" },
  });
}

export default async function AutomationsPage() {
  const tenant = await requireActiveTenant();
  const automations = await getAutomations(tenant.id);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Automations</h1>
          <p className="text-gray-600 mt-1">Automated messaging for leads and jobs</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="divide-y divide-gray-200">
          {automations.map((automation) => (
            <div key={automation.id} className="px-6 py-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-semibold text-gray-900">{automation.name}</h3>
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${
                        automation.active
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {automation.active ? "Active" : "Inactive"}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <span className="font-medium">Trigger:</span>
                      <span className="capitalize">
                        {automation.trigger.toLowerCase().replace(/_/g, " ")}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      {automation.channel === MessageChannel.SMS && (
                        <>
                          <Smartphone className="w-4 h-4" />
                          <span>SMS</span>
                        </>
                      )}
                      {automation.channel === MessageChannel.EMAIL && (
                        <>
                          <Mail className="w-4 h-4" />
                          <span>Email</span>
                        </>
                      )}
                      {automation.channel === MessageChannel.BOTH && (
                        <>
                          <MessageSquare className="w-4 h-4" />
                          <span>SMS & Email</span>
                        </>
                      )}
                    </div>

                    {automation.template && (
                      <div className="mt-3 p-3 bg-gray-50 rounded text-sm text-gray-700 border border-gray-200">
                        <div className="font-medium text-gray-900 mb-1">
                          {automation.template.name}
                        </div>
                        <div className="text-xs text-gray-600 line-clamp-2">
                          {automation.template.body}
                        </div>
                      </div>
                    )}

                    {automation.delayMinutes !== null && automation.delayMinutes > 0 && (
                      <div className="text-xs text-gray-500">
                        Delay: {automation.delayMinutes} minutes
                      </div>
                    )}
                    {automation.delayDays !== null && automation.delayDays > 0 && (
                      <div className="text-xs text-gray-500">
                        Delay: {automation.delayDays} days
                      </div>
                    )}
                  </div>
                </div>

                <button className="ml-4 text-primary-600 hover:text-primary-700 text-sm font-semibold">
                  Edit
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="font-semibold text-blue-900 mb-2">How Automations Work</h3>
        <p className="text-sm text-blue-800">
          Automations send automatic SMS and email messages when specific events occur (like when a
          new lead is created or a job is scheduled). You can customize the message templates and
          timing for each automation.
        </p>
        <p className="text-sm text-blue-700 mt-2">
          <strong>Note:</strong> Make sure you've configured your Twilio and email settings in{" "}
          <a href="/app/settings" className="underline hover:text-blue-900">
            Settings
          </a>{" "}
          for automations to work.
        </p>
      </div>
    </div>
  );
}
