import { requireUser, requireActiveTenant } from "@/lib/server-utils";
import { Building, User, CreditCard, Zap } from "lucide-react";
import Link from "next/link";

export default async function SettingsPage() {
  const user = await requireUser();
  const tenant = await requireActiveTenant();

  const settingsSections = [
    {
      title: "Business Profile",
      description: "Manage your business information and branding",
      icon: Building,
      href: "/app/settings/business",
    },
    {
      title: "Team & Users",
      description: "Manage staff members and permissions",
      icon: User,
      href: "/app/settings/team",
    },
    {
      title: "Billing & Subscription",
      description: "Manage your plan and payment method",
      icon: CreditCard,
      href: "/app/settings/billing",
    },
    {
      title: "Integrations",
      description: "Configure Twilio, email, and other integrations",
      icon: Zap,
      href: "/app/settings/integrations",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-600 mt-1">Manage your account and preferences</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {settingsSections.map((section) => (
          <Link
            key={section.href}
            href={section.href}
            className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
          >
            <div className="flex items-start gap-4">
              <div className="bg-primary-100 rounded-lg p-3">
                <section.icon className="w-6 h-6 text-primary-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-1">{section.title}</h3>
                <p className="text-sm text-gray-600">{section.description}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Account Info */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Account Information</h2>
        <dl className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="text-gray-600">Business Name</dt>
            <dd className="font-semibold text-gray-900 mt-1">{tenant.name}</dd>
          </div>
          <div>
            <dt className="text-gray-600">Account Email</dt>
            <dd className="font-semibold text-gray-900 mt-1">{user.email}</dd>
          </div>
          <div>
            <dt className="text-gray-600">Industry</dt>
            <dd className="font-semibold text-gray-900 mt-1 capitalize">
              {tenant.industry.toLowerCase()}
            </dd>
          </div>
          <div>
            <dt className="text-gray-600">Status</dt>
            <dd className="font-semibold text-gray-900 mt-1 capitalize">
              {tenant.status.toLowerCase()}
              {tenant.status === "TRIAL" && tenant.trialEndsAt && (
                <span className="text-yellow-600 ml-2">
                  (ends {new Date(tenant.trialEndsAt).toLocaleDateString()})
                </span>
              )}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
