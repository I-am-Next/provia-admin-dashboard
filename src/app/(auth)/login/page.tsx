import { ShieldCheck } from "lucide-react";
import { LoginForm } from "@/features/auth/components/login-form";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f3f3ed] px-5 py-12">
      <div className="grid w-full max-w-[1000px] overflow-hidden rounded-2xl border border-[#e1e6df] bg-white shadow-[0_20px_70px_rgba(16,45,37,0.08)] lg:grid-cols-2">
        <section className="relative hidden flex-col justify-between overflow-hidden bg-[#102d25] p-10 text-white lg:flex">
          <div className="relative z-10 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#dce9dd] text-lg font-bold text-[#102d25]">
              P
            </div>

            <div>
              <p className="text-xl font-bold tracking-wide">PROVIA</p>
              <p className="text-[10px] tracking-[0.2em] text-[#b8cfc0]">
                ADMINISTRATION
              </p>
            </div>
          </div>

          <div className="relative z-10 max-w-sm">
            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.07]">
              <ShieldCheck className="h-7 w-7 text-[#b7d8c2]" />
            </div>

            <h1 className="text-3xl font-semibold leading-tight tracking-tight">
              One workspace.
              <br />
              Complete oversight.
            </h1>

            <p className="mt-5 text-sm leading-7 text-[#c0d1c7]">
              Manage platform operations, administrator access, provider
              verification and catalogue governance from one secure workspace.
            </p>
          </div>

          <p className="relative z-10 text-xs text-[#91ae9f]">
            PROVIA ADMIN · SECURE CONTROL CENTER
          </p>

          <div className="absolute -bottom-36 -right-28 h-[380px] w-[380px] rounded-full border border-white/[0.07]" />
          <div className="absolute -bottom-24 -right-16 h-[260px] w-[260px] rounded-full border border-white/[0.07]" />
        </section>

        <section className="flex flex-col justify-center px-7 py-12 sm:px-12 lg:px-14">
          <div className="mb-9 lg:hidden">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#102d25] text-lg font-bold text-white">
                P
              </div>

              <div>
                <p className="text-xl font-bold text-[#102d25]">PROVIA</p>
                <p className="text-[10px] tracking-[0.2em] text-[#77847c]">
                  ADMINISTRATION
                </p>
              </div>
            </div>
          </div>

          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#438775]">
            Administrator access
          </p>

          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#182a23]">
            Welcome back
          </h2>

          <p className="mt-3 text-sm leading-6 text-[#77847c]">
            Sign in with your administrator credentials to continue to the
            Provia workspace.
          </p>

          <div className="mt-9">
            <LoginForm />
          </div>

          <div className="mt-9 border-t border-[#e8ece6] pt-5">
            <p className="text-center text-[11px] leading-5 text-[#89958d]">
              Your session is protected using secure, HTTP-only cookies.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
