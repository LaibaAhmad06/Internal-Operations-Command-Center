"use client";
import { useStore, Filters, SortOption } from "@/lib/store";

export function FilterBar({ count }: { count: number }) {
  const { state, dispatch } = useStore();
  const { filters, sort } = state;

  const set = (key: keyof Filters, value: string) =>
    dispatch({ type: "SET_FILTER", key, value });

  return (
    <div className="bg-white border-b border-gray-200 px-4 py-2.5 flex flex-wrap items-center gap-2 shrink-0">
      <select value={filters.status} onChange={(e) => set("status", e.target.value)} className="select-sm">
        <option value="">All status</option>
        <option value="open">Open</option>
        <option value="in_progress">In Progress</option>
        <option value="resolved">Resolved</option>
      </select>

      <select value={filters.tier} onChange={(e) => set("tier", e.target.value)} className="select-sm">
        <option value="">All tiers</option>
        <option value="enterprise">Enterprise</option>
        <option value="pro">Pro</option>
        <option value="basic">Basic</option>
      </select>

      <select value={filters.issueType} onChange={(e) => set("issueType", e.target.value)} className="select-sm">
        <option value="">All types</option>
        <option value="technical">Technical</option>
        <option value="billing">Billing</option>
        <option value="integration">Integration</option>
        <option value="onboarding">Onboarding</option>
      </select>

      <select value={filters.assignment} onChange={(e) => set("assignment", e.target.value)} className="select-sm">
        <option value="">Any assignment</option>
        <option value="assigned">Assigned</option>
        <option value="unassigned">Unassigned</option>
      </select>

      <select value={filters.sla} onChange={(e) => set("sla", e.target.value)} className="select-sm">
        <option value="">All SLA</option>
        <option value="breached">Breached</option>
        <option value="at_risk">At Risk</option>
        <option value="safe">Safe</option>
      </select>

      <div className="flex items-center gap-1.5 ml-2">
        <span className="text-xs text-gray-400">Sort:</span>
        <select value={sort} onChange={(e) => dispatch({ type: "SET_SORT", sort: e.target.value as SortOption })} className="select-sm">
          <option value="escalation_desc">Escalation score</option>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="sla_urgency">SLA urgency</option>
        </select>
      </div>

      <button
        onClick={() => dispatch({ type: "CLEAR_FILTERS" })}
        className="ml-auto text-xs text-gray-400 hover:text-gray-700 px-2 py-1 rounded hover:bg-gray-100 transition-colors"
      >
        Reset
      </button>

      <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded-full">{count} shown</span>
    </div>
  );
}
