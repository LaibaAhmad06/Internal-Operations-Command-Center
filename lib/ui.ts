import { SlaState } from "@/lib/normalize";

export function slaLabel(s: SlaState) {
  return { breached: "Breached", at_risk: "At Risk", safe: "Safe", resolved: "Resolved", unknown: "N/A" }[s] ?? s;
}

export function slaBadgeClass(s: SlaState) {
  return {
    breached: "bg-red-100 text-red-800 border-red-200",
    at_risk: "bg-amber-100 text-amber-800 border-amber-200",
    safe: "bg-green-100 text-green-700 border-green-200",
    resolved: "bg-gray-100 text-gray-500 border-gray-200",
    unknown: "bg-gray-100 text-gray-500 border-gray-200",
  }[s] ?? "bg-gray-100 text-gray-500";
}

export function priorityBadgeClass(p: string) {
  return {
    urgent: "bg-red-100 text-red-800 border-red-200",
    high: "bg-orange-100 text-orange-800 border-orange-200",
    medium: "bg-blue-100 text-blue-800 border-blue-200",
    low: "bg-gray-100 text-gray-600 border-gray-200",
  }[p] ?? "bg-gray-100 text-gray-600";
}

export function tierBadgeClass(t: string) {
  return {
    enterprise: "bg-violet-100 text-violet-800 border-violet-200",
    pro: "bg-teal-100 text-teal-800 border-teal-200",
    basic: "bg-gray-100 text-gray-600 border-gray-200",
  }[t] ?? "bg-gray-100 text-gray-600";
}

export function statusBadgeClass(s: string) {
  return {
    open: "bg-blue-50 text-blue-700 border-blue-200",
    in_progress: "bg-amber-50 text-amber-700 border-amber-200",
    resolved: "bg-green-50 text-green-700 border-green-200",
  }[s] ?? "bg-gray-100 text-gray-600";
}

export function fmtDate(d: Date | null): string {
  if (!d) return "—";
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
