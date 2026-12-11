"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from "lucide-react";

import {
  loginSchema,
  type LoginFormValues,
} from "@/features/auth/schemas/login.schema";
import { useLogin } from "@/features/auth/hooks/use-login";
import { ApiError } from "@/api/types/api-error";

export function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);

  const { login, isLoading, error, reset } = useLogin();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: LoginFormValues) {
    reset();

    try {
      await login(values);
    } catch {
      // The mutation exposes the normalized error below.
    }
  }

  const errorMessage =
    error instanceof ApiError
      ? error.message
      : error instanceof Error
        ? error.message
        : null;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {errorMessage && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {errorMessage}
        </div>
      )}

      <div className="space-y-2">
        <label htmlFor="email" className="text-sm font-semibold text-[#263a30]">
          Email address
        </label>

        <div className="relative">
          <Mail className="absolute left-3.5 top-1/2 h-[17px] w-[17px] -translate-y-1/2 text-[#89958d]" />

          <input
            id="email"
            type="email"
            autoComplete="username"
            placeholder="admin@provia.com"
            {...register("email")}
            onChange={(event) => {
              register("email").onChange(event);
              if (error) reset();
            }}
            className="h-12 w-full rounded-xl border border-[#e1e6df] bg-[#f8faf7] pl-11 pr-4 text-sm text-[#182a23] outline-none transition focus:border-[#438775] focus:bg-white focus:ring-4 focus:ring-[#438775]/10"
          />
        </div>

        {errors.email && (
          <p className="text-xs text-red-600">{errors.email.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <label
          htmlFor="password"
          className="text-sm font-semibold text-[#263a30]"
        >
          Password
        </label>

        <div className="relative">
          <LockKeyhole className="absolute left-3.5 top-1/2 h-[17px] w-[17px] -translate-y-1/2 text-[#89958d]" />

          <input
            id="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter your password"
            {...register("password")}
            className="h-12 w-full rounded-xl border border-[#e1e6df] bg-[#f8faf7] pl-11 pr-12 text-sm text-[#182a23] outline-none transition focus:border-[#438775] focus:bg-white focus:ring-4 focus:ring-[#438775]/10"
          />

          <button
            type="button"
            aria-label={showPassword ? "Hide password" : "Show password"}
            onClick={() => setShowPassword((current) => !current)}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#89958d] transition hover:text-[#173d32]"
          >
            {showPassword ? (
              <EyeOff className="h-[18px] w-[18px]" />
            ) : (
              <Eye className="h-[18px] w-[18px]" />
            )}
          </button>
        </div>

        {errors.password && (
          <p className="text-xs text-red-600">{errors.password.message}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#102d25] px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1b4034] disabled:cursor-not-allowed disabled:opacity-60"
      >
        <ShieldCheck className="h-[17px] w-[17px]" />

        {isLoading ? "Signing in..." : "Sign in to workspace"}
      </button>

      <p className="text-center text-xs leading-5 text-[#89958d]">
        Authorized Provia administrators only.
      </p>
    </form>
  );
}
