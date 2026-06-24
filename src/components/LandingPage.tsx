import { motion } from "motion/react";
import { Sparkles, FileText, Brain, Compass, TrendingUp, Cpu, Target, Award, ArrowRight } from "lucide-react";

interface LandingPageProps {
  onStart: (view: 'login' | 'register') => void;
}

export default function LandingPage({ onStart }: LandingPageProps) {
  const features = [
    {
      icon: <FileText className="w-6 h-6 text-indigo-400" />,
      title: "AI Resume Analyzer",
      description: "Extract personal information, check structural integrity, identify skill strengths, and spot grammar slip-ups with detailed recommendations."
    },
    {
      icon: <Target className="w-6 h-6 text-violet-400" />,
      title: "ATS Compatibility Checker",
      description: "Verify if your resume survives automated scanners. Get deep keyword match reports, formatting issues, and simple action lists."
    },
    {
      icon: <Brain className="w-6 h-6 text-fuchsia-400" />,
      title: "AI Mock Interview System",
      description: "Practice role-specific mock interviews (Technical, Behavioral, HR) with intelligent feedback, confidence scoring, and audio transcripts."
    },
    {
      icon: <Compass className="w-6 h-6 text-pink-400" />,
      title: "Career Roadmap Generator",
      description: "Input your career goals to chart custom learning timelines with recommended materials, industry milestones, and weekly action items."
    },
    {
      icon: <TrendingUp className="w-6 h-6 text-teal-400" />,
      title: "Skill Gap Analysis",
      description: "Benchmark your skills against standard industry roles to pinpoint immediate missing competencies and evaluate learning difficulty."
    },
    {
      icon: <Award className="w-6 h-6 text-emerald-400" />,
      title: "Gamified Learning Tracks",
      description: "Stay motivated with career readiness scores, professional badges, progress streak counters, and weekly study plans."
    }
  ];

  return (
    <div id="landing-page" className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between overflow-hidden relative">
      {/* Decorative background grid & glow spheres */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-40"></div>
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-indigo-900/15 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-fuchsia-900/15 blur-[120px] pointer-events-none"></div>

      {/* Header Bar */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-6 py-6 flex justify-between items-center border-b border-slate-900">
        <div className="flex items-center gap-2">
          <div className="bg-gradient-to-tr from-indigo-500 to-fuchsia-500 p-2.5 rounded-xl shadow-lg shadow-indigo-500/20">
            <Cpu className="w-6 h-6 text-white" />
          </div>
          <span className="font-display font-bold text-xl tracking-tight bg-gradient-to-r from-white via-slate-100 to-indigo-300 bg-clip-text text-transparent">
            CareerPilot AI
          </span>
        </div>
        <div className="flex items-center gap-4">
          <button
            id="header-login-btn"
            onClick={() => onStart('login')}
            className="text-sm font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            Log In
          </button>
          <button
            id="header-register-btn"
            onClick={() => onStart('register')}
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-sm font-medium shadow-lg shadow-indigo-600/20 transition-all cursor-pointer"
          >
            Sign Up Free
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 pt-16 pb-24 flex-grow flex flex-col justify-center">
        <div className="text-center max-w-3xl mx-auto space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-950/40 border border-indigo-500/30 text-xs font-semibold text-indigo-300 uppercase tracking-widest shadow-inner"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
            Next-Gen Career Intelligence
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="font-display text-4xl sm:text-6xl font-bold tracking-tight text-white leading-[1.1]"
          >
            Navigate Your Career with <br />
            <span className="bg-gradient-to-r from-indigo-400 via-fuchsia-400 to-pink-500 bg-clip-text text-transparent">
              Precision AI Coaching
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="text-lg text-slate-400 font-normal leading-relaxed"
          >
            Unlock resume audits, real-time ATS optimization, automated career roadmaps, mock voice interviews, and hyper-personalized learning advice to master your field.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 justify-center pt-4"
          >
            <button
              id="hero-cta-get-started"
              onClick={() => onStart('register')}
              className="group bg-gradient-to-r from-indigo-600 to-fuchsia-600 hover:from-indigo-500 hover:to-fuchsia-500 text-white px-8 py-4 rounded-2xl font-semibold shadow-2xl shadow-indigo-500/10 flex items-center justify-center gap-2.5 transition-all duration-300 cursor-pointer"
            >
              Get Started Now
              <ArrowRight className="w-5 h-5 text-indigo-100 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              id="hero-cta-demo"
              onClick={() => onStart('login')}
              className="bg-slate-900 hover:bg-slate-800 text-slate-200 px-8 py-4 rounded-2xl font-semibold border border-slate-800 transition-all cursor-pointer"
            >
              Explore Dashboard
            </button>
          </motion.div>
        </div>

        {/* Feature Highlights Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-24">
          {features.map((feature, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 * idx }}
              className="glass-card p-6.5 hover:border-indigo-500/30 transition-all group hover:-translate-y-1 duration-300"
            >
              <div className="p-3 bg-slate-950/60 w-fit rounded-xl border border-slate-800 group-hover:border-indigo-500/20 transition-all mb-5">
                {feature.icon}
              </div>
              <h3 className="font-display font-bold text-lg text-white mb-2 tracking-tight group-hover:text-indigo-300 transition-all">
                {feature.title}
              </h3>
              <p className="text-sm leading-relaxed text-slate-400 font-normal">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full border-t border-slate-900 py-8 px-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <p>© 2026 CareerPilot AI. Powered by Google Gemini 3.5 Flash.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-slate-300 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-slate-300 transition-colors">Terms of Use</a>
            <a href="#" className="hover:text-slate-300 transition-colors">Contact Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
