"use client";

import { createContext, useContext, type ReactNode } from "react";

import type { AdminSessionResponse } from "@/api/types/auth.types";

interface AdminSessionContextValue {
  administrator: AdminSessionResponse;
  authorities: string[];
  hasPermission: (permission: string) => boolean;
  hasAnyPermission: (permissions: string[]) => boolean;
  hasAllPermissions: (permissions: string[]) => boolean;
}

const AdminSessionContext = createContext<AdminSessionContextValue | null>(
  null,
);

interface AdminSessionProviderProps {
  administrator: AdminSessionResponse;
  children: ReactNode;
}

export function AdminSessionProvider({
  administrator,
  children,
}: AdminSessionProviderProps) {
  const authorities = administrator.authorities ?? [];

  const value: AdminSessionContextValue = {
    administrator,
    authorities,

    hasPermission: (permission) => authorities.includes(permission),

    hasAnyPermission: (permissions) =>
      permissions.length === 0 ||
      permissions.some((permission) => authorities.includes(permission)),

    hasAllPermissions: (permissions) =>
      permissions.every((permission) => authorities.includes(permission)),
  };

  return (
    <AdminSessionContext.Provider value={value}>
      {children}
    </AdminSessionContext.Provider>
  );
}

export function useAdminSession() {
  const context = useContext(AdminSessionContext);

  if (!context) {
    throw new Error(
      "useAdminSession must be used inside AdminSessionProvider.",
    );
  }

  return context;
}
