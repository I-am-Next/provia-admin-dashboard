import { CalendarDays } from "lucide-react";

export function DashboardWelcome() {
  return (
    <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.15em] text-[#4c9383]">
          Administration workspace
        </p>

        <h1 className="text-2xl font-semibold tracking-tight text-[#1c2d26] md:text-[30px]">
          Good evening
        </h1>

        <p className="mt-2 max-w-xl text-sm leading-6 text-[#77847c]">
          Here's an overview of your Provia platform operations and
          administrative activities.
        </p>
      </div>

      <div className="flex items-center gap-2 self-start rounded-lg border border-[#e5e9e3] bg-white px-3 py-2 text-sm text-[#53645a] sm:self-auto">
        <CalendarDays className="h-4 w-4 text-[#4c9383]" />
        <span>Platform overview</span>
      </div>
    </section>
  );
}
