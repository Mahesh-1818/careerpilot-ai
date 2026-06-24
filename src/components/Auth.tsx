import React, { useState } from "react";
import { motion } from "motion/react";
import { Mail, Lock, User, Cpu, Sparkles, KeyRound, AlertCircle, ArrowLeft } from "lucide-react";

interface AuthProps {
  initialMode: 'login' | 'register';
  onBack: () => void;
  onAuthSuccess: (token: string, user: any) => void;
}

export default function Auth({ initialMode, onBack, onAuthSuccess }: AuthProps) {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleDemoLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      // Create or log in with demo account
      const regResponse = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'demo@careerpilot.ai',
          password: 'demopassword123',
          name: 'Demo Pilot'
        })
      });
      
      if (regResponse.status === 201) {
        const data = await regResponse.json();
        onAuthSuccess(data.token, data.user);
        return;
      }
      
      // If already registered, log in
      const loginResponse = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'demo@careerpilot.ai',
          password: 'demopassword123'
        })
      });

      const data = await loginResponse.json();
      if (loginResponse.ok) {
        onAuthSuccess(data.token, data.user);
      } else {
        setError(data.error || 'Failed to authenticate');
      }
    } catch (err) {
      setError('Connection to Express backend failed. Make sure the server is online.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    
    if (mode === 'forgot') {
      if (!email) {
        setError('Please enter your email address.');
        return;
      }
      setLoading(true);
      try {
        const response = await fetch('/api/auth/forgot-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email })
        });
        const data = await response.json();
        if (response.ok) {
          setSuccessMsg(data.message);
        } else {
          setError(data.error || 'Failed to request reset.');
        }
      } catch (err) {
        setError('Server request failed.');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (mode === 'register' && (!name || !email || !password)) {
      setError('Please fill in all registration fields.');
      return;
    }
    if (mode === 'login' && (!email || !password)) {
      setError('Please enter both email and password.');
      return;
    }

    setLoading(true);
    const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
    const payload = mode === 'register' ? { name, email, password } : { email, password };

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      if (response.ok) {
        onAuthSuccess(data.token, data.user);
      } else {
        setError(data.error || 'Authentication failed. Please check credentials.');
      }
    } catch (err) {
      setError('Server communication failure. Please verify backend status.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="auth-page" className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center px-4 relative overflow-hidden">
      {/* Glow Effects */}
      <div className="absolute top-[-20%] left-[-20%] w-[600px] h-[600px] rounded-full bg-indigo-900/10 blur-[130px] pointer-events-none"></div>
      <div className="absolute bottom-[-20%] right-[-20%] w-[600px] h-[600px] rounded-full bg-fuchsia-900/10 blur-[130px] pointer-events-none"></div>

      {/* Navigation Return Button */}
      <button
        id="auth-back-btn"
        onClick={onBack}
        className="absolute top-6 left-6 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors cursor-pointer group"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
        Back to Landing Page
      </button>

      {/* Main card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md glass-card p-8 relative z-10"
      >
        <div className="flex flex-col items-center mb-8">
          <div className="bg-gradient-to-tr from-indigo-500 to-fuchsia-500 p-3 rounded-2xl shadow-xl shadow-indigo-500/15 mb-4">
            <Cpu className="w-8 h-8 text-white" />
          </div>
          <h2 className="font-display font-bold text-2xl text-white tracking-tight">
            {mode === 'login' ? 'Welcome Back' : mode === 'register' ? 'Create Your Pilot Account' : 'Recover Account Password'}
          </h2>
          <p className="text-sm text-slate-400 text-center mt-1">
            {mode === 'login' && 'Unlock AI audits, mock interviews, and personalized coaching.'}
            {mode === 'register' && 'Enter your information below to begin your AI-guided journey.'}
            {mode === 'forgot' && 'Provide your email to receive recovery instructions.'}
          </p>
        </div>

        {error && (
          <div className="bg-rose-950/40 border border-rose-500/30 text-rose-200 px-4 py-3 rounded-xl flex items-start gap-3 text-sm mb-6">
            <AlertCircle className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="bg-emerald-950/40 border border-emerald-500/30 text-emerald-200 px-4 py-3 rounded-xl flex items-start gap-3 text-sm mb-6 animate-pulse">
            <Sparkles className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {mode === 'register' && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400" htmlFor="auth-name-input">Full Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input
                  id="auth-name-input"
                  type="text"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full glass-input pl-11 py-3 px-4 text-sm"
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400" htmlFor="auth-email-input">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
              <input
                id="auth-email-input"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full glass-input pl-11 py-3 px-4 text-sm"
              />
            </div>
          </div>

          {mode !== 'forgot' && (
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-400" htmlFor="auth-password-input">Password</label>
                {mode === 'login' && (
                  <button
                    id="auth-forgot-trigger"
                    type="button"
                    onClick={() => setMode('forgot')}
                    className="text-xs font-medium text-indigo-400 hover:text-indigo-300 cursor-pointer"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input
                  id="auth-password-input"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full glass-input pl-11 py-3 px-4 text-sm"
                />
              </div>
            </div>
          )}

          <button
            id="auth-submit-btn"
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 disabled:cursor-not-allowed text-white py-3 rounded-xl text-sm font-semibold shadow-lg shadow-indigo-600/15 transition-all mt-4 cursor-pointer"
          >
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : mode === 'register' ? 'Create Account' : 'Send Reset Email'}
          </button>
        </form>

        <div className="relative my-6 flex items-center justify-center">
          <div className="absolute inset-x-0 h-px bg-slate-800"></div>
          <span className="relative bg-slate-900 px-3.5 text-xs text-slate-500 uppercase font-semibold tracking-wider">or test immediately</span>
        </div>

        <button
          id="auth-demo-login-btn"
          onClick={handleDemoLogin}
          disabled={loading}
          className="w-full bg-slate-950 border border-slate-800 hover:bg-slate-900 text-indigo-300 font-semibold text-sm py-3 rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-colors"
        >
          <KeyRound className="w-4 h-4 text-indigo-400" />
          Log In with Demo Account
        </button>

        <div className="text-center mt-6">
          {mode === 'login' ? (
            <p className="text-xs text-slate-400">
              Don't have an account?{' '}
              <button
                id="auth-toggle-register"
                type="button"
                onClick={() => setMode('register')}
                className="text-indigo-400 hover:text-indigo-300 font-semibold cursor-pointer"
              >
                Sign up free
              </button>
            </p>
          ) : (
            <p className="text-xs text-slate-400">
              Already have an account?{' '}
              <button
                id="auth-toggle-login"
                type="button"
                onClick={() => setMode('login')}
                className="text-indigo-400 hover:text-indigo-300 font-semibold cursor-pointer"
              >
                Log in instead
              </button>
            </p>
          )}
        </div>
      </motion.div>
    </div>
  );
}
