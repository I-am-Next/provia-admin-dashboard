import { NextResponse } from "next/server";

import { clearAuthCookies, getAuthCookies } from "@/lib/server/auth-cookies";

import {
  AuthServiceError,
  logoutFromAuthService,
} from "@/lib/server/auth-service";

export async function POST() {
  const { refreshToken } = await getAuthCookies();

  let remoteRevocationConfirmed = false;
  let message = "Administrator session cleared.";

  try {
    if (refreshToken) {
      await logoutFromAuthService(refreshToken);
      remoteRevocationConfirmed = true;
    }
  } catch (error) {
    // Local logout must still succeed if Auth Service is unavailable.
    message =
      error instanceof AuthServiceError
        ? "Local session cleared, but remote token revocation could not be confirmed."
        : "Local session cleared, but remote token revocation failed.";
  } finally {
    await clearAuthCookies();
  }

  return NextResponse.json({
    success: true,
    message,
    remoteRevocationConfirmed,
  });
}
