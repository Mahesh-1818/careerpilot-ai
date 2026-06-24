import { useState } from "react";
import { motion } from "motion/react";
import { 
  Globe, Github, Sparkles, CheckCircle2, AlertCircle, 
  RefreshCw, Award, PanelTop, Star 
} from "lucide-react";
import { PortfolioReport } from "../types";

interface PortfolioAnalyzerProps {
  token: string;
}

export default function PortfolioAnalyzer({ token }: PortfolioAnalyzerProps) {
  const [portfolioUrl, setPortfolioUrl] = useState("https://myportfolio.dev");
  const [githubUrl, setGithubUrl] = useState("https://github.com/myusername");
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<PortfolioReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!portfolioUrl.trim() && !githubUrl.trim()) {
      setError("Please fill in at least one URL (Portfolio website or GitHub repository) to proceed.");
      return;
    }

    setLoading(true);
    setError(null);
    setReport(null);

    try {
      const response = await fetch("/api/portfolio/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ portfolioUrl, githubUrl })
      });

      const result = await response.json();
      if (response.ok) {
        setReport(result);
      } else {
        setError(result.error || "Failed to complete portfolio audit.");
      }
    } catch (err) {
      setError("Connection to Express backend timed out. Verify network state.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="portfolio-analyzer-view" className="space-y-8 max-w-5xl mx-auto px-4 py-4">
      {/* Title */}
      <div className="space-y-1">
        <h2 className="font-display text-3xl font-bold tracking-tight text-white">AI Portfolio & GitHub Analyzer</h2>
        <p className="text-sm text-slate-400">
          Verify digital presentation assets. Evaluate UX architecture, GitHub repository structure, documentation readability, and general hiring preparedness.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Left Side: URL Configuration */}
        <div className="glass-card p-6 space-y-5 md:col-span-1 h-fit">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <PanelTop className="w-3.5 h-3.5 text-indigo-400" /> Digital Identity URLs
          </h3>

          <div className="space-y-1.5">
            <label className="text-[11px] uppercase tracking-wider font-semibold text-slate-500" htmlFor="portfolio-url-input">Portfolio Website URL</label>
            <div className="relative">
              <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                id="portfolio-url-input"
                type="url"
                value={portfolioUrl}
                onChange={(e) => setPortfolioUrl(e.target.value)}
                placeholder="https://john-doe.dev"
                className="w-full glass-input pl-10 py-2.5 px-3 text-xs"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] uppercase tracking-wider font-semibold text-slate-500" htmlFor="github-url-input">GitHub Profile URL</label>
            <div className="relative">
              <Github className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                id="github-url-input"
                type="url"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="https://github.com/johndoe"
                className="w-full glass-input pl-10 py-2.5 px-3 text-xs"
              />
            </div>
          </div>

          {error && (
            <div className="bg-rose-950/40 border border-rose-500/30 text-rose-200 px-3.5 py-2 rounded-lg text-xs flex gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            id="portfolio-analyze-submit"
            onClick={handleAnalyze}
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 disabled:cursor-not-allowed text-white py-3 rounded-xl text-xs font-semibold shadow-lg shadow-indigo-600/15 flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" /> auditing credentials...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" /> audit Presentation assets
              </>
            )}
          </button>
        </div>

        {/* Right Side: Results Display */}
        <div className="md:col-span-2">
          {report ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="space-y-6"
            >
              {/* Score header */}
              <div className="glass-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6 bg-gradient-to-tr from-slate-900 to-indigo-950/20">
                <div className="space-y-2">
                  <h3 className="font-display font-bold text-lg text-white">Digital Brand Scorecard</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    UX presentation visual and codebase architecture checked. Read standard scoring index details below.
                  </p>
                  <div className="flex gap-2 pt-2">
                    <span className="px-2 py-0.5 bg-slate-950/40 border border-slate-900 rounded-md text-[10px] font-mono text-indigo-300">
                      GitHub Status: Active
                    </span>
                    <span className="px-2 py-0.5 bg-slate-950/40 border border-slate-900 rounded-md text-[10px] font-mono text-indigo-300">
                      Design Polish: High
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-4 bg-slate-950/60 p-4 rounded-xl border border-slate-900 self-start sm:self-center">
                  <div className="relative w-16 h-16 flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="42" stroke="rgba(30, 41, 59, 0.7)" strokeWidth="6" fill="transparent" />
                      <circle
                        cx="50"
                        cy="50"
                        r="42"
                        stroke="#6366f1"
                        strokeWidth="6"
                        strokeDasharray="264"
                        strokeDashoffset={264 - (264 * report.score) / 100}
                        strokeLinecap="round"
                        fill="transparent"
                      />
                    </svg>
                    <span className="absolute font-mono text-base font-bold text-white">{report.score}%</span>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase font-semibold tracking-wider text-slate-500">Presentation</div>
                    <div className="text-xs font-bold text-slate-300 mt-0.5">
                      {report.score >= 80 ? "Portfolio polished" : report.score >= 60 ? "Average setup" : "Under-developed"}
                    </div>
                  </div>
                </div>
              </div>

              {/* Strengths & suggestions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="glass-card p-6 border-emerald-500/10">
                  <h3 className="font-display font-bold text-sm text-emerald-400 mb-3 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Key Presentation Strengths
                  </h3>
                  <ul className="space-y-2 text-xs text-slate-300 leading-relaxed font-normal">
                    {report.strengths.map((st, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-emerald-500 mt-0.5">•</span>
                        <span>{st}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="glass-card p-6 border-rose-500/10">
                  <h3 className="font-display font-bold text-sm text-rose-400 mb-3 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-400" /> Immediate Code / UX Gaps
                  </h3>
                  <ul className="space-y-2 text-xs text-slate-300 leading-relaxed font-normal">
                    {report.gaps.map((gp, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-rose-500 mt-0.5">•</span>
                        <span>{gp}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Action items */}
              <div className="glass-card p-6">
                <h3 className="font-display font-bold text-sm text-white mb-3 flex items-center gap-2">
                  <Star className="w-4 h-4 text-indigo-400" /> Strategic Showcase Recommendations
                </h3>
                <div className="space-y-3 pt-1">
                  {report.suggestions.map((sug, idx) => (
                    <div key={idx} className="p-3.5 bg-indigo-950/10 border border-indigo-500/10 rounded-xl flex gap-3 text-xs leading-relaxed font-normal text-slate-300">
                      <span className="font-mono text-indigo-400 font-bold">0{idx + 1}.</span>
                      <span>{sug}</span>
                    </div>
                  ))}
                </div>
              </div>

            </motion.div>
          ) : (
            <div className="glass-card p-12 text-center text-slate-400 flex flex-col items-center justify-center space-y-4 h-full min-h-80">
              <PanelTop className="w-12 h-12 text-slate-600 animate-pulse" />
              <div className="space-y-1">
                <h3 className="font-display font-bold text-base text-slate-300">Ready to Review</h3>
                <p className="text-xs text-slate-500 max-w-sm">
                  Provide your active landing webpage or GitHub workspace links to synthesize detailed feedback about visual presentation scores.
                </p>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
