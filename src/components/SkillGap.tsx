import { useState } from "react";
import { motion } from "motion/react";
import { 
  TrendingUp, Award, Sparkles, CheckCircle2, AlertCircle, 
  Plus, X, HelpCircle, RefreshCw, BarChart4 
} from "lucide-react";
import { SkillGapReport } from "../types";

interface SkillGapProps {
  token: string;
}

export default function SkillGap({ token }: SkillGapProps) {
  const [targetRole, setTargetRole] = useState("Software Engineer");
  const [skills, setSkills] = useState<string[]>(["React", "JavaScript", "HTML5", "CSS3"]);
  const [newSkill, setNewSkill] = useState("");
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<SkillGapReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAddSkill = () => {
    const trimmed = newSkill.trim();
    if (trimmed && !skills.includes(trimmed)) {
      setSkills([...skills, trimmed]);
      setNewSkill("");
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills(skills.filter(s => s !== skillToRemove));
  };

  const handleRunAnalysis = async () => {
    if (!targetRole.trim()) {
      setError("Please select or type a target role.");
      return;
    }

    setLoading(true);
    setError(null);
    setReport(null);

    try {
      const response = await fetch("/api/skills/gap", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          currentSkills: skills,
          targetRole
        })
      });

      const result = await response.json();
      if (response.ok) {
        setReport(result);
      } else {
        setError(result.error || "Failed to analyze skill gaps.");
      }
    } catch (err) {
      setError("Server request timeout. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="skill-gap-view" className="space-y-8 max-w-5xl mx-auto px-4 py-4">
      {/* Page Title */}
      <div className="space-y-1">
        <h2 className="font-display text-3xl font-bold tracking-tight text-white">Skill Gap Analysis</h2>
        <p className="text-sm text-slate-400">
          Compare your active skillset against target professional profiles to benchmark missing tech stack items and determine learning priorities.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Input Configuration */}
        <div className="glass-card p-6 space-y-6 lg:col-span-1">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <BarChart4 className="w-3.5 h-3.5 text-indigo-400" /> Career Goal
          </h3>

          <div className="space-y-2">
            <label className="text-[11px] uppercase tracking-wider font-semibold text-slate-500" htmlFor="gap-role-input">Target Role</label>
            <input
              id="gap-role-input"
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g. Data Scientist, AI Engineer"
              className="w-full glass-input py-2.5 px-3 text-xs"
            />
          </div>

          <div className="space-y-3 pt-2">
            <label className="text-[11px] uppercase tracking-wider font-semibold text-slate-500">Your Current Skills</label>
            
            {/* Skill tags */}
            <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto p-1 bg-slate-950/20 border border-slate-900 rounded-xl">
              {skills.length > 0 ? (
                skills.map((skill, idx) => (
                  <span key={idx} className="inline-flex items-center gap-1 px-2 py-0.5 bg-indigo-950/30 border border-indigo-500/10 rounded-md text-[10px] font-medium text-indigo-300">
                    {skill}
                    <button 
                      onClick={() => handleRemoveSkill(skill)}
                      className="text-indigo-400 hover:text-white cursor-pointer"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </span>
                ))
              ) : (
                <span className="text-[10px] text-slate-500 italic p-1">No skills listed yet. Add some below.</span>
              )}
            </div>

            {/* Input field to add skill */}
            <div className="flex gap-2">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddSkill()}
                placeholder="Add skill (e.g. Python, SQL)"
                className="flex-grow glass-input py-2 px-3 text-xs"
              />
              <button
                onClick={handleAddSkill}
                className="bg-indigo-600 hover:bg-indigo-500 text-white p-2 rounded-xl border border-indigo-600 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-rose-950/40 border border-rose-500/30 text-rose-200 px-3.5 py-2.5 rounded-xl text-xs flex gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            id="skill-gap-submit"
            onClick={handleRunAnalysis}
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 disabled:cursor-not-allowed text-white py-3 rounded-xl text-xs font-semibold shadow-lg shadow-indigo-600/15 flex items-center justify-center gap-2 transition-all cursor-pointer mt-2"
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" /> Benchmarking Gaps...
              </>
            ) : (
              <>
                <TrendingUp className="w-4 h-4" /> Benchmark Skill Gaps
              </>
            )}
          </button>
        </div>

        {/* Right Details Panel */}
        <div className="lg:col-span-2">
          {report ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className="space-y-6"
            >
              {/* Executive score summary */}
              <div className="glass-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6 bg-gradient-to-tr from-slate-900 to-indigo-950/20">
                <div className="space-y-2">
                  <h3 className="font-display font-bold text-lg text-white">Target Match Report</h3>
                  <p className="text-xs text-slate-400 leading-relaxed max-w-md">
                    We compared your current skill profile against industry standards for **{targetRole}** candidates.
                  </p>
                  <p className="text-xs text-indigo-300 font-medium italic pt-1">
                    "{report.summary}"
                  </p>
                </div>

                {/* Score gauge */}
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
                        strokeDashoffset={264 - (264 * report.matchPercentage) / 100}
                        strokeLinecap="round"
                        fill="transparent"
                      />
                    </svg>
                    <span className="absolute font-mono text-base font-bold text-white">{report.matchPercentage}%</span>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase font-semibold tracking-wider text-slate-500">Skill Match</div>
                    <div className="text-xs font-bold text-slate-300 mt-0.5">
                      {report.matchPercentage >= 75 ? "Strong Candidate" : report.matchPercentage >= 50 ? "Medium Fit" : "High Skill Deficit"}
                    </div>
                  </div>
                </div>
              </div>

              {/* Missing Skills breakdown */}
              <div className="glass-card p-6 space-y-4">
                <h3 className="font-display font-bold text-base text-white">Core Competencies Identified For Development</h3>
                
                <div className="space-y-4 pt-2">
                  {report.missingSkills.length > 0 ? (
                    report.missingSkills.map((item, idx) => (
                      <div key={idx} className="p-4 bg-slate-950/40 border border-slate-900 rounded-xl space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-sm font-bold text-white">{item.skill}</span>
                          
                          <div className="flex gap-2">
                            {/* Priority tag */}
                            <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                              item.priority === 'High' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/10' :
                              item.priority === 'Medium' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/10' :
                              'bg-blue-500/10 text-blue-400 border border-blue-500/10'
                            }`}>
                              Priority: {item.priority}
                            </span>
                            
                            {/* Difficulty tag */}
                            <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                              item.difficulty === 'Hard' ? 'bg-red-500/10 text-red-400 border border-red-500/10' :
                              item.difficulty === 'Medium' ? 'bg-purple-500/10 text-purple-400 border border-purple-500/10' :
                              'bg-emerald-500/10 text-emerald-400 border border-emerald-500/10'
                            }`}>
                              {item.difficulty} Effort
                            </span>
                          </div>
                        </div>
                        
                        <p className="text-xs text-slate-400 leading-relaxed font-normal">
                          {item.description}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-12 text-slate-400 space-y-2">
                      <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                      <div className="font-bold">No Core Gaps Detected!</div>
                      <p className="text-xs text-slate-500">Your profile perfectly matches standard configurations for **{targetRole}** listings.</p>
                    </div>
                  )}
                </div>
              </div>

            </motion.div>
          ) : (
            <div className="glass-card p-12 text-center text-slate-400 flex flex-col items-center justify-center space-y-4 h-full min-h-80">
              <TrendingUp className="w-12 h-12 text-slate-600 animate-pulse" />
              <div className="space-y-1">
                <h3 className="font-display font-bold text-base text-slate-300">Ready to Benchmark</h3>
                <p className="text-xs text-slate-500 max-w-sm">
                  Specify your career goals and current skill inventory to generate a complete visual gap report.
                </p>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
