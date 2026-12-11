import { NextRequest, NextResponse } from "next/server";

import type { LoginRequest } from "@/api/types/auth.types";
import {
  AuthServiceError,
  getCurrentAdministrator,
  loginWithAuthService,
} from "@/lib/server/auth-service";
import { setAuthCookies } from "@/lib/server/auth-cookies";

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json().catch(() => null);

    if (
      !body ||
      typeof body !== "object" ||
      !("email" in body) ||
      !("password" in body) ||
      typeof body.email !== "string" ||
      typeof body.password !== "string" ||
      !body.email.trim() ||
      !body.password
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Valid email and password are required.",
        },
        { status: 400 },
      );
    }

    const credentials: LoginRequest = {
      email: body.email.trim(),
      password: body.password,
    };

    // Step 1: Authenticate credentials with Auth Service.
    const tokens = await loginWithAuthService(credentials);

    // Step 2: Verify administrator access with Admin Service.
    // Cookies are not issued until this check succeeds.
    const administrator = await getCurrentAdministrator(tokens.accessToken);

    // Step 3: Create the browser session only after verification.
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

    const message =
      error instanceof AuthServiceError
        ? error.message
        : "Unable to complete administrator login.";

    return NextResponse.json(
      {
        success: false,
        message,
      },
      { status },
    );
  }
}
