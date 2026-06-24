import { useState } from "react";
import { motion } from "motion/react";
import { 
  Map, Compass, Sparkles, CheckCircle2, AlertCircle, 
  BookOpen, FolderCheck, Calendar, ArrowRight, ExternalLink, RefreshCw 
} from "lucide-react";
import { CareerRoadmap } from "../types";

interface RoadmapProps {
  token: string;
}

export default function Roadmap({ token }: RoadmapProps) {
  const [targetRole, setTargetRole] = useState("Software Engineer");
  const [skills, setSkills] = useState("React, HTML, CSS, JavaScript");
  const [loading, setLoading] = useState(false);
  const [roadmap, setRoadmap] = useState<CareerRoadmap | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  // Local state for checking off roadmap progress items to gamify learning
  const [completedTopics, setCompletedTopics] = useState<string[]>([]);
  const [completedProjects, setCompletedProjects] = useState<string[]>([]);
  const [completedWeeks, setCompletedWeeks] = useState<number[]>([]);

  const handleToggleTopic = (topic: string) => {
    if (completedTopics.includes(topic)) {
      setCompletedTopics(completedTopics.filter(t => t !== topic));
    } else {
      setCompletedTopics([...completedTopics, topic]);
    }
  };

  const handleToggleProject = (proj: string) => {
    if (completedProjects.includes(proj)) {
      setCompletedProjects(completedProjects.filter(p => p !== proj));
    } else {
      setCompletedProjects([...completedProjects, proj]);
    }
  };

  const handleToggleWeek = (weekIdx: number) => {
    if (completedWeeks.includes(weekIdx)) {
      setCompletedWeeks(completedWeeks.filter(w => w !== weekIdx));
    } else {
      setCompletedWeeks([...completedWeeks, weekIdx]);
    }
  };

  const handleGenerateRoadmap = async () => {
    if (!targetRole.trim()) {
      setError("Please specify a target role first.");
      return;
    }

    setLoading(true);
    setError(null);
    setRoadmap(null);
    setCompletedTopics([]);
    setCompletedProjects([]);
    setCompletedWeeks([]);

    try {
      const response = await fetch("/api/skills/roadmap", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          targetRole,
          skills: skills.split(",").map(s => s.trim()).filter(Boolean)
        })
      });

      const result = await response.json();
      if (response.ok) {
        setRoadmap(result);
      } else {
        setError(result.error || "Failed to generate roadmap.");
      }
    } catch (err) {
      setError("Server connection failure. Ensure GEMINI_API_KEY is configured.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="roadmap-view" className="space-y-8 max-w-5xl mx-auto px-4 py-4">
      {/* Page Title */}
      <div className="space-y-1">
        <h2 className="font-display text-3xl font-bold tracking-tight text-white">AI Career Roadmap Generator</h2>
        <p className="text-sm text-slate-400">
          Synthesize personalized step-by-step learning schedules mapped across Beginner, Intermediate, and Advanced milestones.
        </p>
      </div>

      {/* Configuration Input */}
      <div className="glass-card p-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
        <div className="space-y-2">
          <label className="text-[11px] uppercase tracking-wider font-semibold text-slate-500" htmlFor="roadmap-role-input">Target Role</label>
          <input
            id="roadmap-role-input"
            type="text"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            placeholder="e.g. Senior Frontend Developer"
            className="w-full glass-input py-2.5 px-3 text-xs"
          />
        </div>

        <div className="space-y-2">
          <label className="text-[11px] uppercase tracking-wider font-semibold text-slate-500" htmlFor="roadmap-skills-input">Current Skills (comma separated)</label>
          <input
            id="roadmap-skills-input"
            type="text"
            value={skills}
            onChange={(e) => setSkills(e.target.value)}
            placeholder="React, Redux, Node, TypeScript"
            className="w-full glass-input py-2.5 px-3 text-xs"
          />
        </div>

        <div className="space-y-2">
          {error && (
            <div className="text-rose-400 text-xs font-semibold pb-1">{error}</div>
          )}
          <button
            id="roadmap-generate-submit"
            onClick={handleGenerateRoadmap}
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 disabled:cursor-not-allowed text-white py-3 rounded-xl text-xs font-semibold shadow-lg shadow-indigo-600/15 flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" /> Synthesizing Path...
              </>
            ) : (
              <>
                <Compass className="w-4 h-4" /> Generate Interactive Path
              </>
            )}
          </button>
        </div>
      </div>

      {roadmap ? (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-6"
        >
          {/* Timeline Milestones Steps - Left (2/3) */}
          <div className="lg:col-span-2 space-y-8 relative">
            <h3 className="font-display font-bold text-lg text-white flex items-center gap-2 mb-6">
              <Map className="w-5 h-5 text-indigo-400" /> Professional Transition Stepper
            </h3>

            {/* Stepper vertical timeline axis line */}
            <div className="absolute left-6 top-14 bottom-14 w-0.5 bg-slate-800/80 pointer-events-none hidden sm:block"></div>

            <div className="space-y-12">
              {roadmap.phases.map((phase, idx) => (
                <div key={idx} className="relative sm:pl-16 space-y-4">
                  {/* Circle number tag */}
                  <div className="absolute left-0 top-0.5 w-12 h-12 rounded-2xl bg-indigo-950/80 border border-indigo-500/30 flex items-center justify-center font-display font-bold text-indigo-400 text-base shadow-xl hidden sm:flex">
                    0{idx + 1}
                  </div>

                  <div className="glass-card p-6 space-y-4 hover:border-indigo-500/10 transition-colors">
                    <div className="flex flex-wrap justify-between items-start gap-2 border-b border-slate-900 pb-3">
                      <div>
                        <h4 className="font-display font-bold text-base text-white">{phase.title}</h4>
                        <p className="text-[11px] text-indigo-400 font-semibold tracking-wide uppercase mt-0.5">Objective: {phase.objective}</p>
                      </div>
                      <span className="px-2.5 py-1 bg-indigo-500/10 text-indigo-300 border border-indigo-500/10 rounded-lg text-[10px] font-bold uppercase tracking-wider font-mono">
                        {phase.duration}
                      </span>
                    </div>

                    {/* Checkable Topics */}
                    <div className="space-y-3">
                      <h5 className="text-[11px] uppercase font-bold tracking-wider text-slate-500 flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5" /> Topic Milestones Checkbox
                      </h5>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {phase.topics.map((topic, tIdx) => (
                          <button
                            key={tIdx}
                            onClick={() => handleToggleTopic(topic)}
                            className={`p-3 rounded-xl border text-left text-xs flex items-center gap-3 transition-all cursor-pointer ${
                              completedTopics.includes(topic)
                                ? 'bg-indigo-950/20 border-indigo-500/30 text-slate-200 line-through decoration-indigo-500/50'
                                : 'bg-slate-950/40 border-slate-900 text-slate-400 hover:text-white hover:border-slate-800'
                            }`}
                          >
                            <div className={`w-4.5 h-4.5 rounded border flex items-center justify-center ${
                              completedTopics.includes(topic) ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-slate-800'
                            }`}>
                              {completedTopics.includes(topic) && <CheckCircle2 className="w-3 h-3 text-white" />}
                            </div>
                            <span className="truncate">{topic}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Resources */}
                    {phase.resources && phase.resources.length > 0 && (
                      <div className="space-y-2">
                        <h5 className="text-[11px] uppercase font-bold tracking-wider text-slate-500">Recommended Resources</h5>
                        <div className="flex flex-wrap gap-2">
                          {phase.resources.map((res, rIdx) => (
                            <a
                              key={rIdx}
                              href={res.url || "https://coursera.org"}
                              target="_blank"
                              rel="noreferrer"
                              className="px-3 py-1.5 bg-slate-950 hover:bg-slate-900 border border-slate-900 text-[10px] text-slate-300 font-semibold rounded-lg flex items-center gap-1.5 transition-colors"
                            >
                              <span>{res.name} ({res.type})</span>
                              <ExternalLink className="w-3 h-3 text-slate-500" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Phase build challenge */}
                    {phase.projects && phase.projects.length > 0 && (
                      <div className="space-y-3 pt-2">
                        <h5 className="text-[11px] uppercase font-bold tracking-wider text-slate-500 flex items-center gap-1.5">
                          <FolderCheck className="w-3.5 h-3.5" /> Hands-On Build Challenge
                        </h5>
                        {phase.projects.map((proj, pIdx) => (
                          <button
                            key={pIdx}
                            onClick={() => handleToggleProject(proj.title)}
                            className={`w-full p-4 rounded-xl border text-left transition-all cursor-pointer flex items-start gap-4 ${
                              completedProjects.includes(proj.title)
                                ? 'bg-indigo-950/15 border-indigo-500/20 opacity-70'
                                : 'bg-slate-950/30 border-slate-900 hover:border-slate-800'
                            }`}
                          >
                            <div className={`mt-0.5 w-5 h-5 rounded-lg border flex items-center justify-center flex-shrink-0 ${
                              completedProjects.includes(proj.title) ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-slate-800'
                            }`}>
                              {completedProjects.includes(proj.title) && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
                            </div>
                            <div className="space-y-1">
                              <div className={`text-xs font-bold ${completedProjects.includes(proj.title) ? 'text-slate-400 line-through' : 'text-slate-200'}`}>
                                {proj.title}
                              </div>
                              <p className="text-[10px] text-slate-400 leading-relaxed font-normal">{proj.description}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Side Panels - Weekly Calendar & Certifications (1/3) */}
          <div className="space-y-6">
            
            {/* 4-Week Schedule Progress */}
            <div className="glass-card p-6.5 space-y-4">
              <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
                <Calendar className="w-5 h-5 text-indigo-400" /> Tactical Weekly Plan
              </h3>
              <p className="text-xs text-slate-400">
                Weekly breakdown check-list to stay on target with learning milestones:
              </p>

              <div className="space-y-3.5 pt-2">
                {roadmap.weeklyPlan.map((week, wIdx) => (
                  <button
                    key={wIdx}
                    onClick={() => handleToggleWeek(wIdx)}
                    className={`w-full p-3.5 rounded-xl border text-left text-xs leading-relaxed transition-all cursor-pointer flex items-start gap-3.5 ${
                      completedWeeks.includes(wIdx)
                        ? 'bg-indigo-950/20 border-indigo-500/20 text-slate-400 line-through'
                        : 'bg-slate-950/40 border-slate-900 text-slate-300 hover:border-slate-800'
                    }`}
                  >
                    <div className={`mt-0.5 w-4.5 h-4.5 rounded border flex items-center justify-center flex-shrink-0 ${
                      completedWeeks.includes(wIdx) ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-slate-800'
                    }`}>
                      {completedWeeks.includes(wIdx) && <CheckCircle2 className="w-3 h-3 text-white" />}
                    </div>
                    <span className="font-medium">{week}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Certifications Card */}
            {roadmap.recommendedCertifications && roadmap.recommendedCertifications.length > 0 && (
              <div className="glass-card p-6.5 space-y-3">
                <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-400 animate-pulse" /> Industry Certifications
                </h3>
                <p className="text-xs text-slate-400">
                  Boost profile credibility by studying for these key industry standard exams:
                </p>
                <div className="space-y-2 pt-1">
                  {roadmap.recommendedCertifications.map((cert, idx) => (
                    <div key={idx} className="p-3 bg-slate-950/40 border border-slate-900 rounded-xl text-xs text-slate-300 font-bold flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full"></span>
                      <span>{cert}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        </motion.div>
      ) : (
        <div className="glass-card p-12 text-center text-slate-400 flex flex-col items-center justify-center space-y-4 min-h-80">
          <Map className="w-12 h-12 text-slate-600 animate-pulse" />
          <div className="space-y-1">
            <h3 className="font-display font-bold text-base text-slate-300">No Active Roadmap Mapped</h3>
            <p className="text-xs text-slate-500 max-w-sm">
              Input your dream career role and present qualifications above to map a personalized multi-phase transition stepper.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
