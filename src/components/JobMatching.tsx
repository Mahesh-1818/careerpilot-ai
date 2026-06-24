import { useState } from "react";
import { motion } from "motion/react";
import { 
  Briefcase, Percent, CheckCircle2, AlertCircle, ArrowUpRight, 
  Search, RefreshCw, Sparkles 
} from "lucide-react";
import { SAMPLE_RESUMES } from "../data/samples";
import { JobMatch } from "../types";

interface JobMatchingProps {
  token: string;
}

export default function JobMatching({ token }: JobMatchingProps) {
  const [resumeText, setResumeText] = useState("");
  const [loading, setLoading] = useState(false);
  const [matches, setMatches] = useState<JobMatch[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleRunMatch = async () => {
    if (!resumeText.trim()) {
      setError("Please paste your resume text content first.");
      return;
    }

    setLoading(true);
    setError(null);
    setMatches([]);

    try {
      const response = await fetch("/api/jobs/match", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ resumeText })
      });

      const result = await response.json();
      if (response.ok) {
        setMatches(result.jobs || []);
      } else {
        setError(result.error || "Failed to analyze matching roles.");
      }
    } catch (err) {
      setError("Server connection timeout. Ensure your GEMINI_API_KEY is configured.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="job-matching-view" className="space-y-8 max-w-5xl mx-auto px-4 py-4">
      {/* Page Title */}
      <div className="space-y-1">
        <h2 className="font-display text-3xl font-bold tracking-tight text-white">AI Job Match Finder</h2>
        <p className="text-sm text-slate-400">
          Analyze resume skills against modern enterprise roles. Calculate matching quotients, flag critical missing requirements, and read career fit recommendations.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Input Configuration */}
        <div className="glass-card p-6 space-y-4 lg:col-span-1 h-fit">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Search className="w-3.5 h-3.5 text-indigo-400" /> Choose Tester Resume
          </h3>
          <div className="flex flex-col gap-2">
            {SAMPLE_RESUMES.map((sample, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setResumeText(sample.text);
                  setError(null);
                }}
                className="p-3 text-left rounded-xl bg-slate-950/40 hover:bg-indigo-950/20 border border-slate-900 hover:border-indigo-500/20 text-xs text-slate-300 font-medium transition-all cursor-pointer flex items-center justify-between group"
              >
                <span className="truncate">{sample.name}</span>
                <span className="text-[10px] text-indigo-400 font-mono font-bold group-hover:underline">Load</span>
              </button>
            ))}
          </div>
        </div>

        {/* Right Input TextArea */}
        <div className="lg:col-span-2">
          <div className="glass-card p-6 h-full flex flex-col justify-between space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Paste Resume Text</label>
              <textarea
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste the full text content of your resume to compare compatibility levels against modern market roles..."
                className="w-full h-64 glass-input p-4 text-xs font-mono resize-none leading-relaxed"
              />
            </div>

            {error && (
              <div className="bg-rose-950/40 border border-rose-500/30 text-rose-200 px-4 py-3 rounded-xl flex items-start gap-3 text-xs">
                <AlertCircle className="w-5 h-5 text-rose-400 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex justify-end">
              <button
                id="job-match-submit"
                onClick={handleRunMatch}
                disabled={loading}
                className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 disabled:cursor-not-allowed text-white px-6 py-3 rounded-xl text-sm font-semibold shadow-lg shadow-indigo-600/20 flex items-center gap-2 cursor-pointer"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" /> Cross-referencing Jobs...
                  </>
                ) : (
                  <>
                    <Briefcase className="w-4 h-4" /> Find Matching Careers
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* Matching Results Grid */}
      {matches.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-6 pt-4"
        >
          <h3 className="font-display font-bold text-lg text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-400" /> Top Compatible Professional Tracks
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {matches.map((job, idx) => (
              <div key={idx} className="glass-card p-6 space-y-4 hover:border-indigo-500/10 transition-colors flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-4 border-b border-slate-900 pb-3">
                    <div>
                      <h4 className="font-display font-bold text-base text-white">{job.title}</h4>
                      <p className="text-[10px] text-indigo-400 font-semibold tracking-wide uppercase mt-0.5">Quotient Match Index</p>
                    </div>
                    
                    {/* Compatibility Match Percentage tag */}
                    <div className="bg-indigo-950 border border-indigo-500/20 rounded-xl px-3 py-1.5 text-center flex-shrink-0 min-w-16">
                      <div className="font-mono text-base font-bold text-indigo-300 leading-none">{job.score}%</div>
                      <div className="text-[8px] uppercase font-bold text-slate-500 mt-0.5">Match</div>
                    </div>
                  </div>

                  <div className="pt-4 space-y-3">
                    {/* Matching skills list */}
                    <div>
                      <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Matching Capabilities</span>
                      <div className="flex flex-wrap gap-1 mt-1.5">
                        {job.matchedSkills.map((sk, sIdx) => (
                          <span key={sIdx} className="px-2 py-0.5 bg-emerald-950/20 border border-emerald-500/10 rounded-md text-[9px] font-mono text-emerald-400">
                            ✓ {sk}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Missing requirements */}
                    {job.missingSkills.length > 0 && (
                      <div>
                        <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Critical Skills Missing</span>
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {job.missingSkills.map((sk, sIdx) => (
                            <span key={sIdx} className="px-2 py-0.5 bg-rose-950/20 border border-rose-500/10 rounded-md text-[9px] font-mono text-rose-400">
                              ✕ {sk}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-900 mt-4">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Career Coach Strategy</span>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed font-normal">
                    {job.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
