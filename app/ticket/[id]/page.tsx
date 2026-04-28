"use client";
import { useParams, useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { getRecommendedAction } from "@/lib/normalize";
import { Badge } from "@/components/Badge";
import { ScoreBar } from "@/components/ScoreBar";
import { slaLabel, slaBadgeClass, priorityBadgeClass, tierBadgeClass, statusBadgeClass, fmtDate, capitalize } from "@/lib/ui";

function ActionBadge({ action }: { action: string }) {
  const styles: Record<string, string> = {
    "Escalate immediately": "bg-red-100 text-red-800 border-red-200",
    "Reassign owner": "bg-amber-100 text-amber-800 border-amber-200",
    "Monitor closely": "bg-blue-100 text-blue-800 border-blue-200",
    "Close follow-up": "bg-green-100 text-green-700 border-green-200",
  };
  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-lg text-sm font-medium border ${styles[action] ?? "bg-gray-100 text-gray-600"}`}>
      {action}
    </span>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-gray-100 last:border-0">
      <span className="text-sm text-gray-500">{label}</span>
      <div className="text-sm font-medium text-gray-800">{children}</div>
    </div>
  );
}

export default function TicketDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { state, dispatch } = useStore();

  const ticketId = params.id as string;
  const ticket = state.tickets.find((t) => t.id === ticketId);

  if (!ticket) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-400">
        Ticket not found.{" "}
        <button onClick={() => router.push("/")} className="ml-2 text-blue-500 underline">
          Go back
        </button>
      </div>
    );
  }

  const action = getRecommendedAction(ticket);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center gap-3">
        <button onClick={() => router.push("/")} className="text-sm text-gray-500 hover:text-gray-800 transition-colors flex items-center gap-1">
          ← Back
        </button>
        <span className="text-gray-300">|</span>
        <span className="text-xs text-gray-400">{ticket.id}</span>
        <span className="text-sm font-medium text-gray-800 flex-1 truncate">{ticket.title}</span>
        <ActionBadge action={action} />
      </header>

      <div className="max-w-3xl mx-auto px-6 py-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Ticket Details */}
        <div className="bg-white border border-gray-200 rounded-xl p-5">
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Ticket Details</h2>
          <Row label="Customer">{ticket.customerName}</Row>
          <Row label="Tier"><Badge className={tierBadgeClass(ticket.customerTier)}>{ticket.customerTier}</Badge></Row>
          <Row label="Status"><Badge className={statusBadgeClass(ticket.status)}>{ticket.status.replace("_", " ")}</Badge></Row>
          <Row label="Priority"><Badge className={priorityBadgeClass(ticket.priority)}>{ticket.priority}</Badge></Row>
          <Row label="Issue type">{capitalize(ticket.issueType)}</Row>
          <Row label="Channel">{capitalize(ticket.channel)}</Row>
          <Row label="Assigned to">
            <span className={ticket.assignedTo ? "" : "text-red-500"}>
              {ticket.assignedTo ?? "Unassigned"}
            </span>
          </Row>
          <Row label="Created">{fmtDate(ticket.createdAt)}</Row>
          <Row label="Last updated">{fmtDate(ticket.lastUpdatedAt)}</Row>
          <div className="mt-3 pt-3 border-t border-gray-100">
            <p className="text-xs text-gray-400 mb-1">Description</p>
            <p className="text-sm text-gray-700">{ticket.description}</p>
          </div>
        </div>

        {/* SLA & Score */}
        <div className="flex flex-col gap-4">
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">SLA Status</h2>
            <Row label="SLA state"><Badge className={slaBadgeClass(ticket.slaState)}>{slaLabel(ticket.slaState)}</Badge></Row>
            <Row label="Allowed">{ticket.slaAllowedHours != null ? `${ticket.slaAllowedHours} hrs` : "—"}</Row>
            <Row label="Elapsed">{ticket.slaElapsedHours != null ? `${ticket.slaElapsedHours} hrs` : "—"}</Row>
            {ticket.slaAllowedHours && ticket.slaElapsedHours != null && (
              <div className="mt-3">
                <div className="flex justify-between text-xs text-gray-400 mb-1">
                  <span>SLA usage</span>
                  <span>{Math.min(Math.round((ticket.slaElapsedHours / ticket.slaAllowedHours) * 100), 100)}%</span>
                </div>
                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${ticket.slaState === "breached" ? "bg-red-500" : ticket.slaState === "at_risk" ? "bg-amber-500" : "bg-green-500"}`}
                    style={{ width: `${Math.min((ticket.slaElapsedHours / ticket.slaAllowedHours) * 100, 100)}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Escalation Score</h2>
            <div className="flex items-center gap-3 mb-1">
              <span className="text-3xl font-semibold text-gray-800">{ticket.escalationScore}</span>
              <span className="text-gray-300 text-xl">/100</span>
            </div>
            <ScoreBar score={ticket.escalationScore} />
          </div>

          {/* Reassignment */}
          <div className="bg-white border border-gray-200 rounded-xl p-5">
            <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Reassign Ticket</h2>
            <div className="flex flex-col gap-1.5">
              {state.agents.map((a) => (
                <button
                  key={a.name}
                  onClick={() => dispatch({ type: "REASSIGN_TICKET", ticketId: ticket.id, agentName: a.name })}
                  className={`w-full text-left px-3 py-2 rounded-lg border text-sm transition-colors ${
                    ticket.assignedTo === a.name
                      ? "bg-blue-50 border-blue-200 text-blue-800 font-medium"
                      : "border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  <span className="font-medium">{a.name}</span>
                  <span className="text-gray-400 ml-2 text-xs">— {a.team}</span>
                  {ticket.assignedTo === a.name && <span className="ml-2 text-xs text-blue-500">✓ current</span>}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
