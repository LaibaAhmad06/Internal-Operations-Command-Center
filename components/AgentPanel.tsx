"use client";
import { useStore } from "@/lib/store";

const OVERLOAD_THRESHOLD = 5;

export function AgentPanel() {
  const { state, dispatch } = useStore();

  const agentTicketCounts = state.agents.map((a) => ({
    ...a,
    liveCount: state.tickets.filter((t) => t.assignedTo === a.name && t.status !== "resolved").length,
  }));

  return (
    <aside className="w-56 shrink-0 border-r border-gray-200 bg-white overflow-y-auto flex flex-col">
      <div className="px-4 py-3 border-b border-gray-100">
        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Agent Workload</h2>
      </div>
      <div className="p-3 flex-1 overflow-y-auto">
        {agentTicketCounts.map((a) => {
          const overloaded = a.liveCount >= OVERLOAD_THRESHOLD;
          const isSelected = state.selectedAgent === a.name;
          return (
            <button
              key={a.name}
              onClick={() => dispatch({ type: "SELECT_AGENT", name: isSelected ? null : a.name })}
              className={`w-full text-left px-3 py-2.5 rounded-lg mb-1 transition-colors border ${
                isSelected
                  ? "bg-gray-100 border-gray-300"
                  : "border-transparent hover:bg-gray-50"
              }`}
            >
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-medium text-gray-800">{a.name}</span>
                {overloaded && (
                  <span className="inline-block w-2 h-2 rounded-full bg-red-500 shrink-0" title="Overloaded" />
                )}
              </div>
              <div className="text-xs text-gray-400 mt-0.5">
                {a.team} · <span className={overloaded ? "text-red-600 font-medium" : ""}>{a.liveCount} active</span>
              </div>
            </button>
          );
        })}
        {state.selectedAgent && (
          <button
            onClick={() => dispatch({ type: "SELECT_AGENT", name: null })}
            className="w-full text-center text-xs text-gray-400 hover:text-gray-600 mt-2 py-1"
          >
            Clear agent filter
          </button>
        )}
      </div>
      <div className="px-4 py-3 border-t border-gray-100">
        <div className="text-xs text-gray-400 flex items-center gap-1">
          <span className="inline-block w-2 h-2 rounded-full bg-red-400" />
          Overloaded ≥ {OVERLOAD_THRESHOLD} tickets
        </div>
      </div>
    </aside>
  );
}
