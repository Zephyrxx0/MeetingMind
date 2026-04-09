"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function ReportPage() {
  const params = useParams();
  const jobId = params.jobId as string;
  const [jobData, setJobData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!jobId) return;
    
    const fetchJob = async () => {
      try {
        const res = await fetch(`/api/jobs/${jobId}`);
        if (res.ok) {
          const data = await res.json();
          setJobData(data);
        }
      } catch (err) {
        console.error("Failed to load report", err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchJob();
  }, [jobId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center font-mono text-xl font-bold uppercase tracking-widest text-black">
        Loading Report...
      </div>
    );
  }

  if (!jobData || !jobData.job) {
    return (
      <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center font-mono text-black">
        <h1 className="text-3xl font-black uppercase text-red-500 mb-4 border-b-4 border-red-500 pb-2">Error 404</h1>
        <p>Report not found or expired.</p>
        <Link href="/system" className="mt-8 px-6 py-2 bg-black text-white border-4 border-black hover:bg-white hover:text-black transition-colors font-bold uppercase shadow-[4px_4px_0_0_rgba(0,0,0,0.5)]">
          Return to Matrix
        </Link>
      </div>
    );
  }

  const agents = jobData.agents || [];
  
  const getAgentResult = (type: string) => {
    const agent = agents.find((a: any) => a.type === type);
    return agent?.status === "completed" || agent?.status === "complete" ? agent.result : null;
  };

  const notesResult = getAgentResult("notes");
  const taskResult = getAgentResult("task");
  const commsResult = getAgentResult("comms");
  const calendarResult = getAgentResult("calendar");

  return (
    <main className="min-h-screen bg-white text-black font-sans selection:bg-black selection:text-white p-4 md:p-8 max-w-5xl mx-auto border-x-8 border-black shadow-[16px_0_0_rgba(0,0,0,1),-16px_0_0_rgba(0,0,0,1)] relative">
      <div className="absolute top-0 left-0 w-full h-8 bg-black"></div>

      <header className="mb-12 mt-8 pb-8 flex flex-col items-center justify-center border-b-4 border-black border-dashed">
        <h1 className="text-5xl md:text-6xl font-black uppercase tracking-tighter text-center">
          Meeting<span className="bg-black text-white px-2">Report</span>
        </h1>
        <div className="mt-4 flex gap-4 text-xs font-mono font-bold uppercase">
          <span className="bg-gray-200 px-3 py-1 border-2 border-black shadow-[2px_2px_0_rgba(0,0,0,1)]">ID: {jobId}</span>
          <span className="bg-blue-200 px-3 py-1 border-2 border-black shadow-[2px_2px_0_rgba(0,0,0,1)]">Status: {jobData.job.status}</span>
        </div>
      </header>

      <div className="space-y-12">
        {/* Notes Section */}
        {notesResult && (
          <section className="bg-yellow-50 border-4 border-black shadow-[8px_8px_0_rgba(0,0,0,1)] p-6 md:p-8 relative">
            <div className="absolute -top-4 -left-4 bg-black text-white px-4 py-1 font-mono font-bold border-2 border-white shadow-[4px_4px_0_rgba(0,0,0,1)]">
              EXECUTIVE SUMMARY
            </div>
            <h2 className="text-2xl md:text-3xl font-black mt-2 mb-4 capitalize">{notesResult.title || "Meeting Notes"}</h2>
            <div className="prose prose-lg max-w-none text-black font-medium leading-relaxed whitespace-pre-wrap">
              {notesResult.content}
            </div>
          </section>
        )}

        {/* Tasks Section */}
        {taskResult && Array.isArray(taskResult) && taskResult.length > 0 && (
          <section className="bg-red-50 border-4 border-black shadow-[8px_8px_0_rgba(0,0,0,1)] p-6 md:p-8 relative mt-12">
            <div className="absolute -top-4 -left-4 bg-black text-white px-4 py-1 font-mono font-bold border-2 border-white shadow-[4px_4px_0_rgba(0,0,0,1)]">
              ACTION ITEMS
            </div>
            <ul className="mt-4 space-y-4">
              {taskResult.map((task: any, idx: number) => (
                <li key={idx} className="flex items-start gap-4 p-4 border-2 border-black bg-white group hover:bg-black hover:text-white transition-colors">
                  <div className="w-6 h-6 border-2 border-black group-hover:border-white shrink-0 mt-1"></div>
                  <div>
                    <strong className="block text-lg font-black">{task.title}</strong>
                    {task.notes && <p className="text-sm font-mono mt-1 opacity-80">{task.notes}</p>}
                    {task.due && <span className="inline-block mt-2 text-xs bg-red-200 group-hover:bg-red-600 text-black px-2 py-0.5 font-mono border border-black font-bold">Due: {new Date(task.due).toLocaleDateString()}</span>}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12">
          {/* Comms Section */}
          {commsResult && (
            <section className="bg-blue-50 border-4 border-black shadow-[8px_8px_0_rgba(0,0,0,1)] p-6 relative">
              <div className="absolute -top-4 -left-4 bg-black text-white px-4 py-1 font-mono font-bold border-2 border-white shadow-[4px_4px_0_rgba(0,0,0,1)]">
                FOLLOW-UP EMAIL
              </div>
              <div className="mt-4 font-mono text-sm border-b-2 border-black pb-4 mb-4 space-y-2">
                <div><strong>To:</strong> <span className="bg-white px-2 py-0.5 border border-black">{commsResult.to}</span></div>
                <div><strong>Subj:</strong> <span className="bg-white px-2 py-0.5 border border-black font-bold">{commsResult.subject}</span></div>
              </div>
              <div className="font-sans whitespace-pre-wrap text-sm">
                {commsResult.body}
              </div>
            </section>
          )}

          {/* Calendar Section */}
          {calendarResult && Array.isArray(calendarResult) && calendarResult.length > 0 && (
            <section className="bg-green-50 border-4 border-black shadow-[8px_8px_0_rgba(0,0,0,1)] p-6 relative">
              <div className="absolute -top-4 -left-4 bg-black text-white px-4 py-1 font-mono font-bold border-2 border-white shadow-[4px_4px_0_rgba(0,0,0,1)]">
                SCHEDULED EVENTS
              </div>
              <div className="mt-4 space-y-4">
                {calendarResult.map((event: any, idx: number) => (
                  <div key={idx} className="p-3 border-2 border-black bg-white">
                    <strong className="block font-black text-lg">{event.summary}</strong>
                    <div className="font-mono text-xs mt-2 space-y-1">
                      <div className="flex gap-2"><span className="bg-black text-white px-1">START</span> {new Date(event.start).toLocaleString()}</div>
                      <div className="flex gap-2"><span className="bg-black text-white px-1">END</span> {new Date(event.end).toLocaleString()}</div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        {/* Raw Transcript (Collapsible or just small text) */}
        <section className="mt-12 p-6 border-t-4 border-dashed border-gray-300">
          <h3 className="font-mono font-bold text-gray-500 uppercase mb-4 text-sm tracking-widest">Original Transcript</h3>
          <div className="font-mono text-xs text-gray-600 bg-gray-50 p-4 border-l-4 border-gray-300 whitespace-pre-wrap h-48 overflow-y-auto">
            {jobData.job.transcript}
          </div>
        </section>

      </div>

      <div className="mt-12 flex justify-center pb-8 border-t-8 border-black pt-8">
        <Link href="/system" className="px-8 py-4 bg-black text-white border-4 border-black font-black text-xl uppercase tracking-widest hover:bg-blue-600 hover:-translate-y-1 transition-all shadow-[8px_8px_0_rgba(0,0,0,0.5)] hover:shadow-[12px_12px_0_rgba(0,0,0,1)]">
          ← Back to Matrix
        </Link>
      </div>

    </main>
  );
}