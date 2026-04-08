export function AgentCard({ agent }: { agent: any }) {
  const statusColors = {
    pending: "bg-gray-200 border-black",
    running: "bg-blue-300 border-black",
    complete: "bg-green-400 border-black",
    completed: "bg-green-400 border-black",
    failed: "bg-red-500 border-black text-white",
  };
  
  const statusColor = statusColors[agent.status as keyof typeof statusColors] || "bg-gray-200 border-black";

  return (
    <div className={`p-4 border-4 ${statusColor} shadow-[4px_4px_0px_rgba(0,0,0,1)] mb-4 transition-all duration-300`}>
      <div className="flex justify-between items-center mb-2">
        <h3 className="font-mono font-bold text-xl uppercase tracking-tighter text-black">{agent.type} Agent</h3>
        <span className="font-mono text-sm px-2 py-1 bg-black text-white uppercase tracking-widest">{agent.status}</span>
      </div>
      
      {agent.status === "failed" && agent.error && (
        <div className="mt-2 pt-2 border-t-2 border-black font-mono text-xs overflow-x-auto whitespace-pre-wrap">
          <strong>Error:</strong> {agent.error}
        </div>
      )}

      {agent.result && (
        <div className="mt-2 pt-2 border-t-2 border-black font-mono text-xs overflow-x-auto">
          <pre className="whitespace-pre-wrap text-black/80 font-bold">
            {JSON.stringify(agent.result, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}