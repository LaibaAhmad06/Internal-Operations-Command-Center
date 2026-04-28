"use client";
import Link from "next/link";
import { Ticket } from "@/lib/normalize";
import { Badge } from "@/components/Badge";
import { ScoreBar } from "@/components/ScoreBar";
import { slaLabel, slaBadgeClass, priorityBadgeClass, tierBadgeClass, statusBadgeClass, fmtDate } from "@/lib/ui";
import { useFilteredTickets } from "@/lib/store";
import { FilterBar } from "@/components/FilterBar";

function TicketRow({ ticket: t }: { ticket: Ticket }) {
  return (
    <Link href={`/ticket/${t.id}`} className="block">
      <div className="bg-white border border-gray-200 rounded-xl px-4 py-3 mb-2 hover:border-gray-300 hover:shadow-sm transition-all cursor-pointer">
        <div className="flex items-start gap-3 mb-2">
          <span className="text-xs text-gray-400 shrink-0 mt-0.5">{t.id}</span>
          <span className="text-sm font-medium text-gray-900 flex-1 leading-snug">{t.title}</span>
          <Badge className={slaBadgeClass(t.slaState)}>{slaLabel(t.slaState)}</Badge>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge className={priorityBadgeClass(t.priority)}>{t.priority}</Badge>
          <Badge className={tierBadgeClass(t.customerTier)}>{t.customerTier}</Badge>
          <Badge className={statusBadgeClass(t.status)}>{t.status.replace("_", " ")}</Badge>
          <span className={`text-xs px-2 py-0.5 rounded-md ${t.assignedTo ? "bg-gray-100 text-gray-600" : "bg-red-50 text-red-600"}`}>
            {t.assignedTo ?? "Unassigned"}
          </span>
          <span className="text-xs text-gray-400 ml-auto mr-2">{t.customerName}</span>
          <span className="text-xs text-gray-400 mr-2">{fmtDate(t.createdAt)}</span>
          <ScoreBar score={t.escalationScore} />
        </div>
      </div>
    </Link>
  );
}

export function TicketList() {
  const filtered = useFilteredTickets();

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <FilterBar count={filtered.length} />
      <div className="flex-1 overflow-y-auto px-4 py-3">
        {filtered.length === 0 ? (
          <div className="text-center py-20 text-gray-400">No tickets match the current filters.</div>
        ) : (
          filtered.map((t) => <TicketRow key={t.id} ticket={t} />)
        )}
      </div>
    </div>
  );
}
