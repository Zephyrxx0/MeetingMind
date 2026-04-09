"use client";

import { useState, useEffect } from "react";
import { AgentCard } from "@/components/AgentCard";
import { TracePanel } from "@/components/TracePanel";

export default function Home() {
  const [transcript, setTranscript] = useState("");
  const [loading, setLoading] = useState(false);
  const [jobId, setJobId] = useState<string | null>(null);
  const [jobData, setJobData] = useState<any>(null);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transcript.trim()) return;

    setLoading(true);
    setError("");
    setJobId(null);
    setJobData(null);

    try {
      const res = await fetch(`/api/process`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript }),
      });

      if (!res.ok) throw new Error(`Error: ${res.statusText}`);

      const data = await res.json();
      setJobId(data.jobId);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to process transcript");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!jobId) return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/jobs/${jobId}`);
        if (res.ok) {
          const data = await res.json();
          setJobData(data);
          
          if (data.job?.status === "completed" || data.job?.status === "failed") {
            clearInterval(interval);
          }
        }
      } catch (err) {
        console.error("Failed to poll job status", err);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [jobId]);

  return (
    <main className="min-h-screen bg-white text-black font-sans selection:bg-black selection:text-white p-8 max-w-5xl mx-auto border-x-8 border-black shadow-[16px_0_0_rgba(0,0,0,1),-16px_0_0_rgba(0,0,0,1)] relative">
      <div className="absolute top-0 left-0 w-full h-8 bg-black"></div>
      
      <header className="mb-12 mt-12 border-b-8 border-black pb-8 flex flex-col items-center justify-center">
        <h1 className="text-6xl font-black uppercase tracking-tighter text-center">
          Meeting<span className="bg-black text-white px-2">Mind</span>
        </h1>
        <p className="font-mono mt-4 font-bold border-2 border-black p-2 inline-block bg-yellow-300 shadow-[4px_4px_0_0_rgba(0,0,0,1)]">
          // AI ORCHESTRATION TERMINAL //
        </p>
      </header>

      <form onSubmit={handleSubmit} className="mb-12 p-6 border-4 border-black shadow-[8px_8px_0_rgba(0,0,0,1)] bg-gray-50 relative group flex flex-col">
        <div className="absolute top-0 right-0 w-8 h-8 bg-black flex items-center justify-center text-white font-mono font-bold text-xl">#</div>
        <label htmlFor="transcript" className="block text-2xl font-black uppercase mb-4 border-b-4 border-black w-fit pr-4 pb-1">
          Input Transcript
        </label>
        <textarea
          id="transcript"
          rows={6}
          className="w-full p-4 border-4 border-black bg-white text-black font-mono text-sm resize-y focus:outline-none focus:ring-4 focus:ring-blue-500 shadow-inner"
          placeholder="PASTE MEETING TEXT HERE..."
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading || !transcript.trim()}
          className="mt-6 w-full py-4 bg-blue-600 border-4 border-black text-white font-black text-xl uppercase hover:bg-black hover:text-white hover:translate-y-1 hover:shadow-[4px_4px_0_rgba(0,0,0,1)] transition-all shadow-[8px_8px_0_rgba(0,0,0,1)] disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-[8px_8px_0_rgba(0,0,0,1)]"
        >
          {loading ? "INITIALIZING AGENTS..." : "START PROCESSING SEQUENCE"}
        </button>
      </form>

      {error && (
        <div className="mb-12 p-4 bg-red-500 text-white border-4 border-black shadow-[8px_8px_0_rgba(0,0,0,1)] font-mono font-bold uppercase text-lg flex items-center">
          <span className="text-3xl mr-4">!</span>
          {error}
        </div>
      )}

      {jobId && (
        <div className="mb-8 p-4 bg-black text-white font-mono border-4 border-black inline-block">
          <span className="text-gray-400 mr-2">JOB_ID:</span> {jobId}
        </div>
      )}

      {jobData && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div className="flex flex-col">
            <h2 className="text-3xl font-black uppercase border-b-8 border-black pb-2 mb-6 inline-block bg-green-300 px-4 shadow-[4px_4px_0_0_rgba(0,0,0,1)] w-fit">
              Agent Matrix
            </h2>
            <div className="flex flex-col gap-2">
              {jobData.agents?.map((agent: any) => (
                <AgentCard key={agent.id} agent={agent} />
              ))}
              {(!jobData.agents || jobData.agents.length === 0) && (
                <div className="p-8 border-4 border-black border-dashed text-center font-mono font-bold text-gray-500 bg-gray-50 uppercase">
                  AWAITING AGENT DEPLOYMENT...
                </div>
              )}
            </div>

            {/* Show "View Report" button if all agents are done (completed or failed) */}
            {jobData.job.status === 'completed' || jobData.job.status === 'failed' || 
              (jobData.agents?.length > 0 && jobData.agents.every((a: any) => a.status === 'completed' || a.status === 'complete' || a.status === 'failed')) ? (
              <div className="mt-8 text-center p-6 border-4 border-black bg-yellow-300 shadow-[8px_8px_0_rgba(0,0,0,1)]">
                <h3 className="font-black text-2xl uppercase mb-4 tracking-tighter">Processing Complete</h3>
                <a href={`/report/${jobId}`} className="inline-block px-8 py-4 bg-black text-white font-black text-xl uppercase hover:bg-white hover:text-black border-4 border-black transition-all hover:-translate-y-1 hover:shadow-[8px_8px_0_rgba(0,0,0,1)] shadow-[4px_4px_0_rgba(0,0,0,0.5)]">
                  VIEW FULL REPORT →
                </a>
              </div>
            ) : null}
          </div>
          
          <div className="flex flex-col w-full h-full">
            <TracePanel logs={jobData.logs || []} />
          </div>
        </div>
      )}
    </main>
  );
}