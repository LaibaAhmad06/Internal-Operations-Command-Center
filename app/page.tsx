import { TopBar } from "@/components/TopBar";
import { AgentPanel } from "@/components/AgentPanel";
import { TicketList } from "@/components/TicketList";

export default function Home() {
  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <TopBar />
      <div className="flex flex-1 overflow-hidden">
        <AgentPanel />
        <main className="flex-1 flex flex-col overflow-hidden bg-gray-50">
          <TicketList />
        </main>
      </div>
    </div>
  );
}
