"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  Search,
  Settings,
} from "lucide-react";

import { useAdminSession } from "@/features/auth/providers/admin-session-provider";

interface AdminHeaderProps {
  onMenuClick: () => void;
}

export function AdminHeader({ onMenuClick }: AdminHeaderProps) {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const { administrator } = useAdminSession();

  const initials = administrator.email.split("@")[0].slice(0, 1).toUpperCase();

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await fetch("/api/auth/logout", {
        method: "POST",
      });
    } finally {
      router.replace("/login");
      router.refresh();
      setLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-30 flex h-[82px] shrink-0 items-center justify-between border-b border-[#e1e6df] bg-white/95 px-5 backdrop-blur-xl md:px-8">
      <div className="flex min-w-0 items-center gap-5">
        <button
          type="button"
          aria-label="Open navigation"
          onClick={onMenuClick}
          className="rounded-lg p-2 text-[#315b4c] transition-colors hover:bg-[#edf1ec] lg:hidden"
        >
          <Menu className="h-5 w-5" strokeWidth={1.8} />
        </button>

        <div className="relative hidden w-[280px] md:block lg:w-[370px]">
          <Search className="absolute left-3.5 top-1/2 h-[17px] w-[17px] -translate-y-1/2 text-[#89958d]" />

          <input
            type="search"
            placeholder="Search anything..."
            aria-label="Search platform"
            className="h-[43px] w-full rounded-xl border border-[#e1e6df] bg-[#f7f8f5] pl-11 pr-4 text-[13px] text-[#182a23] outline-none transition-all placeholder:text-[#929d95] hover:border-[#cbd8ce] focus:border-[#438775] focus:bg-white focus:ring-4 focus:ring-[#438775]/10"
          />
        </div>

        <span className="text-sm font-semibold tracking-tight text-[#102d25] md:hidden">
          Provia Admin
        </span>
      </div>

      <div className="flex items-center gap-3 md:gap-5">
        <button
          type="button"
          aria-label="Notifications"
          className="group relative flex h-10 w-10 items-center justify-center rounded-xl text-[#53645a] transition-colors hover:bg-[#edf1ec] hover:text-[#102d25]"
        >
          <Bell className="h-[19px] w-[19px]" strokeWidth={1.8} />
        </button>

        <div className="hidden h-9 w-px bg-[#e5e9e3] sm:block" />

        <div className="group relative">
          <button
            type="button"
            aria-label="Administrator account menu"
            className="flex items-center gap-3 rounded-xl px-2 py-1.5 transition-colors hover:bg-[#f5f6f2]"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#dce8de] bg-[#e4ede6] text-sm font-bold text-[#173d32]">
              {initials}
            </div>

            <div className="hidden min-w-0 text-left sm:block">
              <p className="text-[13px] font-semibold text-[#263a30]">
                Administrator
              </p>
              <p className="mt-0.5 max-w-[180px] truncate text-[11px] text-[#89958d]">
                {administrator.email}
              </p>
            </div>

            <ChevronDown className="hidden h-4 w-4 text-[#89958d] sm:block" />
          </button>

          <div className="invisible absolute right-0 top-full z-50 mt-2 w-52 translate-y-1 rounded-xl border border-[#e1e6df] bg-white p-1.5 opacity-0 shadow-xl transition-all group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
            <button
              type="button"
              disabled={loggingOut}
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-red-600 transition-colors hover:bg-red-50 disabled:opacity-50"
            >
              <LogOut className="h-4 w-4" />
              {loggingOut ? "Signing out..." : "Sign out"}
            </button>
          </div>
        </div>

        <button
          type="button"
          aria-label="Settings"
          className="hidden h-10 w-10 items-center justify-center rounded-xl text-[#64756b] transition-colors hover:bg-[#edf1ec] hover:text-[#102d25] xl:flex"
        >
          <Settings className="h-[18px] w-[18px]" strokeWidth={1.8} />
        </button>
      </div>
    </header>
  );
}
