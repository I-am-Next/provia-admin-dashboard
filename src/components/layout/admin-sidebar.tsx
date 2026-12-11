"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  Activity,
  BookOpen,
  BriefcaseBusiness,
  ChevronRight,
  ClipboardCheck,
  LayoutDashboard,
  ShieldCheck,
  UserCog,
  Users,
  X,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

import { useAdminSession } from "@/features/auth/providers/admin-session-provider";
import {
  ADMIN_PERMISSIONS,
  type AdminPermission,
} from "@/lib/authorization/admin-permissions";

interface NavigationItem {
  label: string;
  href: string;
  icon: LucideIcon;
  permissions: AdminPermission[];
}

interface NavigationGroup {
  label: string;
  items: NavigationItem[];
}

interface AdminSidebarProps {
  open: boolean;
  onClose: () => void;
}

const navigationGroups: NavigationGroup[] = [
  {
    label: "WORKSPACE",
    items: [
      {
        label: "Overview",
        href: "/",
        icon: LayoutDashboard,
        permissions: [],
      },
    ],
  },
  {
    label: "MANAGEMENT",
    items: [
      {
        label: "Administrators",
        href: "/administrators",
        icon: UserCog,
        permissions: [ADMIN_PERMISSIONS.ADMIN_READ],
      },
      {
        label: "Users",
        href: "/users",
        icon: Users,
        permissions: [ADMIN_PERMISSIONS.USER_READ],
      },
      {
        label: "Providers",
        href: "/providers",
        icon: BriefcaseBusiness,
        permissions: [ADMIN_PERMISSIONS.PROVIDER_READ],
      },
    ],
  },
  {
    label: "OPERATIONS",
    items: [
      {
        label: "Verifications",
        href: "/verifications",
        icon: ShieldCheck,
        permissions: [ADMIN_PERMISSIONS.PROVIDER_VERIFY],
      },
      {
        label: "Skill assessments",
        href: "/skill-assessments",
        icon: ClipboardCheck,
        permissions: [ADMIN_PERMISSIONS.PROVIDER_READ],
      },
      {
        label: "Catalogue",
        href: "/catalogue",
        icon: BookOpen,
        permissions: [ADMIN_PERMISSIONS.CATALOG_READ],
      },
      {
        label: "Audit logs",
        href: "/audit",
        icon: Activity,
        permissions: [ADMIN_PERMISSIONS.AUDIT_READ],
      },
    ],
  },
];

export function AdminSidebar({ open, onClose }: AdminSidebarProps) {
  const pathname = usePathname();
  const { administrator, hasAnyPermission } = useAdminSession();

  const visibleGroups = navigationGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => hasAnyPermission(item.permissions)),
    }))
    .filter((group) => group.items.length > 0);

  const initials = administrator.email.split("@")[0].slice(0, 1).toUpperCase();

  return (
    <>
      {/* Mobile backdrop */}
      <button
        type="button"
        aria-label="Close navigation"
        onClick={onClose}
        className={`
          fixed inset-0 z-40 bg-[#081b15]/60 backdrop-blur-[2px]
          transition-[opacity,visibility] duration-500
          ease-[cubic-bezier(0.22,1,0.36,1)]
          lg:hidden
          ${
            open
              ? "visible opacity-100"
              : "invisible opacity-0 pointer-events-none"
          }
        `}
      />

      <aside
        aria-label="Main navigation"
        className={`
          fixed inset-y-0 left-0 z-50
          flex h-dvh w-[270px] shrink-0 flex-col
          overflow-hidden
          border-r border-white/[0.06]
          bg-[#102d25] text-white
          shadow-[8px_0_30px_rgba(8,27,21,0.08)]
          transform-gpu
          transition-transform duration-500
          ease-[cubic-bezier(0.22,1,0.36,1)]
          will-change-transform
          motion-reduce:transition-none
          lg:static lg:translate-x-0 lg:shadow-none
          ${open ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        {/* Brand */}
        <div className="flex h-[82px] shrink-0 items-center justify-between border-b border-white/[0.08] px-6">
          <Link
            href="/"
            onClick={onClose}
            className="group flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#dce9dd] text-lg font-bold text-[#102d25] shadow-sm transition-transform duration-300 group-hover:scale-105">
              P
            </div>

            <div className="space-y-0.5">
              <p className="text-[19px] font-bold tracking-[0.04em] text-white">
                PROVIA
              </p>
              <p className="text-[9px] font-semibold tracking-[0.24em] text-[#a9c4b5]">
                ADMINISTRATION
              </p>
            </div>
          </Link>

          <button
            type="button"
            aria-label="Close sidebar"
            onClick={onClose}
            className="rounded-lg p-2 text-[#a9c4b5] transition-colors duration-200 hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="admin-sidebar-navigation min-h-0 flex-1 space-y-8 overflow-x-hidden overflow-y-auto overscroll-contain px-4 py-8">
          {visibleGroups.map((group) => (
            <div key={group.label}>
              <div className="mb-3 flex items-center justify-between px-3">
                <p className="text-[10px] font-bold tracking-[0.19em] text-[#91ae9f]">
                  {group.label}
                </p>

                <div className="h-px w-5 bg-white/[0.08]" />
              </div>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const isActive =
                    item.href === "/"
                      ? pathname === "/"
                      : pathname === item.href ||
                        pathname.startsWith(`${item.href}/`);

                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onClose}
                      aria-current={isActive ? "page" : undefined}
                      className={`
                        group relative flex min-h-[46px]
                        items-center gap-3 rounded-lg
                        px-3.5 py-3 text-[13px] font-medium
                        transition-colors duration-300 ease-out
                        ${
                          isActive
                            ? "bg-[#254d3e] text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.04)]"
                            : "text-[#c4d5ca] hover:bg-[#1b4034] hover:text-white"
                        }
                      `}
                    >
                      {isActive && (
                        <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-[#8fc2a4]" />
                      )}

                      <Icon
                        className={`
                          h-[18px] w-[18px] shrink-0
                          transition-colors duration-300
                          ${
                            isActive
                              ? "text-[#c0dfca]"
                              : "text-[#9db9a9] group-hover:text-white"
                          }
                        `}
                        strokeWidth={1.8}
                      />

                      <span className="flex-1">{item.label}</span>

                      {isActive && (
                        <ChevronRight
                          className="h-3.5 w-3.5 text-[#a9cdb7]"
                          strokeWidth={2}
                        />
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Administrator profile */}
        <div className="shrink-0 border-t border-white/[0.08] bg-[#102d25] p-4">
          <div className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.04] p-3 transition-colors duration-300 hover:bg-white/[0.07]">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#dce9dd] text-sm font-bold text-[#102d25]">
              {initials}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-white">
                Administrator
              </p>

              <p className="mt-0.5 truncate text-[11px] text-[#9db5a7]">
                {administrator.email}
              </p>
            </div>

            <div className="h-2 w-2 rounded-full bg-[#67b78b] shadow-[0_0_8px_rgba(103,183,139,0.5)]" />
          </div>

          <p className="mt-4 text-center text-[10px] tracking-wide text-[#779587]">
            PROVIA ADMIN · CONTROL CENTER
          </p>
        </div>
      </aside>
    </>
  );
}
