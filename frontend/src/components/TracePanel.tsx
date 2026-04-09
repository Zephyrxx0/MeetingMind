export function TracePanel({ logs }: { logs: any[] }) {
  return (
    <div className="border-4 border-black shadow-[8px_8px_0px_rgba(0,0,0,1)] bg-gray-100 p-4 h-96 overflow-y-auto mt-8 mb-8">
      <h2 className="text-2xl font-bold font-mono uppercase border-b-4 border-black pb-2 mb-4 text-black">
        Trace Logs
      </h2>
      <div className="space-y-3 font-mono text-sm">
        {logs.map((log, idx) => (
          <div key={idx} className="flex gap-4 items-start pb-2 border-b-2 border-dashed border-gray-300">
            <span className="bg-black text-white px-2 py-1 flex-shrink-0 text-xs uppercase">
              {new Date(log.timestamp).toLocaleTimeString()}
            </span>
            <div className="text-black">
              <span className="font-bold mr-2 text-blue-800">[{log.action}]</span>
              <span>{log.message || JSON.stringify(log)}</span>
            </div>
          </div>
        ))}
        {logs.length === 0 && (
          <div className="text-gray-500 italic">No logs generated yet...</div>
        )}
      </div>
    </div>
  );
}