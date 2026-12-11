"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { LoaderCircle, RefreshCw, ShieldAlert } from "lucide-react";

import { authService } from "@/api/services/auth.service";
import { AdminSessionProvider } from "@/features/auth/providers/admin-session-provider";

interface AdminSessionGateProps {
  children: React.ReactNode;
}

export function AdminSessionGate({ children }: AdminSessionGateProps) {
  const router = useRouter();

  const {
    data: session,
    error,
    isPending,
    isError,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["admin-session"],
    queryFn: authService.getSession,
    staleTime: 0,
    retry: false,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (session && !session.authenticated) {
      router.replace("/login");
      router.refresh();
    }
  }, [session, router]);

  if (isPending || (session && !session.authenticated)) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f5f5f0]">
        <div className="flex flex-col items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e4ede6]">
            <LoaderCircle className="h-6 w-6 animate-spin text-[#173d32]" />
          </div>

          <div className="text-center">
            <p className="text-sm font-semibold text-[#173d32]">
              Verifying administrator session
            </p>

            <p className="mt-1 text-xs text-[#89958d]">
              Securing your Provia workspace...
            </p>
          </div>
        </div>
      </main>
    );
  }

  if (isError) {
    const errorMessage =
      error instanceof Error
        ? error.message
        : "Unable to verify your administrator session.";

    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f5f5f0] px-5">
        <div className="w-full max-w-md rounded-2xl border border-[#e1e6df] bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50">
            <ShieldAlert className="h-6 w-6 text-amber-700" />
          </div>

          <h1 className="mt-5 text-lg font-semibold text-[#173d32]">
            Unable to verify your session
          </h1>

          <p className="mt-2 text-sm leading-6 text-[#77847c]">
            {errorMessage}
          </p>

          <p className="mt-2 text-xs leading-5 text-[#89958d]">
            Your session has not been cleared. This may be a temporary
            connection problem.
          </p>

          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#102d25] px-5 text-sm font-semibold text-white transition hover:bg-[#1b4034] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
            />

            {isFetching ? "Checking..." : "Try again"}
          </button>
        </div>
      </main>
    );
  }

  if (!session?.authenticated || !session.administrator) {
    return null;
  }

  return (
    <AdminSessionProvider administrator={session.administrator}>
      {children}
    </AdminSessionProvider>
  );
}
