"use client";
import { createContext, useContext, useReducer, ReactNode } from "react";
import { Ticket, Agent, tickets as initialTickets, agents as initialAgents } from "@/lib/normalize";

export type SortOption = "escalation_desc" | "newest" | "oldest" | "sla_urgency";

export interface Filters {
  status: string;
  tier: string;
  issueType: string;
  assignment: string;
  sla: string;
}

interface State {
  tickets: Ticket[];
  agents: Agent[];
  filters: Filters;
  sort: SortOption;
  selectedAgent: string | null;
}

type Action =
  | { type: "SET_FILTER"; key: keyof Filters; value: string }
  | { type: "SET_SORT"; sort: SortOption }
  | { type: "CLEAR_FILTERS" }
  | { type: "SELECT_AGENT"; name: string | null }
  | { type: "REASSIGN_TICKET"; ticketId: string; agentName: string };

const initialState: State = {
  tickets: initialTickets,
  agents: initialAgents,
  filters: { status: "", tier: "", issueType: "", assignment: "", sla: "" },
  sort: "escalation_desc",
  selectedAgent: null,
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "SET_FILTER":
      return { ...state, filters: { ...state.filters, [action.key]: action.value } };
    case "SET_SORT":
      return { ...state, sort: action.sort };
    case "CLEAR_FILTERS":
      return { ...state, filters: initialState.filters, selectedAgent: null };
    case "SELECT_AGENT":
      return { ...state, selectedAgent: action.name };
    case "REASSIGN_TICKET": {
      const updated = state.tickets.map((t) =>
        t.id === action.ticketId ? { ...t, assignedTo: action.agentName } : t
      );
      return { ...state, tickets: updated };
    }
    default:
      return state;
  }
}

const StoreContext = createContext<{ state: State; dispatch: React.Dispatch<Action> } | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  return <StoreContext.Provider value={{ state, dispatch }}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}

export function useFilteredTickets() {
  const { state } = useStore();
  const { tickets, filters, sort, selectedAgent } = state;

  const SLA_ORDER: Record<string, number> = { breached: 0, at_risk: 1, safe: 2, resolved: 3, unknown: 4 };

  let result = tickets.filter((t) => {
    if (filters.status && t.status !== filters.status) return false;
    if (filters.tier && t.customerTier !== filters.tier) return false;
    if (filters.issueType && t.issueType !== filters.issueType) return false;
    if (filters.assignment === "assigned" && !t.assignedTo) return false;
    if (filters.assignment === "unassigned" && t.assignedTo) return false;
    if (filters.sla && t.slaState !== filters.sla) return false;
    if (selectedAgent && t.assignedTo !== selectedAgent) return false;
    return true;
  });

  result = [...result].sort((a, b) => {
    if (sort === "newest") return (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0);
    if (sort === "oldest") return (a.createdAt?.getTime() ?? 0) - (b.createdAt?.getTime() ?? 0);
    if (sort === "sla_urgency") return (SLA_ORDER[a.slaState] ?? 4) - (SLA_ORDER[b.slaState] ?? 4);
    return b.escalationScore - a.escalationScore;
  });

  return result;
}
