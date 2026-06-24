import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Brain, Mic, MicOff, Send, Sparkles, CheckCircle2, 
  AlertCircle, Trophy, RefreshCw, Play, Square, ListCheck, HelpCircle 
} from "lucide-react";

interface InterviewSimulatorProps {
  token: string;
}

interface Question {
  id: string;
  text: string;
}

interface AnswerFeedback {
  questionId: string;
  questionText: string;
  answerText: string;
  feedback: string;
  score: number;
}

interface InterviewSessionState {
  id: string;
  questions: Question[];
  answers: AnswerFeedback[];
  overallScore: number;
  confidenceScore: number;
  feedbackSummary: string;
}

export default function InterviewSimulator({ token }: InterviewSimulatorProps) {
  const [targetRole, setTargetRole] = useState("Software Engineer");
  const [interviewType, setInterviewType] = useState<"Technical" | "Behavioral" | "HR">("Technical");
  
  // Session states
  const [inSession, setInSession] = useState(false);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  
  // Answer states
  const [currentAnswer, setCurrentAnswer] = useState("");
  const [loadingFeedback, setLoadingFeedback] = useState(false);
  
  // Accumulated session report state
  const [sessionReport, setSessionReport] = useState<InterviewSessionState | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Voice recording mock simulation
  const [recording, setRecording] = useState(false);
  const [waveformBars, setWaveformBars] = useState<number[]>([]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (recording) {
      interval = setInterval(() => {
        const bars = Array.from({ length: 18 }, () => Math.floor(Math.random() * 35) + 5);
        setWaveformBars(bars);
      }, 100);
    } else {
      setWaveformBars([]);
    }
    return () => clearInterval(interval);
  }, [recording]);

  const handleStartSession = async () => {
    setLoadingQuestions(true);
    setError(null);
    setSessionReport(null);
    setSessionId(null);
    setQuestions([]);
    setCurrentIndex(0);
    setCurrentAnswer("");

    try {
      const response = await fetch("/api/interview/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ role: targetRole, type: interviewType })
      });

      const data = await response.json();
      if (response.ok && data.questions) {
        setQuestions(data.questions);
        setSessionId(data.id);
        setInSession(true);
      } else {
        setError(data.error || "Failed to generate interview questions.");
      }
    } catch (err) {
      setError("Server connection failure. Ensure your database is initialized.");
    } finally {
      setLoadingQuestions(false);
    }
  };

  const handleToggleRecord = () => {
    if (recording) {
      setRecording(false);
      const simulatedTranscripts = [
        "In my previous project, we encountered a major bottleneck in our database performance under heavy user load. I investigated the queries and discovered several table scans. By implementing appropriate indexes and introducing a Redis cache for common search queries, we reduced response times by sixty percent and halved database utilization.",
        "When handling conflicting stakeholder demands, my first priority is clarifying business impact. I gather data on core user metrics, hold alignment syncs, and structure work transparently in shared roadmaps. By setting explicit sprint milestones and keeping communication open, we usually reach a consensus and ship on schedule.",
        "My primary strength is combining rapid technical diagnosis with clean engineering standards. For example, during a production incident, I quickly identified a memory leak within our container, rolled back the offending release, and established automated stress tests to verify memory utilization prior to future deployments."
      ];
      const randomTranscript = simulatedTranscripts[Math.floor(Math.random() * simulatedTranscripts.length)];
      setCurrentAnswer(prev => prev ? prev + " " + randomTranscript : randomTranscript);
    } else {
      setRecording(true);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!currentAnswer.trim()) {
      setError("Please input or record your answer before submitting.");
      return;
    }
    if (!sessionId) {
      setError("No active session ID located.");
      return;
    }

    setLoadingFeedback(true);
    setError(null);

    const currentQuestion = questions[currentIndex];

    try {
      const response = await fetch("/api/interview/submit-answer", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          sessionId,
          questionId: currentQuestion.id,
          questionText: currentQuestion.text,
          answerText: currentAnswer
        })
      });

      const updatedSession = await response.json();
      if (response.ok) {
        setCurrentAnswer("");
        if (currentIndex < questions.length - 1) {
          setCurrentIndex(currentIndex + 1);
        } else {
          // Finished all questions! Set overall report
          setSessionReport(updatedSession);
          setInSession(false);
        }
      } else {
        setError(updatedSession.error || "Failed to submit answer.");
      }
    } catch (err) {
      setError("Server error during answer submission.");
    } finally {
      setLoadingFeedback(false);
    }
  };

  // Extract mock strengths and gaps from answers for beautiful visual cards
  const strengths = sessionReport?.answers
    ? sessionReport.answers.filter(a => a.score >= 75).map(a => `${a.questionText.slice(0, 45)}...: Good response scoring ${a.score}%. Excellent structure and professional communication.`)
    : ["Communication Clarity", "Structured STAR method application", "Technical capability and systems-level context"];

  const gaps = sessionReport?.answers
    ? sessionReport.answers.filter(a => a.score < 75).map(a => `${a.questionText.slice(0, 45)}...: Needs refinement (scored ${a.score}%). Expand on technical metrics or quantitative results.`)
    : ["Include more specific metrics and quantified outcomes", "Ensure comprehensive explanations of trade-offs"];

  return (
    <div id="interview-simulator-view" className="space-y-8 max-w-5xl mx-auto px-4 py-4">
      {/* Title */}
      <div className="space-y-1">
        <h2 className="font-display text-3xl font-bold tracking-tight text-white">AI Mock Interview Simulator</h2>
        <p className="text-sm text-slate-400">
          Practice under behavioral, technical, or HR pressure with real-time response analysis, AI metrics, and scoring.
        </p>
      </div>

      {!inSession && !sessionReport ? (
        /* Configuration Entry Screen */
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-card p-6 space-y-5 md:col-span-1 h-fit">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Brain className="w-4 h-4 text-indigo-400" /> Track Settings
            </h3>

            <div className="space-y-2">
              <label className="text-[11px] uppercase tracking-wider font-semibold text-slate-500" htmlFor="role-select">Target Role</label>
              <input
                id="role-select"
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g. Lead Frontend Engineer"
                className="w-full glass-input py-2.5 px-3 text-xs"
              />
            </div>

            <div className="space-y-2 pt-2">
              <span className="text-[11px] uppercase tracking-wider font-semibold text-slate-500">Interview Type</span>
              <div className="grid grid-cols-1 gap-2 mt-1">
                {(["Technical", "Behavioral", "HR"] as const).map((type) => (
                  <button
                    key={type}
                    onClick={() => setInterviewType(type)}
                    className={`p-3 text-left rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                      interviewType === type
                        ? "bg-indigo-600/15 border-indigo-500 text-indigo-300"
                        : "bg-slate-950/40 border-slate-900 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {type} Track
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="md:col-span-2">
            <div className="glass-card p-6 h-full flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <h3 className="font-display font-bold text-lg text-white">Simulation Overview</h3>
                <p className="text-xs text-slate-400 leading-relaxed font-normal">
                  The AI Copilot will generate 5 customized questions matching your target role and tracking format. Speak or write your responses to each prompt.
                </p>
                <div className="bg-slate-950/40 border border-slate-900 p-4 rounded-xl space-y-2">
                  <div className="text-[10px] uppercase font-bold text-indigo-400 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" /> High-fidelity grading criteria
                  </div>
                  <ul className="text-[11px] text-slate-400 space-y-1.5 list-disc pl-4">
                    <li>Communication clarity, grammar, and delivery tone</li>
                    <li>Technical accuracy or cultural alignment metrics</li>
                    <li>Structure matching (STAR: Situation, Task, Action, Result)</li>
                  </ul>
                </div>
              </div>

              {error && (
                <div className="bg-rose-950/40 border border-rose-500/30 text-rose-200 px-4 py-3 rounded-xl text-xs flex gap-2">
                  <AlertCircle className="w-5 h-5 text-rose-400 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex justify-end pt-2">
                <button
                  id="start-interview-btn"
                  onClick={handleStartSession}
                  disabled={loadingQuestions}
                  className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white px-6 py-3 rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/25 flex items-center gap-2 cursor-pointer transition-colors"
                >
                  {loadingQuestions ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" /> Preparing Questions...
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" /> Start Live Simulation
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : inSession ? (
        /* Active Simulation Screen */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Progress / Helper Panel */}
          <div className="glass-card p-6 space-y-5 lg:col-span-1 h-fit">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <ListCheck className="w-4 h-4 text-indigo-400" /> Active Session
            </h3>

            <div className="space-y-1">
              <div className="text-xs text-slate-500">Current Progress</div>
              <div className="text-lg font-bold text-white font-mono">
                {currentIndex + 1} / {questions.length}
              </div>
              <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden mt-1">
                <div 
                  className="bg-indigo-500 h-full transition-all duration-300" 
                  style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
                />
              </div>
            </div>

            <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-900 text-[11px] text-slate-400 space-y-1.5 leading-relaxed">
              <span className="font-bold text-indigo-400 block uppercase tracking-wider text-[9px]">STAR Tip</span>
              Outline the **Situation**, describe the **Task** you faced, details of the **Action** you spearheaded, and quantitative **Results**!
            </div>
          </div>

          {/* Active Question Box */}
          <div className="lg:col-span-2">
            <div className="glass-card p-6 space-y-6 flex flex-col justify-between h-full">
              
              {/* Question Header */}
              <div className="space-y-3">
                <span className="text-[10px] uppercase font-bold text-indigo-400 tracking-wider">
                  Question {currentIndex + 1}
                </span>
                <p className="text-sm font-semibold text-white leading-relaxed">
                  {questions[currentIndex]?.text}
                </p>
              </div>

              {/* Answer input area */}
              <div className="space-y-3">
                <label className="text-[11px] uppercase tracking-wider font-bold text-slate-500" htmlFor="ans-area">Your Response</label>
                <textarea
                  id="ans-area"
                  value={currentAnswer}
                  onChange={(e) => setCurrentAnswer(e.target.value)}
                  placeholder="Type your response here, or click 'Speak Answer' to simulate microphone dictation..."
                  className="w-full h-40 glass-input p-4 text-xs resize-none leading-relaxed"
                />
              </div>

              {/* Recording section */}
              {recording && (
                <div className="flex items-center gap-3 bg-indigo-950/15 border border-indigo-500/10 rounded-xl p-3.5">
                  <div className="w-2.5 h-2.5 bg-rose-500 rounded-full animate-ping flex-shrink-0" />
                  <div className="flex gap-1.5 flex-grow justify-start">
                    {waveformBars.map((bar, idx) => (
                      <div 
                        key={idx} 
                        className="w-1 bg-indigo-400 rounded-full transition-all duration-100" 
                        style={{ height: `${bar}px` }} 
                      />
                    ))}
                  </div>
                  <span className="text-[10px] text-indigo-400 font-mono flex-shrink-0 font-semibold uppercase tracking-wider">Mic active...</span>
                </div>
              )}

              {error && (
                <div className="text-rose-400 text-xs font-semibold bg-rose-950/20 px-3 py-2 rounded-lg border border-rose-500/20">
                  {error}
                </div>
              )}

              {/* Interaction Buttons */}
              <div className="flex items-center justify-between border-t border-slate-900/60 pt-4">
                <button
                  onClick={handleToggleRecord}
                  className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer ${
                    recording
                      ? "bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/15"
                      : "bg-slate-900 hover:bg-slate-850 text-slate-300"
                  }`}
                >
                  {recording ? (
                    <>
                      <Square className="w-4 h-4" /> Stop Dictation
                    </>
                  ) : (
                    <>
                      <Mic className="w-4 h-4 text-indigo-400" /> Simulate Speaking
                    </>
                  )}
                </button>

                <button
                  id="submit-step-answer"
                  onClick={handleSubmitAnswer}
                  disabled={loadingFeedback || !currentAnswer.trim()}
                  className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 disabled:cursor-not-allowed text-white px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  {loadingFeedback ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Submitting...
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" /> 
                      {currentIndex === questions.length - 1 ? "Submit & Complete" : "Next Question"}
                    </>
                  )}
                </button>
              </div>

            </div>
          </div>

        </div>
      ) : (
        /* Evaluation Feedback Scorecard Screen */
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="space-y-8"
        >
          {/* Dashboard Summary Banner */}
          <div className="glass-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 bg-gradient-to-tr from-slate-900 to-indigo-950/20 shadow-2xl">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-300 text-[10px] font-bold uppercase tracking-wider border border-indigo-500/10">
                <Trophy className="w-3 h-3 text-indigo-400" /> Performance evaluation completed
              </div>
              <h3 className="font-display font-bold text-xl text-white">Your Simulator Scorecard</h3>
              <p className="text-xs text-slate-400 max-w-lg leading-relaxed font-normal">
                Gemini reviewed your delivery across **{sessionReport?.answers?.length || 5} questions** under the **{interviewType}** track for a **{targetRole}** role.
              </p>
            </div>

            {/* Score gauge */}
            <div className="flex items-center gap-4 bg-slate-950/60 p-4 rounded-xl border border-slate-800/80">
              <div className="relative w-18 h-18 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="42" stroke="rgba(30, 41, 59, 0.7)" strokeWidth="6" fill="transparent" />
                  <circle
                    cx="50"
                    cy="50"
                    r="42"
                    stroke="#a855f7"
                    strokeWidth="6"
                    strokeDasharray="264"
                    strokeDashoffset={264 - (264 * (sessionReport?.overallScore || 75)) / 100}
                    strokeLinecap="round"
                    fill="transparent"
                  />
                </svg>
                <span className="absolute font-mono text-lg font-bold text-white">{sessionReport?.overallScore || 75}%</span>
              </div>
              <div>
                <div className="text-[10px] uppercase font-semibold tracking-wider text-slate-500">Overall Grading</div>
                <div className="text-xs font-bold text-slate-300 mt-0.5">
                  {(sessionReport?.overallScore || 75) >= 80 ? "Hire Recommended" : (sessionReport?.overallScore || 75) >= 60 ? "Requires Refinement" : "Preparation Essential"}
                </div>
              </div>
            </div>
          </div>

          {/* Feedback summary paragraph */}
          {sessionReport?.feedbackSummary && (
            <div className="glass-card p-6 space-y-2">
              <h4 className="text-xs uppercase font-bold text-slate-400 tracking-wider">AI Executive Assessment Summary</h4>
              <p className="text-xs text-slate-300 font-normal leading-relaxed whitespace-pre-line bg-slate-950/40 p-4 rounded-xl border border-slate-900">
                {sessionReport.feedbackSummary}
              </p>
            </div>
          )}

          {/* Strengths & Weaknesses Feedback */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass-card p-6 border-emerald-500/10">
              <h3 className="font-display font-bold text-base text-emerald-400 mb-4 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" /> Answer Strengths
              </h3>
              <ul className="space-y-3 text-xs text-slate-300 leading-relaxed font-normal">
                {strengths.map((st, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="text-emerald-500 mt-0.5 font-bold">•</span>
                    <span>{st}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="glass-card p-6 border-rose-500/10">
              <h3 className="font-display font-bold text-base text-rose-400 mb-4 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-rose-400" /> Areas for Development
              </h3>
              <ul className="space-y-3 text-xs text-slate-300 leading-relaxed font-normal">
                {gaps.map((gp, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="text-rose-500 mt-0.5 font-bold">•</span>
                    <span>{gp}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Individual Question score breakdowns */}
          <div className="glass-card p-6 space-y-4">
            <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-400" /> Individual Question Breakdown & STAR Feedback
            </h3>
            
            <div className="space-y-4">
              {sessionReport?.answers?.map((ans, idx) => (
                <div key={idx} className="p-4 bg-slate-950/40 border border-slate-900 rounded-xl space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-xs text-white">Q{idx + 1}: {ans.questionText}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 text-[10px] font-mono font-bold">
                      Score: {ans.score}%
                    </span>
                  </div>
                  <div className="text-slate-400 text-xs font-normal pl-2 border-l-2 border-indigo-600/30">
                    <span className="text-[10px] uppercase font-bold text-indigo-400 block mb-0.5">Your Response</span>
                    "{ans.answerText}"
                  </div>
                  <div className="text-indigo-200 text-xs font-normal pl-2 border-l-2 border-emerald-600/30">
                    <span className="text-[10px] uppercase font-bold text-emerald-400 block mb-0.5">AI Coaching Evaluation</span>
                    {ans.feedback}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="text-center pt-2">
            <button
              onClick={() => {
                setSessionReport(null);
                setInSession(false);
              }}
              className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-xl text-xs font-bold shadow-lg transition-all cursor-pointer"
            >
              Start Another Simulator Session
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
