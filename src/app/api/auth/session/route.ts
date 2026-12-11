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

export async function GET() {
  const { accessToken, refreshToken } = await getAuthCookies();

  if (!accessToken && !refreshToken) {
    return NextResponse.json({
      authenticated: false,
    });
  }

  // First try the current access token.
  if (accessToken) {
    try {
      const administrator = await getCurrentAdministrator(accessToken);

      return NextResponse.json({
        authenticated: true,
        administrator,
      });
    } catch (error) {
      if (!(error instanceof AuthServiceError)) {
        return NextResponse.json(
          {
            authenticated: false,
            message: "Unable to validate administrator session.",
          },
          { status: 500 },
        );
      }

      // A 403 means the token was understood but access was denied.
      // Do not attempt to revive a suspended or unauthorized account.
      if (error.status === 403) {
        await clearAuthCookies();

        return NextResponse.json({
          authenticated: false,
        });
      }

      // Only an expired/invalid access token should trigger refresh.
      if (error.status !== 401) {
        return NextResponse.json(
          {
            authenticated: false,
            message: error.message,
          },
          { status: error.status },
        );
      }
    }
  }

  // No access token, or the access token was rejected.
  if (!refreshToken) {
    await clearAuthCookies();

    return NextResponse.json({
      authenticated: false,
    });
  }

  try {
    const tokens = await refreshAuthTokens(refreshToken);

    const administrator = await getCurrentAdministrator(tokens.accessToken);

    // Update cookies only after administrator verification.
    await setAuthCookies(tokens);

    return NextResponse.json({
      authenticated: true,
      administrator,
    });
  } catch (error) {
    const status = error instanceof AuthServiceError ? error.status : 500;

    if (status === 400 || status === 401 || status === 403) {
      await clearAuthCookies();

      return NextResponse.json({
        authenticated: false,
      });
    }

    // A temporary infrastructure failure is not proof
    // that the administrator's session is invalid.
    return NextResponse.json(
      {
        authenticated: false,
        message:
          error instanceof AuthServiceError
            ? error.message
            : "Unable to validate administrator session.",
      },
      { status },
    );
  }
}
