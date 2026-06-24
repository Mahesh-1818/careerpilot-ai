import React, { useState } from "react";
import { motion } from "motion/react";
import { 
  FileText, Upload, Sparkles, CheckCircle2, AlertCircle, 
  HelpCircle, User, Mail, Phone, MapPin, GraduationCap, 
  Briefcase, Award, ArrowUpRight, ClipboardCopy, RefreshCw 
} from "lucide-react";
import { SAMPLE_RESUMES } from "../data/samples";
import { ResumeAnalysis } from "../types";

interface ResumeAnalyzerProps {
  token: string;
}

export default function ResumeAnalyzer({ token }: ResumeAnalyzerProps) {
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<ResumeAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [fileData, setFileData] = useState<{ base64: string; mime: string } | null>(null);

  const handleSampleSelect = (text: string) => {
    setInputText(text);
    setUploadedFileName(null);
    setFileData(null);
    setError(null);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFile = (file: File) => {
    if (!file) return;
    setUploadedFileName(file.name);
    setError(null);

    const reader = new FileReader();
    if (file.type === "text/plain") {
      reader.onload = (e) => {
        if (e.target?.result) {
          setInputText(e.target.result as string);
          setFileData(null);
        }
      };
      reader.readAsText(file);
    } else if (file.type === "application/pdf") {
      reader.onload = (e) => {
        if (e.target?.result) {
          const base64Str = (e.target.result as string).split(",")[1];
          setFileData({
            base64: base64Str,
            mime: file.type
          });
          setInputText(""); // clear plain text since we will submit base64 PDF
        }
      };
      reader.readAsDataURL(file);
    } else {
      setError("Only plain text (.txt) and PDF (.pdf) files are natively parsed. For other documents, copy-paste resume text directly below.");
      setUploadedFileName(null);
      setFileData(null);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleSubmit = async () => {
    if (!inputText.trim() && !fileData) {
      setError("Please paste your resume text, upload a file, or select an expert sample.");
      return;
    }

    setLoading(true);
    setError(null);
    setReport(null);

    try {
      const payload: any = {};
      if (fileData) {
        payload.fileBase64 = fileData.base64;
        payload.fileMime = fileData.mime;
        payload.fileName = uploadedFileName;
      } else {
        payload.text = inputText;
      }

      const response = await fetch("/api/resume/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json();
      if (response.ok) {
        setReport(result);
      } else {
        setError(result.error || "Failed to analyze resume.");
      }
    } catch (err) {
      setError("Server connection timeout. Ensure you have specified your GEMINI_API_KEY.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="resume-analyzer-view" className="space-y-8 max-w-5xl mx-auto px-4 py-4">
      {/* Title Header */}
      <div className="space-y-1">
        <h2 className="font-display text-3xl font-bold tracking-tight text-white">AI Resume Analyzer</h2>
        <p className="text-sm text-slate-400">
          Upload PDF/TXT files or paste text to perform semantic extraction, completeness audit, grammar analysis, and scoring.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Input Panel - Left (occupies 1/3) */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* Quick Samples Card */}
          <div className="glass-card p-5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" /> Try a Sample Resume
            </h3>
            <div className="flex flex-col gap-2">
              {SAMPLE_RESUMES.map((sample, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSampleSelect(sample.text)}
                  className="p-3 text-left rounded-xl bg-slate-950/40 hover:bg-indigo-950/20 border border-slate-900 hover:border-indigo-500/20 text-xs font-medium text-slate-300 hover:text-white transition-all cursor-pointer flex items-center justify-between group"
                >
                  <span>{sample.name}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-indigo-400 transition-colors" />
                </button>
              ))}
            </div>
          </div>

          {/* File Upload Area */}
          <div className="glass-card p-5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
              <Upload className="w-3.5 h-3.5 text-indigo-400" /> File Ingestion
            </h3>

            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-xl p-6 text-center transition-all flex flex-col items-center justify-center cursor-pointer ${
                dragActive 
                  ? "border-indigo-500 bg-indigo-500/5" 
                  : "border-slate-800 bg-slate-950/20 hover:border-slate-700"
              }`}
              onClick={() => document.getElementById("file-upload-input")?.click()}
            >
              <input
                id="file-upload-input"
                type="file"
                className="hidden"
                accept=".txt,.pdf"
                onChange={handleFileChange}
              />
              <Upload className="w-8 h-8 text-slate-500 mb-3 group-hover:text-indigo-400" />
              <p className="text-xs font-semibold text-slate-300">Drag & Drop Resume</p>
              <p className="text-[10px] text-slate-500 mt-1">Accepts PDF and plain TXT files</p>
              
              {uploadedFileName && (
                <div className="mt-3 px-2 py-1 bg-indigo-950/40 border border-indigo-500/20 rounded-lg text-[10px] text-indigo-300 font-mono truncate max-w-full">
                  {uploadedFileName}
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Text Area Input - Right (occupies 2/3) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card p-6 flex flex-col h-full justify-between space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Resume Plain Text Input</label>
              <textarea
                value={inputText}
                onChange={(e) => {
                  setInputText(e.target.value);
                  setUploadedFileName(null);
                  setFileData(null);
                }}
                placeholder="Paste the complete text content of your resume here, or drag a file to extract..."
                className="w-full h-80 glass-input p-4 text-xs font-mono resize-none leading-relaxed"
              />
            </div>

            {error && (
              <div className="bg-rose-950/40 border border-rose-500/30 text-rose-200 px-4 py-3 rounded-xl flex items-start gap-3 text-xs">
                <AlertCircle className="w-5 h-5 text-rose-400 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                id="analyze-resume-submit"
                onClick={handleSubmit}
                disabled={loading}
                className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 disabled:cursor-not-allowed text-white px-6 py-3 rounded-xl text-sm font-semibold shadow-lg shadow-indigo-600/20 flex items-center gap-2 cursor-pointer"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" /> Analyzing Document...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" /> Run Semantic Audit
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* Render AI Result Analysis Report */}
      {report && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-8 pt-4"
        >
          {/* Executive Summary Card */}
          <div className="glass-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 bg-gradient-to-tr from-slate-900 to-indigo-950/20">
            <div className="space-y-2">
              <h3 className="font-display font-bold text-xl text-white">Semantic Audit Complete</h3>
              <p className="text-xs text-slate-400 max-w-xl">
                Extracted candidate profile and identified core strengths, weaknesses, and structure gaps.
              </p>
              
              {/* Extracted Personal Info */}
              <div className="flex flex-wrap gap-x-4 gap-y-1.5 pt-2 text-[11px] text-slate-300 font-medium">
                {report.personalInfo.name && (
                  <span className="flex items-center gap-1.5"><User className="w-3.5 h-3.5 text-slate-500" /> {report.personalInfo.name}</span>
                )}
                {report.personalInfo.email && (
                  <span className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-slate-500" /> {report.personalInfo.email}</span>
                )}
                {report.personalInfo.phone && (
                  <span className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-slate-500" /> {report.personalInfo.phone}</span>
                )}
                {report.personalInfo.location && (
                  <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-slate-500" /> {report.personalInfo.location}</span>
                )}
              </div>
            </div>

            {/* Score Ring */}
            <div className="flex items-center gap-4 bg-slate-950/60 p-4 rounded-2xl border border-slate-800/80">
              <div className="relative w-20 h-20 flex items-center justify-center">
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
                <span className="absolute font-mono text-xl font-bold text-white">{report.score}%</span>
              </div>
              <div>
                <div className="text-xs uppercase font-semibold tracking-wider text-slate-500">Overall Grade</div>
                <div className="text-sm font-bold text-white mt-0.5">
                  {report.score >= 85 ? "Excellent Structure" : report.score >= 70 ? "Good Foundation" : "Needs Optimization"}
                </div>
              </div>
            </div>
          </div>

          {/* Strengths & Weaknesses */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass-card p-6 border-emerald-500/10">
              <h3 className="font-display font-bold text-base text-emerald-400 mb-4 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" /> Profile Strengths
              </h3>
              <ul className="space-y-2 text-xs text-slate-300 font-normal leading-relaxed">
                {report.strengths.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="text-emerald-500 mt-0.5">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="glass-card p-6 border-rose-500/10">
              <h3 className="font-display font-bold text-base text-rose-400 mb-4 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-rose-400" /> Development Gaps
              </h3>
              <ul className="space-y-2 text-xs text-slate-300 font-normal leading-relaxed">
                {report.weaknesses.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="text-rose-500 mt-0.5">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Missing Sections & Grammar Issues */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Missing Sections */}
            <div className="glass-card p-5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-amber-500" /> Missing Sections
              </h4>
              <div className="space-y-2">
                {report.missingSections.length > 0 ? (
                  report.missingSections.map((sec, idx) => (
                    <div key={idx} className="px-3 py-2 bg-slate-950/40 border border-slate-900 rounded-lg text-xs text-slate-300">
                      {sec}
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-emerald-400 flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4" /> All sections detected.</p>
                )}
              </div>
            </div>

            {/* Grammar Issues */}
            <div className="glass-card p-5 md:col-span-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-violet-400" /> Grammar & Vocabulary Audits
              </h4>
              <ul className="space-y-2.5 text-xs text-slate-300 leading-relaxed font-normal">
                {report.grammarIssues.map((issue, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-violet-500 font-bold">•</span>
                    <span>{issue}</span>
                  </li>
                ))}
              </ul>
            </div>

          </div>

          {/* Structurally Extracted Elements Tab */}
          <div className="glass-card p-6 space-y-6">
            <h3 className="font-display font-bold text-base text-white">Extracted Semantic Framework</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Left Column: Skills & Education */}
              <div className="space-y-6">
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                    <Award className="w-3.5 h-3.5 text-indigo-400" /> Extracted Skills
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {report.skills.map((skill, idx) => (
                      <span key={idx} className="px-2.5 py-1 bg-slate-950/60 border border-slate-900 rounded-lg text-[10px] font-mono text-indigo-300">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                    <GraduationCap className="w-3.5 h-3.5 text-indigo-400" /> Education History
                  </h4>
                  <div className="space-y-3">
                    {report.education.map((edu, idx) => (
                      <div key={idx} className="p-3 bg-slate-950/40 border border-slate-900 rounded-xl space-y-1">
                        <div className="text-xs font-bold text-white">{edu.degree}</div>
                        <div className="text-[11px] text-slate-400">{edu.school} {edu.year && `(${edu.year})`}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right Column: Projects & Certifications */}
              <div className="space-y-6">
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                    <Briefcase className="w-3.5 h-3.5 text-indigo-400" /> Key Projects
                  </h4>
                  <div className="space-y-3">
                    {report.projects.map((proj, idx) => (
                      <div key={idx} className="p-3 bg-slate-950/40 border border-slate-900 rounded-xl space-y-2">
                        <div className="text-xs font-bold text-white">{proj.name}</div>
                        <p className="text-[11px] text-slate-400 leading-relaxed">{proj.description}</p>
                        {proj.tech && proj.tech.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {proj.tech.map((t, tIdx) => (
                              <span key={tIdx} className="px-1.5 py-0.5 bg-slate-900 text-slate-400 border border-slate-800 rounded text-[9px] font-mono">
                                {t}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {report.certifications.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5 text-indigo-400" /> Certifications
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {report.certifications.map((cert, idx) => (
                        <span key={idx} className="px-2.5 py-1 bg-indigo-950/20 border border-indigo-500/10 rounded-lg text-xs text-indigo-300">
                          {cert}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Strategic Suggestions */}
          <div className="glass-card p-6">
            <h3 className="font-display font-bold text-base text-white mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-400" /> AI Strategic Optimization Plan
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {report.suggestions.map((sug, idx) => (
                <div key={idx} className="p-4 bg-slate-950/50 border border-slate-900 rounded-xl flex gap-3 text-xs leading-relaxed font-normal text-slate-300">
                  <span className="font-mono text-indigo-500 font-bold">0{idx + 1}.</span>
                  <span>{sug}</span>
                </div>
              ))}
            </div>
          </div>

        </motion.div>
      )}
    </div>
  );
}
