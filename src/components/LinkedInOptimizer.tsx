import { useState } from "react";
import { motion } from "motion/react";
import { 
  Linkedin, Sparkles, CheckCircle2, AlertCircle, 
  Copy, Check, RefreshCw, Briefcase, Award 
} from "lucide-react";
import { SAMPLE_RESUMES } from "../data/samples";
import { LinkedInOptimization } from "../types";

interface LinkedInOptimizerProps {
  token: string;
}

export default function LinkedInOptimizer({ token }: LinkedInOptimizerProps) {
  const [resumeText, setResumeText] = useState("");
  const [targetRole, setTargetRole] = useState("Software Engineer");
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<LinkedInOptimization | null>(null);
  const [error, setError] = useState<string | null>(null);

  // States to handle feedback copied flags
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(id);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  const handleOptimize = async () => {
    if (!resumeText.trim()) {
      setError("Please paste resume text content first to supply candidate context.");
      return;
    }

    setLoading(true);
    setError(null);
    setReport(null);

    try {
      const response = await fetch("/api/linkedin/optimize", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ resumeText, targetRole })
      });

      const result = await response.json();
      if (response.ok) {
        setReport(result);
      } else {
        setError(result.error || "Failed to compile LinkedIn optimizations.");
      }
    } catch (err) {
      setError("Server request timeout. Check standard token configuration.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="linkedin-optimizer-view" className="space-y-8 max-w-5xl mx-auto px-4 py-4">
      {/* Title */}
      <div className="space-y-1">
        <h2 className="font-display text-3xl font-bold tracking-tight text-white">AI LinkedIn Profile Optimizer</h2>
        <p className="text-sm text-slate-400">
          Optimize your online professional network persona. Generate SEO headlines, high-impact background bios, and bullet points.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Input Details */}
        <div className="glass-card p-6 space-y-5 lg:col-span-1 h-fit">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Linkedin className="w-3.5 h-3.5 text-indigo-400" /> SEO Goal
          </h3>

          <div className="space-y-2">
            <label className="text-[11px] uppercase tracking-wider font-semibold text-slate-500" htmlFor="li-role-input">Target Role</label>
            <input
              id="li-role-input"
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g. Lead React Developer"
              className="w-full glass-input py-2.5 px-3 text-xs"
            />
          </div>

          <div className="space-y-2 pt-2">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-slate-500">Prefill Credentials Context</span>
            <div className="flex flex-col gap-2 mt-1">
              {SAMPLE_RESUMES.map((sample, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setResumeText(sample.text);
                    setTargetRole(sample.role);
                    setError(null);
                  }}
                  className="p-2.5 text-left rounded-xl bg-slate-950/40 hover:bg-indigo-950/20 border border-slate-900 hover:border-indigo-500/20 text-[11px] text-slate-400 hover:text-white transition-all cursor-pointer flex items-center justify-between group"
                >
                  <span className="truncate">{sample.name}</span>
                  <span className="text-[9px] px-1.5 py-0.5 bg-slate-900 rounded font-mono group-hover:text-indigo-300">Prefill</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Input text area */}
        <div className="lg:col-span-2">
          <div className="glass-card p-6 h-full flex flex-col justify-between space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Copy of Professional Resume Text</label>
              <textarea
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste the details of your professional resume here to give the model experience context..."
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
                id="li-optimize-submit"
                onClick={handleOptimize}
                disabled={loading}
                className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 disabled:cursor-not-allowed text-white px-6 py-3 rounded-xl text-sm font-semibold shadow-lg shadow-indigo-600/20 flex items-center gap-2 cursor-pointer"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" /> Optimizing Profile...
                  </>
                ) : (
                  <>
                    <Linkedin className="w-4 h-4" /> Generate Optimizations
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* Render Outputs */}
      {report && (
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-8 pt-4"
        >
          {/* Headline Recommendations */}
          <div className="glass-card p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-900 pb-3">
              <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-400" /> High-Impact SEO Headlines
              </h3>
              <span className="text-[10px] uppercase font-bold text-slate-500">Copy to Clipboard</span>
            </div>

            <div className="space-y-3 pt-1">
              {report.headlines.map((hl, idx) => {
                const id = `headline-${idx}`;
                return (
                  <div key={idx} className="p-4 bg-slate-950/40 border border-slate-900 rounded-xl flex justify-between items-center gap-4 group">
                    <span className="text-xs leading-relaxed text-slate-200 font-medium">{hl}</span>
                    <button
                      onClick={() => handleCopyText(hl, id)}
                      className="text-slate-500 hover:text-white transition-colors p-2 rounded-lg hover:bg-slate-900 cursor-pointer flex-shrink-0"
                    >
                      {copiedSection === id ? (
                        <Check className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* About Bio Summary & Experience Bullets */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Background summary */}
            <div className="glass-card p-6 space-y-4 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex justify-between items-center border-b border-slate-900 pb-3">
                  <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
                    <Award className="w-5 h-5 text-indigo-400" /> SEO "About" Bio Summary
                  </h3>
                  <button
                    onClick={() => handleCopyText(report.about, 'about-bio')}
                    className="text-slate-500 hover:text-white transition-colors p-2 rounded-lg hover:bg-slate-900 cursor-pointer flex-shrink-0"
                  >
                    {copiedSection === 'about-bio' ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed font-normal whitespace-pre-line pt-2">
                  {report.about}
                </p>
              </div>
            </div>

            {/* Experience Bullets & Network outreach tips */}
            <div className="space-y-6">
              
              {/* Experiences audit */}
              <div className="glass-card p-6 space-y-4">
                <h3 className="font-display font-bold text-base text-white flex items-center gap-2 border-b border-slate-900 pb-3">
                  <Briefcase className="w-5 h-5 text-indigo-400" /> Impact-Driven Role Bullets
                </h3>
                <ul className="space-y-3 text-xs text-slate-300 leading-relaxed font-normal pt-1">
                  {report.experienceBullets.map((bl, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="text-indigo-500 font-bold">•</span>
                      <span>{bl}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Networking tips */}
              {report.outreachTemplate && (
                <div className="glass-card p-6 space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-900 pb-3">
                    <h3 className="font-display font-bold text-sm text-amber-400 flex items-center gap-2">
                      <Sparkles className="w-4.5 h-4.5 text-amber-400 animate-pulse" /> Networking Outreach Template
                    </h3>
                    <button
                      onClick={() => handleCopyText(report.outreachTemplate || '', 'outreach')}
                      className="text-slate-500 hover:text-white p-2 rounded-lg hover:bg-slate-900 cursor-pointer"
                    >
                      {copiedSection === 'outreach' ? (
                        <Check className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed font-mono whitespace-pre-line bg-slate-950/40 p-3.5 rounded-xl border border-slate-900">
                    {report.outreachTemplate}
                  </p>
                </div>
              )}

            </div>

          </div>

        </motion.div>
      )}
    </div>
  );
}
