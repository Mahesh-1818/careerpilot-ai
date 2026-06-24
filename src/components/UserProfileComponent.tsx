import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { 
  User, Mail, Briefcase, Wrench, RefreshCw, 
  AlertCircle, CheckCircle2, Save, Sparkles 
} from "lucide-react";

interface UserProfileProps {
  token: string;
  initialUser: any;
  onProfileUpdate: (updatedUser: any) => void;
}

export default function UserProfileComponent({ token, initialUser, onProfileUpdate }: UserProfileProps) {
  const [name, setName] = useState(initialUser?.name || "");
  const [targetRole, setTargetRole] = useState(initialUser?.profile?.targetRole || "Software Engineer");
  const [skills, setSkills] = useState(initialUser?.profile?.skills?.join(", ") || "React, JavaScript");
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const skillsArray = skills.split(",").map(s => s.trim()).filter(Boolean);
      const response = await fetch("/api/auth/me", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          name,
          profile: {
            targetRole,
            skills: skillsArray
          }
        })
      });

      const data = await response.json();
      if (response.ok) {
        setSuccess("Profile settings successfully synchronized with the cloud database.");
        onProfileUpdate(data.user);
      } else {
        setError(data.error || "Failed to save profile changes.");
      }
    } catch (err) {
      setError("Server connection failure. Please retry.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="user-profile-view" className="space-y-8 max-w-2xl mx-auto px-4 py-4">
      {/* Title */}
      <div className="space-y-1">
        <h2 className="font-display text-3xl font-bold tracking-tight text-white">Profile Configuration</h2>
        <p className="text-sm text-slate-400">
          Manage your personal professional parameters to configure default settings for resume analysis and roadmap pipelines.
        </p>
      </div>

      <div className="glass-card p-6">
        <form onSubmit={handleSave} className="space-y-6">
          
          {error && (
            <div className="bg-rose-950/40 border border-rose-500/30 text-rose-200 px-4 py-3 rounded-xl text-xs flex gap-3">
              <AlertCircle className="w-5 h-5 text-rose-400 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="bg-emerald-950/40 border border-emerald-500/30 text-emerald-200 px-4 py-3 rounded-xl text-xs flex gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
              <span>{success}</span>
            </div>
          )}

          {/* User Name */}
          <div className="space-y-2">
            <label className="text-[11px] uppercase tracking-wider font-semibold text-slate-400" htmlFor="prof-name-input">Full Name</label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-500" />
              <input
                id="prof-name-input"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full Name"
                className="w-full glass-input pl-11 py-3 px-4 text-sm"
                required
              />
            </div>
          </div>

          {/* Email Address Read-Only */}
          <div className="space-y-2">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-slate-500">Email Address (Read-Only)</span>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-600" />
              <input
                type="email"
                value={initialUser?.email || ""}
                disabled
                className="w-full bg-slate-950/20 border border-slate-900/60 rounded-xl pl-11 py-3 px-4 text-sm text-slate-500 cursor-not-allowed font-mono"
              />
            </div>
          </div>

          {/* Career Target Role */}
          <div className="space-y-2">
            <label className="text-[11px] uppercase tracking-wider font-semibold text-slate-400" htmlFor="prof-role-input">Dream Career target role</label>
            <div className="relative">
              <Briefcase className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-500" />
              <input
                id="prof-role-input"
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g. Senior Frontend Developer"
                className="w-full glass-input pl-11 py-3 px-4 text-sm"
              />
            </div>
          </div>

          {/* Current Skills list */}
          <div className="space-y-2">
            <label className="text-[11px] uppercase tracking-wider font-semibold text-slate-400" htmlFor="prof-skills-input">Active skills (comma separated)</label>
            <div className="relative">
              <Wrench className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-500" />
              <input
                id="prof-skills-input"
                type="text"
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                placeholder="React, CSS, HTML5, TypeScript"
                className="w-full glass-input pl-11 py-3 px-4 text-sm"
              />
            </div>
            <p className="text-[10px] text-slate-500 leading-relaxed pl-1">
              Comma-separated list to feed automated matching scanners and career gap checkers.
            </p>
          </div>

          {/* Save button */}
          <div className="flex justify-end pt-2">
            <button
              id="profile-save-btn"
              type="submit"
              disabled={loading}
              className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 disabled:cursor-not-allowed text-white px-6 py-3 rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/15 flex items-center gap-2 cursor-pointer transition-colors"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" /> Synchronizing...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" /> Save Profile Options
                </>
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
