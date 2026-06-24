import { useState } from "react";
import { motion } from "motion/react";
import { 
  ShieldCheck, FileText, Sparkles, CheckCircle2, AlertCircle, 
  Search, Check, X, ClipboardCopy, RefreshCw 
} from "lucide-react";
import { SAMPLE_RESUMES } from "../data/samples";
import { ATSReport } from "../types";

interface ATSCheckerProps {
  token: string;
}

export default function ATSChecker({ token }: ATSCheckerProps) {
  const [resumeText, setResumeText] = useState("");
  const [targetRole, setTargetRole] = useState("Software Engineer");
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<ATSReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSampleSelect = (text: string, role: string) => {
    setResumeText(text);
    setTargetRole(role);
    setError(null);
  };

  const handleRunCheck = async () => {
    if (!resumeText.trim()) {
      setError("Please paste resume text content first.");
      return;
    }
    if (!targetRole.trim()) {
      setError("Please specify a target role for the ATS scanner.");
      return;
    }

    setLoading(true);
    setError(null);
    setReport(null);

    try {
      const response = await fetch("/api/resume/ats", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          resumeText,
          targetRole
        })
      });

      const result = await response.json();
      if (response.ok) {
        setReport(result);
      } else {
        setError(result.error || "Failed to complete ATS review.");
      }
    } catch (err) {
      setError("Server requested timed out. Make sure your GEMINI_API_KEY is active.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="ats-checker-view" className="space-y-8 max-w-5xl mx-auto px-4 py-4">
      {/* Page Title */}
      <div className="space-y-1">
        <h2 className="font-display text-3xl font-bold tracking-tight text-white">ATS Score Checker</h2>
        <p className="text-sm text-slate-400">
          Simulate a standard Applicant Tracking System (ATS) scan. Compare your resume against modern parsing filters and role-specific keywords.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Input Configuration */}
        <div className="glass-card p-6 space-y-5 lg:col-span-1">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Search className="w-3.5 h-3.5 text-indigo-400" /> Target Profile
          </h3>

          <div className="space-y-2">
            <label className="text-[11px] uppercase tracking-wider font-semibold text-slate-500" htmlFor="ats-role-select">Target Role</label>
            <select
              id="ats-role-select"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="w-full glass-input py-2.5 px-3 text-xs"
            >
              <option value="Software Engineer">Software Engineer</option>
              <option value="Frontend Engineer">Frontend Engineer</option>
              <option value="Data Scientist">Data Scientist</option>
              <option value="AI Engineer">AI Engineer</option>
              <option value="Cybersecurity Analyst">Cybersecurity Analyst</option>
              <option value="Product Manager">Product Manager</option>
            </select>
          </div>

          <div className="space-y-2">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-slate-500">Fast Testing Sets</span>
            <div className="flex flex-col gap-2 pt-1">
              {SAMPLE_RESUMES.map((sample, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSampleSelect(sample.text, sample.role)}
                  className="p-2.5 text-left rounded-xl bg-slate-950/40 hover:bg-indigo-950/20 border border-slate-900 hover:border-indigo-500/20 text-[11px] text-slate-400 hover:text-white transition-all cursor-pointer flex items-center justify-between group"
                >
                  <span className="truncate">{sample.name}</span>
                  <span className="text-[9px] px-1.5 py-0.5 bg-slate-900 rounded font-mono group-hover:text-indigo-300">Prefill</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Input TextArea */}
        <div className="lg:col-span-2">
          <div className="glass-card p-6 h-full flex flex-col justify-between space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Paste Resume Text Content</label>
              <textarea
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                placeholder="Paste plain text content of the resume you want to audit for ATS survivability..."
                className="w-full h-72 glass-input p-4 text-xs font-mono resize-none leading-relaxed"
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
                id="ats-check-submit"
                onClick={handleRunCheck}
                disabled={loading}
                className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 disabled:cursor-not-allowed text-white px-6 py-3 rounded-xl text-sm font-semibold shadow-lg shadow-indigo-600/20 flex items-center gap-2 cursor-pointer"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" /> Verifying ATS Filters...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" /> Run ATS Audit
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* Render ATS Report Result */}
      {report && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-8 pt-4"
        >
          {/* Dashboard Summary Card */}
          <div className="glass-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 bg-gradient-to-tr from-slate-900 to-emerald-950/25 border-emerald-900/20 shadow-2xl">
            <div className="space-y-2">
              <h3 className="font-display font-bold text-xl text-white">ATS Scorecard Generated</h3>
              <p className="text-xs text-slate-400 max-w-lg">
                Your resume was checked against ATS standard formatting criteria and keyword completeness for the role of **{targetRole}**.
              </p>
              
              <div className="flex gap-4 pt-2">
                <div className="px-3 py-1 bg-slate-950/40 border border-slate-900 rounded-lg text-xs font-medium text-slate-300">
                  Target: <span className="text-indigo-400 font-bold">{targetRole}</span>
                </div>
                <div className="px-3 py-1 bg-slate-950/40 border border-slate-900 rounded-lg text-xs font-medium text-slate-300 flex items-center gap-1.5">
                  Compatibility: 
                  <span className={`font-bold ${
                    report.compatibility === 'High' ? 'text-emerald-400' : report.compatibility === 'Medium' ? 'text-amber-400' : 'text-rose-400'
                  }`}>{report.compatibility}</span>
                </div>
              </div>
            </div>

            {/* Circular Progress Gauge */}
            <div className="flex items-center gap-4 bg-slate-950/60 p-4 rounded-2xl border border-slate-800/80">
              <div className="relative w-20 h-20 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="42" stroke="rgba(30, 41, 59, 0.7)" strokeWidth="6" fill="transparent" />
                  <circle
                    cx="50"
                    cy="50"
                    r="42"
                    stroke="#10b981"
                    strokeWidth="6"
                    strokeDasharray="264"
                    strokeDashoffset={264 - (264 * report.score) / 100}
                    strokeLinecap="round"
                    fill="transparent"
                  />
                </svg>
                <span className="absolute font-mono text-xl font-bold text-white">{report.score}%</span>
              </div>
              <div>
                <div className="text-xs uppercase font-semibold tracking-wider text-slate-500">Compatibility Score</div>
                <div className="text-sm font-bold text-white mt-0.5">
                  {report.score >= 80 ? "Survival Highly Likely" : report.score >= 60 ? "Moderate Danger" : "High Risk of Rejection"}
                </div>
              </div>
            </div>
          </div>

          {/* Keyword Match Highlights */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Keywords Analysis */}
            <div className="glass-card p-6">
              <h3 className="font-display font-bold text-base text-white mb-4 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-indigo-400" /> Critical Technical Keywords Detected
              </h3>
              
              <div className="grid grid-cols-2 gap-2.5">
                {report.keywordAnalysis.map((kw, idx) => (
                  <div 
                    key={idx} 
                    className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-between ${
                      kw.found 
                        ? 'bg-emerald-950/15 border-emerald-500/10 text-emerald-300' 
                        : 'bg-rose-950/15 border-rose-500/10 text-rose-300'
                    }`}
                  >
                    <span className="truncate pr-1">{kw.keyword}</span>
                    {kw.found ? (
                      <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    ) : (
                      <X className="w-4 h-4 text-rose-400 flex-shrink-0" />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Crucial Missing Keywords */}
            <div className="glass-card p-6">
              <h3 className="font-display font-bold text-base text-white mb-4 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-amber-500" /> Missing Role Keywords
              </h3>
              <p className="text-xs text-slate-400 mb-4">
                These keywords are heavily searched by recruiter algorithms for **{targetRole}** listings. Add these naturally inside your summary or bullet descriptions:
              </p>
              
              <div className="flex flex-wrap gap-2">
                {report.missingKeywords.map((kw, idx) => (
                  <span key={idx} className="px-3 py-1.5 bg-slate-950 border border-slate-900 rounded-xl text-xs font-mono text-amber-300">
                    + {kw}
                  </span>
                ))}
              </div>
            </div>

          </div>

          {/* Formatting Issues & Action Items Checklist */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* ATS Parsing Vulnerabilities */}
            <div className="glass-card p-6">
              <h3 className="font-display font-bold text-base text-white mb-4 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-rose-400" /> Layout Formatting Hazards
              </h3>
              <p className="text-xs text-slate-400 mb-4">
                Automated document parsers are easily confused by non-standard structural elements.
              </p>
              
              <div className="space-y-2.5">
                {report.formattingIssues.length > 0 ? (
                  report.formattingIssues.map((issue, idx) => (
                    <div key={idx} className="p-3 bg-slate-950/50 border border-slate-900 rounded-xl text-xs text-slate-300 flex items-start gap-2.5 leading-relaxed font-normal">
                      <span className="text-rose-500 font-bold">•</span>
                      <span>{issue}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-emerald-400 flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4" /> Layout is perfectly optimized for standard parsers.</p>
                )}
              </div>
            </div>

            {/* ATS Action items Checklist */}
            <div className="glass-card p-6">
              <h3 className="font-display font-bold text-base text-white mb-4 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-400" /> ATS Optimization Actions
              </h3>
              
              <div className="space-y-3">
                {report.improvements.map((action, idx) => (
                  <div key={idx} className="p-3.5 bg-indigo-950/10 border border-indigo-500/10 rounded-xl flex items-start gap-3 text-xs leading-relaxed font-normal text-slate-300">
                    <span className="font-mono text-indigo-400 font-bold">0{idx + 1}.</span>
                    <span>{action}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </motion.div>
      )}
    </div>
  );
}
