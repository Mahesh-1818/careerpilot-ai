import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Cpu, FileText, ShieldCheck, Brain, Compass, TrendingUp, 
  Briefcase, Globe, Linkedin, Bot, User, LogOut, Menu, X, 
  Sparkles, Grid 
} from "lucide-react";

// Import sub-components
import LandingPage from "./components/LandingPage";
import Auth from "./components/Auth";
import Dashboard from "./components/Dashboard";
import ResumeAnalyzer from "./components/ResumeAnalyzer";
import ATSChecker from "./components/ATSChecker";
import SkillGap from "./components/SkillGap";
import Roadmap from "./components/Roadmap";
import InterviewSimulator from "./components/InterviewSimulator";
import JobMatching from "./components/JobMatching";
import PortfolioAnalyzer from "./components/PortfolioAnalyzer";
import LinkedInOptimizer from "./components/LinkedInOptimizer";
import AIChatAssistant from "./components/AIChatAssistant";
import UserProfileComponent from "./components/UserProfileComponent";

type ViewState = 
  | 'landing' 
  | 'login' 
  | 'register' 
  | 'dashboard' 
  | 'resume' 
  | 'ats' 
  | 'interview' 
  | 'roadmap' 
  | 'skills' 
  | 'jobs' 
  | 'portfolio' 
  | 'linkedin' 
  | 'assistant' 
  | 'profile';

export default function App() {
  const [view, setView] = useState<ViewState>('landing');
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<any | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Restore session from LocalStorage
  useEffect(() => {
    const savedToken = localStorage.getItem("career_pilot_token");
    const savedUser = localStorage.getItem("career_pilot_user");
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
      setView('dashboard');
    }
  }, []);

  const handleAuthSuccess = (newToken: string, newUser: any) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem("career_pilot_token", newToken);
    localStorage.setItem("career_pilot_user", JSON.stringify(newUser));
    setView('dashboard');
  };

  const handleLogOut = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem("career_pilot_token");
    localStorage.removeItem("career_pilot_user");
    setView('landing');
    setMobileMenuOpen(false);
  };

  const handleProfileUpdate = (updatedUser: any) => {
    setUser(updatedUser);
    localStorage.setItem("career_pilot_user", JSON.stringify(updatedUser));
  };

  // Sidebar navigation options
  const navItems = [
    { id: 'dashboard', label: 'Analytics Dashboard', icon: <Grid className="w-4 h-4" /> },
    { id: 'resume', label: 'AI Resume Analyzer', icon: <FileText className="w-4 h-4" /> },
    { id: 'ats', label: 'ATS Score Checker', icon: <ShieldCheck className="w-4 h-4" /> },
    { id: 'interview', label: 'AI Mock Interviews', icon: <Brain className="w-4 h-4" /> },
    { id: 'roadmap', label: 'Interactive Roadmap', icon: <Compass className="w-4 h-4" /> },
    { id: 'skills', label: 'Skill Gap Analysis', icon: <TrendingUp className="w-4 h-4" /> },
    { id: 'jobs', label: 'Job Match Finder', icon: <Briefcase className="w-4 h-4" /> },
    { id: 'portfolio', label: 'Portfolio & GitHub', icon: <Globe className="w-4 h-4" /> },
    { id: 'linkedin', label: 'LinkedIn Optimizer', icon: <Linkedin className="w-4 h-4" /> },
    { id: 'assistant', label: 'AI Coach Chat', icon: <Bot className="w-4 h-4" /> },
    { id: 'profile', label: 'Profile Settings', icon: <User className="w-4 h-4" /> },
  ];

  // Helper to render the appropriate active content page
  const renderActiveView = () => {
    if (!token) {
      if (view === 'login' || view === 'register') {
        return (
          <Auth 
            initialMode={view} 
            onBack={() => setView('landing')} 
            onAuthSuccess={handleAuthSuccess} 
          />
        );
      }
      return <LandingPage onStart={(mode) => setView(mode)} />;
    }

    switch (view) {
      case 'dashboard':
        return <Dashboard token={token} onNavigate={(destination) => setView(destination as any)} />;
      case 'resume':
        return <ResumeAnalyzer token={token} />;
      case 'ats':
        return <ATSChecker token={token} />;
      case 'interview':
        return <InterviewSimulator token={token} />;
      case 'roadmap':
        return <Roadmap token={token} />;
      case 'skills':
        return <SkillGap token={token} />;
      case 'jobs':
        return <JobMatching token={token} />;
      case 'portfolio':
        return <PortfolioAnalyzer token={token} />;
      case 'linkedin':
        return <LinkedInOptimizer token={token} />;
      case 'assistant':
        return <AIChatAssistant token={token} />;
      case 'profile':
        return (
          <UserProfileComponent 
            token={token} 
            initialUser={user} 
            onProfileUpdate={handleProfileUpdate} 
          />
        );
      default:
        return <Dashboard token={token} onNavigate={(destination) => setView(destination as any)} />;
    }
  };

  const currentNavLabel = navItems.find(item => item.id === view)?.label || "CareerPilot AI Command";

  return (
    <div id="careerpilot-app" className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      
      {!token ? (
        /* Guest Unauthenticated Views */
        <div className="w-full flex-grow">
          {renderActiveView()}
        </div>
      ) : (
        /* Authenticated Full-SaaS Portal View with Sidebar layout */
        <div className="flex flex-col md:flex-row flex-grow min-h-screen relative">
          
          {/* Mobile top navigation header */}
          <header className="md:hidden flex items-center justify-between px-6 py-4 bg-slate-900/80 border-b border-slate-800 backdrop-blur sticky top-0 z-40">
            <div className="flex items-center gap-2">
              <div className="bg-gradient-to-tr from-indigo-500 to-fuchsia-500 p-1.5 rounded-lg shadow-md">
                <Cpu className="w-4 h-4 text-white" />
              </div>
              <span className="font-display font-bold text-sm tracking-tight text-white">CareerPilot AI</span>
            </div>
            
            <button
              id="mobile-nav-toggle-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300 transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </header>

          {/* Desktop Left Sidebar Panel */}
          <aside className="hidden md:flex flex-col justify-between w-64 bg-slate-950 border-r border-slate-900 p-6 h-screen sticky top-0 flex-shrink-0">
            <div className="space-y-8">
              {/* Logo branding */}
              <div className="flex items-center gap-2.5 pb-2">
                <div className="bg-gradient-to-tr from-indigo-500 to-fuchsia-500 p-2 rounded-xl shadow-lg shadow-indigo-500/15">
                  <Cpu className="w-5 h-5 text-white" />
                </div>
                <div className="flex flex-col">
                  <span className="font-display font-bold text-base tracking-tight text-white leading-none">CareerPilot AI</span>
                  <span className="text-[9px] uppercase tracking-wider text-slate-500 font-semibold mt-1">Smart Copilot</span>
                </div>
              </div>

              {/* Sidebar Menu items */}
              <nav className="space-y-1.5">
                {navItems.map((item) => {
                  const isActive = view === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setView(item.id as any)}
                      className={`w-full text-left px-4 py-3 rounded-xl text-xs font-semibold flex items-center gap-3 transition-all cursor-pointer ${
                        isActive 
                          ? 'bg-indigo-600/15 border border-indigo-500/20 text-indigo-300 shadow-inner' 
                          : 'border border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                      }`}
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Profile configuration footer block in sidebar */}
            <div className="border-t border-slate-900 pt-5 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center font-bold text-xs text-indigo-400">
                  {user?.name ? user.name.charAt(0).toUpperCase() : 'P'}
                </div>
                <div className="min-w-0 flex-grow">
                  <div className="text-xs font-bold text-white truncate leading-none">{user?.name || 'Candidate'}</div>
                  <div className="text-[10px] text-slate-500 truncate mt-1">
                    {user?.profile?.targetRole || 'Software Engineer'}
                  </div>
                </div>
              </div>

              <button
                id="sidebar-logout-btn"
                onClick={handleLogOut}
                className="w-full bg-slate-950 border border-slate-900 hover:border-rose-500/10 hover:bg-rose-950/10 text-slate-500 hover:text-rose-400 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2.5 transition-all cursor-pointer"
              >
                <LogOut className="w-4 h-4" /> Log Out Session
              </button>
            </div>
          </aside>

          {/* Mobile responsive drawer overlay sidebar */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-30 md:hidden"
                onClick={() => setMobileMenuOpen(false)}
              >
                <motion.div
                  initial={{ x: "-100%" }}
                  animate={{ x: 0 }}
                  exit={{ x: "-100%" }}
                  transition={{ type: "spring", bounce: 0, duration: 0.4 }}
                  className="w-72 bg-slate-950 border-r border-slate-900 p-6 h-full flex flex-col justify-between"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="space-y-8">
                    {/* Header menu button */}
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <Cpu className="w-5 h-5 text-indigo-400" />
                        <span className="font-display font-bold text-base text-white">CareerPilot AI</span>
                      </div>
                      <button
                        onClick={() => setMobileMenuOpen(false)}
                        className="p-1 text-slate-500 hover:text-white cursor-pointer"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    {/* Navigation tags */}
                    <nav className="space-y-1">
                      {navItems.map((item) => {
                        const isActive = view === item.id;
                        return (
                          <button
                            key={item.id}
                            onClick={() => {
                              setView(item.id as any);
                              setMobileMenuOpen(false);
                            }}
                            className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-3 transition-all cursor-pointer ${
                              isActive 
                                ? 'bg-indigo-600/15 border border-indigo-500/20 text-indigo-300' 
                                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                            }`}
                          >
                            {item.icon}
                            <span>{item.label}</span>
                          </button>
                        );
                      })}
                    </nav>
                  </div>

                  {/* Profile block */}
                  <div className="border-t border-slate-900 pt-5 space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center font-bold text-xs text-indigo-400">
                        {user?.name ? user.name.charAt(0).toUpperCase() : 'P'}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-white leading-none">{user?.name}</div>
                        <div className="text-[10px] text-slate-500 mt-1">{user?.profile?.targetRole}</div>
                      </div>
                    </div>

                    <button
                      id="mobile-drawer-logout"
                      onClick={handleLogOut}
                      className="w-full bg-slate-950 border border-slate-900 hover:bg-rose-950/10 hover:text-rose-400 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" /> Log Out
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Main Workspace Content Area */}
          <main className="flex-grow p-4 md:p-8 h-screen overflow-y-auto w-full md:max-w-none">
            {/* Top Bar showing view label */}
            <div className="max-w-5xl mx-auto flex items-center justify-between pb-6 mb-6 border-b border-slate-900/80 hidden md:flex">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                CareerPilot SaaS Portal &gt; {currentNavLabel}
              </span>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
                <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
                <span>AI Core Active</span>
              </div>
            </div>

            {/* Dynamic visual page container */}
            <div className="relative z-10">
              {renderActiveView()}
            </div>
          </main>

        </div>
      )}
    </div>
  );
}
