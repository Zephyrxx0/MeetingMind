import Link from "next/link";

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-white text-black font-sans selection:bg-black selection:text-white flex flex-col justify-center items-center p-8 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-0 left-0 w-full h-4 bg-black"></div>
      <div className="absolute bottom-0 left-0 w-full h-8 bg-black"></div>
      <div className="absolute top-1/4 left-8 w-32 h-32 border-8 border-black rounded-full mix-blend-multiply opacity-20 hidden md:block animate-[pulse_4s_ease-in-out_infinite]"></div>
      <div className="absolute bottom-1/4 right-8 w-64 h-32 bg-blue-300 border-8 border-black mix-blend-multiply opacity-20 hidden md:block transform rotate-12"></div>
      <div className="absolute top-1/2 right-1/4 w-16 h-16 bg-red-400 border-4 border-black mix-blend-multiply opacity-50 hidden md:block"></div>
      
      <div className="max-w-4xl mx-auto w-full flex flex-col items-center relative z-10">
        
        {/* Hero Section */}
        <div className="mb-12 text-center border-4 border-black p-8 bg-yellow-300 shadow-[16px_16px_0px_rgba(0,0,0,1)] transform -rotate-1 hover:rotate-0 transition-transform duration-300">
          <h1 className="text-7xl md:text-9xl font-black uppercase tracking-tighter mb-4 leading-none text-black">
            Meeting<br className="md:hidden" /><span className="bg-black text-white px-4 py-2 inline-block -rotate-2">Mind</span>
          </h1>
          <p className="text-2xl md:text-3xl font-mono font-bold mt-6 border-t-4 border-black pt-4 inline-block">
            THE MULTI-AGENT ORCHESTRATION STACK
          </p>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full mb-12">
          <div className="p-6 bg-white border-4 border-black shadow-[8px_8px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-2 hover:translate-y-2 transition-all">
            <div className="text-4xl mb-4 text-blue-600 font-black">01</div>
            <h2 className="text-xl font-bold uppercase mb-2">Ingest</h2>
            <p className="font-mono text-sm">Drop in your raw meeting transcripts. No structure needed. The system digests everything instantly.</p>
          </div>
          
          <div className="p-6 bg-white border-4 border-black shadow-[8px_8px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-2 hover:translate-y-2 transition-all">
            <div className="text-4xl mb-4 text-red-500 font-black">02</div>
            <h2 className="text-xl font-bold uppercase mb-2">Orchestrate</h2>
            <p className="font-mono text-sm">VoltAgent spawns specialized sub-agents (Task, Calendar, Comms, Notes) working in parallel to extract intent.</p>
          </div>
          
          <div className="p-6 bg-white border-4 border-black shadow-[8px_8px_0px_rgba(0,0,0,1)] hover:shadow-none hover:translate-x-2 hover:translate-y-2 transition-all">
            <div className="text-4xl mb-4 text-green-500 font-black">03</div>
            <h2 className="text-xl font-bold uppercase mb-2">Execute</h2>
            <p className="font-mono text-sm">Agents compile structured JSON ready to be piped directly into Google Docs, Calendar, and Jira.</p>
          </div>
        </div>

        {/* CTA */}
        <Link href="/system" className="group relative inline-block">
          <div className="absolute inset-0 bg-black translate-x-2 translate-y-2 transition-transform group-hover:translate-x-0 group-hover:translate-y-0"></div>
          <div className="relative px-12 py-6 bg-blue-600 border-4 border-black text-white font-black text-3xl md:text-4xl uppercase tracking-widest group-hover:bg-white group-hover:text-black transition-colors">
            ENTER SYSTEM
            <span className="inline-block ml-4 group-hover:translate-x-2 transition-transform">→</span>
          </div>
        </Link>
        
        <div className="mt-16 text-center font-mono text-xs font-bold text-gray-500 uppercase tracking-widest border-t-2 border-dashed border-gray-300 pt-8 w-full">
          Powered by Next.js, Hono, GCP & Gemini 2.5
        </div>
      </div>
    </main>
  );
}