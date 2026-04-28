"use client";
import { useStore } from "@/lib/store";

export function TopBar() {
  const { state } = useStore();
  const { tickets } = state;

  const breached = tickets.filter((t) => t.slaState === "breached").length;
  const atRisk = tickets.filter((t) => t.slaState === "at_risk").length;
  const unassigned = tickets.filter((t) => !t.assignedTo && t.status !== "resolved").length;

  return (
    <header className="bg-white border-b border-gray-200 px-5 py-3 flex items-center gap-3 shrink-0">
      <h1 className="text-sm font-semibold text-gray-800 tracking-tight">Operations Command Center</h1>
      <span className="text-xs bg-gray-100 text-gray-500 px-2.5 py-0.5 rounded-full">{tickets.length} tickets</span>
      <div className="ml-auto flex items-center gap-2">
        {breached > 0 && (
          <span className="text-xs bg-red-100 text-red-700 border border-red-200 px-2.5 py-0.5 rounded-full font-medium">
            {breached} breached
          </span>
        )}
        {atRisk > 0 && (
          <span className="text-xs bg-amber-100 text-amber-700 border border-amber-200 px-2.5 py-0.5 rounded-full font-medium">
            {atRisk} at risk
          </span>
        )}
        {unassigned > 0 && (
          <span className="text-xs bg-red-50 text-red-500 border border-red-100 px-2.5 py-0.5 rounded-full">
            {unassigned} unassigned
          </span>
        )}
      </div>
    </header>
  );
}
