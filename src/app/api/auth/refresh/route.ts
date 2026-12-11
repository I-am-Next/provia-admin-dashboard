import { NextResponse } from "next/server";

import {
  clearAuthCookies,
  getAuthCookies,
  setAuthCookies,
} from "@/lib/server/auth-cookies";

import {
  AuthServiceError,
  getCurrentAdministrator,
  refreshAuthTokens,
} from "@/lib/server/auth-service";

export async function POST() {
  const { refreshToken } = await getAuthCookies();

  if (!refreshToken) {
    await clearAuthCookies();

    return NextResponse.json(
      {
        success: false,
        message: "Your refresh session has expired. Please sign in again.",
      },
      { status: 401 },
    );
  }

  try {
    // Step 1: Ask Auth Service to rotate the tokens.
    const tokens = await refreshAuthTokens(refreshToken);

    // Step 2: Verify that the new access token still belongs
    // to an active administrator.
    const administrator = await getCurrentAdministrator(tokens.accessToken);

    // Step 3: Only store the rotated tokens after verification.
    await setAuthCookies(tokens);

    return NextResponse.json({
      success: true,
      data: {
        authenticated: true,
        administrator,
      },
    });
  } catch (error) {
    const status = error instanceof AuthServiceError ? error.status : 500;

    const isAuthenticationFailure =
      status === 400 || status === 401 || status === 403;

    if (isAuthenticationFailure) {
      await clearAuthCookies();
    }

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof AuthServiceError
            ? error.message
            : "Unable to refresh administrator session.",
      },
      { status },
    );
  }
}
