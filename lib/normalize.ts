import rawTickets from "@/data/tickets.json";
import rawAgents from "@/data/agents.json";
import rawSlaRules from "@/data/sla_rules.json";

export type SlaState = "breached" | "at_risk" | "safe" | "resolved" | "unknown";
export type Priority = "urgent" | "high" | "medium" | "low";
export type CustomerTier = "enterprise" | "pro" | "basic";

export interface Ticket {
  id: string;
  title: string;
  customerName: string;
  customerTier: CustomerTier;
  status: "open" | "in_progress" | "resolved";
  priority: Priority;
  createdAt: Date | null;
  lastUpdatedAt: Date | null;
  assignedTo: string | null;
  channel: string;
  issueType: string;
  description: string;
  slaState: SlaState;
  escalationScore: number;
  slaAllowedHours: number | null;
  slaElapsedHours: number | null;
}

export interface Agent {
  name: string;
  team: string;
  activeTickets: number;
}

export interface SlaRule {
  customerTier: CustomerTier;
  priority: Priority;
  hours: number;
}

function normalizeStr(s: unknown): string {
  if (typeof s !== "string") return "";
  return s.trim().replace(/\s+/g, " ");
}

function normalizeCase(s: unknown): string {
  return normalizeStr(s).toLowerCase();
}

function parseDate(s: unknown): Date | null {
  if (!s || typeof s !== "string") return null;
  const trimmed = s.trim();
  if (!trimmed) return null;

  // ISO-like: 2026-03-05T08:20:00Z
  if (/^\d{4}-\d{2}-\d{2}T/.test(trimmed)) {
    const d = new Date(trimmed);
    return isNaN(d.getTime()) ? null : d;
  }

  // Slash format: 2026/03/04 10:30:00
  if (/^\d{4}\/\d{2}\/\d{2}/.test(trimmed)) {
    const d = new Date(trimmed.replace(/\//g, "-"));
    return isNaN(d.getTime()) ? null : d;
  }

  // DD-MM-YYYY HH:MM
  const dmMatch = trimmed.match(/^(\d{2})-(\d{2})-(\d{4})\s+(\d{2}):(\d{2})/);
  if (dmMatch) {
    const d = new Date(
      `${dmMatch[3]}-${dmMatch[1]}-${dmMatch[2]}T${dmMatch[4]}:${dmMatch[5]}:00Z`
    );
    return isNaN(d.getTime()) ? null : d;
  }

  return null;
}

const slaRules: SlaRule[] = (rawSlaRules as SlaRule[]).map((r) => ({
  customerTier: normalizeCase(r.customerTier) as CustomerTier,
  priority: normalizeCase(r.priority) as Priority,
  hours: r.hours,
}));

function getSlaRule(tier: CustomerTier, priority: Priority): SlaRule | null {
  return slaRules.find((r) => r.customerTier === tier && r.priority === priority) ?? null;
}

const NOW = new Date("2026-04-28T12:00:00Z");

function computeSlaState(
  status: string,
  tier: CustomerTier,
  priority: Priority,
  createdAt: Date | null
): { state: SlaState; allowedHours: number | null; elapsedHours: number | null } {
  if (status === "resolved") return { state: "resolved", allowedHours: null, elapsedHours: null };
  const rule = getSlaRule(tier, priority);
  if (!rule || !createdAt) return { state: "unknown", allowedHours: null, elapsedHours: null };
  const elapsed = (NOW.getTime() - createdAt.getTime()) / 3_600_000;
  const allowed = rule.hours;
  let state: SlaState;
  if (elapsed > allowed) state = "breached";
  else if (elapsed >= allowed * 0.8) state = "at_risk";
  else state = "safe";
  return { state, allowedHours: allowed, elapsedHours: Math.round(elapsed) };
}

function computeEscalationScore(ticket: Omit<Ticket, "escalationScore">): number {
  let score = 0;
  const pMap: Record<string, number> = { urgent: 30, high: 20, medium: 10, low: 5 };
  score += pMap[ticket.priority] ?? 0;
  const tMap: Record<string, number> = { enterprise: 25, pro: 15, basic: 5 };
  score += tMap[ticket.customerTier] ?? 0;
  if (!ticket.assignedTo) score += 15;
  if (ticket.channel === "call") score += 10;
  if (ticket.createdAt) {
    const ageDays = (NOW.getTime() - ticket.createdAt.getTime()) / 86_400_000;
    score += Math.min(Math.floor(ageDays * 1.5), 20);
  }
  const slaMap: Record<SlaState, number> = { breached: 20, at_risk: 10, safe: 0, unknown: 0, resolved: 0 };
  score += slaMap[ticket.slaState] ?? 0;
  return Math.min(Math.round(score), 100);
}

function normalizeTickets(): Ticket[] {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (rawTickets as any[]).map((t) => {
    const tier = normalizeCase(t.customerTier) as CustomerTier;
    const priority = normalizeCase(t.priority) as Priority;
    const status = normalizeCase(t.status) as Ticket["status"];
    const assignedTo = normalizeStr(t.assignedTo) || null;
    const createdAt = parseDate(t.createdAt);
    const lastUpdatedAt = parseDate(t.lastUpdatedAt);
    const { state: slaState, allowedHours, elapsedHours } = computeSlaState(status, tier, priority, createdAt);

    const partial: Omit<Ticket, "escalationScore"> = {
      id: normalizeStr(t.id),
      title: normalizeStr(t.title),
      customerName: normalizeStr(t.customerName),
      customerTier: tier,
      status,
      priority,
      createdAt,
      lastUpdatedAt,
      assignedTo,
      channel: normalizeCase(t.channel),
      issueType: normalizeCase(t.issueType),
      description: normalizeStr(t.description),
      slaState,
      slaAllowedHours: allowedHours,
      slaElapsedHours: elapsedHours,
    };

    return { ...partial, escalationScore: computeEscalationScore(partial) };
  });
}

export const tickets: Ticket[] = normalizeTickets();
export const agents: Agent[] = (rawAgents as Agent[]).map((a) => ({ ...a }));
export { slaRules, getSlaRule, NOW };

export function getRecommendedAction(ticket: Ticket): string {
  if (ticket.escalationScore >= 70) return "Escalate immediately";
  if (!ticket.assignedTo) return "Reassign owner";
  if (ticket.slaState === "breached" || ticket.slaState === "at_risk") return "Monitor closely";
  return "Close follow-up";
}
