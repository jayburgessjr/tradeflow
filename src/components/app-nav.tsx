"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  Users,
  Calendar,
  MessageSquare,
  Settings,
  LogOut,
  Briefcase,
  TrendingUp
} from "lucide-react";
import { Tenant, User, UserRole } from "@prisma/client";

interface AppNavProps {
  user: User;
  tenant: Tenant;
}

const navigation = [
  { name: "Dashboard", href: "/app/dashboard", icon: LayoutDashboard },
  { name: "Leads", href: "/app/leads", icon: TrendingUp },
  { name: "Customers", href: "/app/customers", icon: Users },
  { name: "Jobs", href: "/app/jobs", icon: Calendar },
  { name: "Services", href: "/app/services", icon: Briefcase },
  { name: "Automations", href: "/app/automations", icon: MessageSquare },
  { name: "Settings", href: "/app/settings", icon: Settings },
];

export function AppNav({ user, tenant }: AppNavProps) {
  const pathname = usePathname();

  return (
    <>
      {/* Mobile header */}
      <div className="lg:hidden bg-white border-b border-gray-200 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="text-xl font-bold text-primary-600">TradeFlow OS</div>
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            className="text-gray-600 hover:text-gray-900"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:w-64 lg:flex-col">
        <div className="flex grow flex-col gap-y-5 overflow-y-auto bg-white border-r border-gray-200 px-6 pb-4">
          <div className="flex h-16 shrink-0 items-center border-b border-gray-200">
            <span className="text-xl font-bold text-primary-600">TradeFlow OS</span>
          </div>

          {/* Tenant info */}
          <div className="pb-4 border-b border-gray-200">
            <div className="text-sm font-semibold text-gray-900">{tenant.name}</div>
            <div className="text-xs text-gray-500">{user.name}</div>
            {user.role === UserRole.SUPER_ADMIN && (
              <Link
                href="/admin"
                className="text-xs text-primary-600 hover:text-primary-700 mt-1 block"
              >
                → Admin Panel
              </Link>
            )}
          </div>

          {/* Navigation */}
          <nav className="flex flex-1 flex-col">
            <ul role="list" className="flex flex-1 flex-col gap-y-7">
              <li>
                <ul role="list" className="-mx-2 space-y-1">
                  {navigation.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                      <li key={item.name}>
                        <Link
                          href={item.href}
                          className={`group flex gap-x-3 rounded-md p-2 text-sm leading-6 font-semibold ${
                            isActive
                              ? "bg-primary-50 text-primary-600"
                              : "text-gray-700 hover:text-primary-600 hover:bg-gray-50"
                          }`}
                        >
                          <item.icon className="h-5 w-5 shrink-0" />
                          {item.name}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </li>
              <li className="mt-auto">
                <button
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="group -mx-2 flex w-full gap-x-3 rounded-md p-2 text-sm font-semibold leading-6 text-gray-700 hover:bg-gray-50 hover:text-primary-600"
                >
                  <LogOut className="h-5 w-5 shrink-0" />
                  Sign out
                </button>
              </li>
            </ul>
          </nav>

          {/* Trial/Subscription status */}
          {tenant.status === "TRIAL" && tenant.trialEndsAt && (
            <div className="rounded-lg bg-yellow-50 p-3 border border-yellow-200">
              <p className="text-xs font-medium text-yellow-800">
                Trial ends{" "}
                {new Date(tenant.trialEndsAt).toLocaleDateString()}
              </p>
              <Link
                href="/app/settings/billing"
                className="text-xs text-yellow-700 hover:text-yellow-800 underline"
              >
                Subscribe now
              </Link>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
