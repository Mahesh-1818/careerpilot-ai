import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { 
  Trophy, Award, Flame, FileText, CheckCircle2, ChevronRight, 
  Map, Mic, ShieldCheck, Sparkles, AlertCircle, RefreshCw 
} from "lucide-react";

interface DashboardProps {
  token: string;
  onNavigate: (view: string) => void;
}

interface Badge {
  id: string;
  name: string;
  unlocked: boolean;
  icon: string;
}

interface SkillProgress {
  name: string;
  completed: number;
}

interface DashboardData {
  resumeScore: number;
  atsScore: number;
  interviewScore: number;
  careerReadiness: number;
  skillProgress: SkillProgress[];
  streak: number;
  badges: Badge[];
}

export default function Dashboard({ token, onNavigate }: DashboardProps) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/analytics/dashboard', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.ok) {
        const result = await response.json();
        setData(result);
      } else {
        setError('Failed to fetch dashboard intelligence.');
      }
    } catch (err) {
      setError('Server response timeout. Please reload.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [token]);

  if (loading) {
    return (
      <div id="dashboard-loading" className="flex flex-col items-center justify-center py-24 space-y-4">
        <RefreshCw className="w-8 h-8 text-indigo-500 animate-spin" />
        <p className="text-slate-400 text-sm">Synthesizing profile metrics...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div id="dashboard-error" className="glass-card p-8 flex flex-col items-center max-w-md mx-auto text-center mt-12">
        <AlertCircle className="w-12 h-12 text-rose-500 mb-4" />
        <h3 className="font-display font-bold text-lg text-white mb-2">Failed to Sync Dashboard</h3>
        <p className="text-slate-400 text-sm mb-6">{error || 'Unknown telemetry sync error.'}</p>
        <button
          onClick={fetchDashboardData}
          className="bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2 rounded-xl text-sm font-semibold transition-colors flex items-center gap-2 cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" /> Retry Connection
        </button>
      </div>
    );
  }

  return (
    <div id="dashboard-view" className="space-y-8 max-w-5xl mx-auto px-4 py-4">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-gradient-to-tr from-slate-900 to-indigo-950/40 p-6 rounded-2xl border border-indigo-900/30 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 blur-3xl pointer-events-none"></div>
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-indigo-400 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
            Active Career Readiness Monitoring
          </div>
          <h2 className="font-display text-2xl md:text-3xl font-bold tracking-tight text-white leading-none">
            Welcome to Your AI Command Center
          </h2>
          <p className="text-sm text-slate-400 max-w-xl">
            Analyze your resume, prepare for specific technical and behavioral interview sessions, and track learning accomplishments in one unified portal.
          </p>
        </div>
        
        {/* Streak Counter */}
        <div className="flex items-center gap-4 bg-slate-950/60 px-5 py-3 rounded-xl border border-slate-800/80 w-fit self-start md:self-center">
          <div className="bg-orange-500/15 p-2 rounded-lg">
            <Flame className="w-6 h-6 text-orange-500" />
          </div>
          <div>
            <div className="font-mono text-xl font-bold text-white leading-none">{data.streak} Days</div>
            <div className="text-[10px] text-slate-500 uppercase font-semibold tracking-wider">Active Practice Streak</div>
          </div>
        </div>
      </div>

      {/* Main Core Score Dashboard Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        
        {/* Career Readiness Meter - Left Column (occupies 1 card height) */}
        <div className="glass-card p-6 flex flex-col items-center justify-center text-center space-y-4 md:col-span-1">
          <h3 className="font-display font-bold text-sm text-slate-400 uppercase tracking-wider">Readiness Index</h3>
          
          <div className="relative w-36 h-36 flex items-center justify-center">
            {/* SVG Ring Progress */}
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="42"
                stroke="rgba(30, 41, 59, 0.7)"
                strokeWidth="7"
                fill="transparent"
              />
              <circle
                cx="50"
                cy="50"
                r="42"
                stroke="url(#readiness-gradient)"
                strokeWidth="7"
                strokeDasharray="264"
                strokeDashoffset={264 - (264 * data.careerReadiness) / 100}
                strokeLinecap="round"
                fill="transparent"
                className="transition-all duration-1000 ease-out"
              />
              <defs>
                <linearGradient id="readiness-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#d946ef" />
                </linearGradient>
              </defs>
            </svg>
            
            <div className="absolute text-center">
              <span className="text-3xl font-mono font-bold text-white tracking-tight">{data.careerReadiness}</span>
              <span className="text-xs text-slate-500 font-bold block">%</span>
            </div>
          </div>
          
          <p className="text-xs text-slate-500 leading-relaxed px-2">
            Weighted index from completed resume audits, interview practices, and skill benchmarks.
          </p>
        </div>

        {/* 3 Quick Core Metrics: Resume, ATS, Interview */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 md:col-span-3">
          
          {/* Resume Score Card */}
          <div className="glass-card p-5 flex flex-col justify-between hover:border-indigo-500/20 transition-all duration-300">
            <div className="flex justify-between items-start mb-4">
              <div className="bg-blue-500/10 p-2.5 rounded-xl border border-blue-500/10">
                <FileText className="w-5 h-5 text-blue-400" />
              </div>
              <span className="font-mono text-2xl font-bold text-blue-400">{data.resumeScore || '—'}/100</span>
            </div>
            <div>
              <h4 className="font-display font-bold text-base text-white">AI Resume Score</h4>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Score of extracted personal details, clear project scopes, and credentials completeness.
              </p>
            </div>
            <button
              onClick={() => onNavigate('resume')}
              className="mt-4 text-xs font-semibold text-indigo-400 hover:text-indigo-300 inline-flex items-center gap-1 cursor-pointer self-start group"
            >
              Analyze Resume <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>

          {/* ATS Score Card */}
          <div className="glass-card p-5 flex flex-col justify-between hover:border-indigo-500/20 transition-all duration-300">
            <div className="flex justify-between items-start mb-4">
              <div className="bg-emerald-500/10 p-2.5 rounded-xl border border-emerald-500/10">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
              </div>
              <span className="font-mono text-2xl font-bold text-emerald-400">{data.atsScore || '—'}/100</span>
            </div>
            <div>
              <h4 className="font-display font-bold text-base text-white">ATS Score</h4>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Survival match probability. Highlights keyword densities, layout issues, and headers formatting.
              </p>
            </div>
            <button
              onClick={() => onNavigate('ats')}
              className="mt-4 text-xs font-semibold text-indigo-400 hover:text-indigo-300 inline-flex items-center gap-1 cursor-pointer self-start group"
            >
              Run ATS Scanner <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>

          {/* Mock Interview Score Card */}
          <div className="glass-card p-5 flex flex-col justify-between hover:border-indigo-500/20 transition-all duration-300">
            <div className="flex justify-between items-start mb-4">
              <div className="bg-pink-500/10 p-2.5 rounded-xl border border-pink-500/10">
                <Mic className="w-5 h-5 text-pink-400" />
              </div>
              <span className="font-mono text-2xl font-bold text-pink-400">{data.interviewScore || '—'}/100</span>
            </div>
            <div>
              <h4 className="font-display font-bold text-base text-white">Interview Performance</h4>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Average confidence and structured delivery evaluation across mock simulation sessions.
              </p>
            </div>
            <button
              onClick={() => onNavigate('interview')}
              className="mt-4 text-xs font-semibold text-indigo-400 hover:text-indigo-300 inline-flex items-center gap-1 cursor-pointer self-start group"
            >
              Start Simulator <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>

        </div>
      </div>

      {/* Gamification Badges & Sub-chart */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Skill Progress Tracker Chart */}
        <div className="glass-card p-6.5">
          <h3 className="font-display font-bold text-base text-white mb-4 flex items-center gap-2">
            <Award className="w-5 h-5 text-indigo-400" /> Topic Progress Benchmarks
          </h3>
          
          <div className="space-y-4 pt-2">
            {data.skillProgress.map((prog, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-slate-300">{prog.name}</span>
                  <span className="font-mono text-slate-400">{prog.completed}%</span>
                </div>
                <div className="h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800/60">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${prog.completed}%` }}
                    transition={{ duration: 1, delay: 0.1 * idx }}
                    className="h-full bg-gradient-to-r from-indigo-500 to-fuchsia-500 rounded-full"
                  />
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-6 p-3 bg-slate-950/40 rounded-xl border border-slate-900 flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
            <p className="text-[11px] leading-relaxed text-slate-400">
              Complete your first **Skill Gap analysis** or customize an AI-generated **Learning Roadmap** to unlock the Advanced Domain progress indices.
            </p>
          </div>
        </div>

        {/* Unlocked Badges Panel */}
        <div className="glass-card p-6.5">
          <h3 className="font-display font-bold text-base text-white mb-4 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-indigo-400" /> Career Milestones Unlocked
          </h3>
          
          <div className="grid grid-cols-2 gap-4">
            {data.badges.map((badge) => (
              <div 
                key={badge.id}
                className={`p-4 rounded-xl border flex items-center gap-3 transition-all ${
                  badge.unlocked 
                    ? 'bg-indigo-950/20 border-indigo-500/20 text-white' 
                    : 'bg-slate-950/40 border-slate-900 text-slate-500 opacity-60'
                }`}
              >
                <div className={`p-2 rounded-lg ${
                  badge.unlocked ? 'bg-indigo-500/15' : 'bg-slate-900'
                }`}>
                  <Trophy className={`w-5 h-5 ${badge.unlocked ? 'text-indigo-400' : 'text-slate-600'}`} />
                </div>
                <div>
                  <div className="text-xs font-bold leading-tight">{badge.name}</div>
                  <div className="text-[10px] uppercase font-semibold tracking-wider text-slate-500 mt-0.5">
                    {badge.unlocked ? 'Unlocked' : 'Locked'}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 text-center">
            <button
              onClick={() => onNavigate('roadmap')}
              className="text-xs font-semibold text-slate-300 hover:text-white inline-flex items-center gap-1 cursor-pointer group"
            >
              Generate Custom Learning Roadmap <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
