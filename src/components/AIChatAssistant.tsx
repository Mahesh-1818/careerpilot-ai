import { useState, useRef, useEffect } from "react";
import { motion } from "motion/react";
import { 
  Send, Bot, User, Sparkles, AlertCircle, RefreshCw, 
  Trash2, HelpCircle 
} from "lucide-react";
import { ChatMessage } from "../types";

interface AIChatAssistantProps {
  token: string;
}

export default function AIChatAssistant({ token }: AIChatAssistantProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      sender: "assistant",
      text: "Hello! I am your CareerPilot AI Advisor. Feel free to ask me anything about your resume, preparing for salary negotiations, drafting cover letters, or refining your career roadmap."
    }
  ]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Suggested starting queries
  const starters = [
    { label: "Salary Negotiation Tips", text: "What are effective tactics to negotiate a senior software engineer offer?" },
    { label: "Refining Cover Letter", text: "Can you provide a structured template for a high-impact product manager cover letter?" },
    { label: "STAR Method Guide", text: "Explain how to structure mock interview answers using the STAR format." },
    { label: "Tackling Career Gaps", text: "How should I describe a 6-month career sabbatical on my resume?" }
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed) return;

    setError(null);
    setInputText("");
    
    // Add user message to history
    const updatedHistory = [...messages, { sender: "user" as const, text: trimmed }];
    setMessages(updatedHistory);
    setLoading(true);

    try {
      const response = await fetch("/api/assistant/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          message: trimmed,
          history: updatedHistory.slice(0, -1) // pass all except the newly added one
        })
      });

      const result = await response.json();
      if (response.ok) {
        setMessages([...updatedHistory, { sender: "assistant", text: result.response }]);
      } else {
        setError(result.error || "Failed to fetch response from Gemini.");
      }
    } catch (err) {
      setError("Server connection failure. Verify your GEMINI_API_KEY.");
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setMessages([
      {
        sender: "assistant",
        text: "Conversation cleared. What career coaching question can I help you with next?"
      }
    ]);
    setError(null);
  };

  return (
    <div id="ai-chat-assistant-view" className="space-y-6 max-w-4xl mx-auto px-4 py-4 h-[calc(100vh-140px)] flex flex-col justify-between">
      {/* Header Bar */}
      <div className="flex justify-between items-center border-b border-slate-900 pb-3 flex-shrink-0">
        <div>
          <h2 className="font-display text-2xl font-bold text-white flex items-center gap-2">
            <Bot className="w-6 h-6 text-indigo-400" /> Career AI Advisor
          </h2>
          <p className="text-xs text-slate-400">Ask career coaching questions, draft communications, or review strategies in real-time.</p>
        </div>
        <button
          onClick={handleClear}
          className="p-2 text-slate-500 hover:text-rose-400 transition-colors rounded-xl hover:bg-slate-950 border border-transparent hover:border-slate-800 cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
        >
          <Trash2 className="w-4 h-4" /> Clear History
        </button>
      </div>

      {/* Main Messages scrollbox */}
      <div className="flex-grow overflow-y-auto pr-2 space-y-4 py-4 my-2 scroll-smooth">
        {messages.map((msg, idx) => {
          const isBot = msg.sender === 'assistant';
          return (
            <div 
              key={idx}
              className={`flex items-start gap-3.5 max-w-[85%] ${isBot ? 'self-start' : 'self-end ml-auto flex-row-reverse'}`}
            >
              <div className={`p-2.5 rounded-xl border ${
                isBot 
                  ? 'bg-indigo-950/15 border-indigo-500/10 text-indigo-300' 
                  : 'bg-slate-900 border-slate-800 text-slate-100'
              }`}>
                {isBot ? <Bot className="w-4.5 h-4.5" /> : <User className="w-4.5 h-4.5" />}
              </div>
              
              <div className={`p-4 rounded-2xl border text-xs leading-relaxed font-normal whitespace-pre-line ${
                isBot 
                  ? 'bg-slate-900/65 border-slate-800/60 text-slate-200' 
                  : 'bg-indigo-600 border-indigo-500 text-white'
              }`}>
                {msg.text}
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex items-center gap-3.5">
            <div className="p-2.5 bg-indigo-950/15 border border-indigo-500/10 rounded-xl text-indigo-300">
              <Bot className="w-4.5 h-4.5 animate-bounce" />
            </div>
            <div className="bg-slate-900/60 border border-slate-800/60 rounded-2xl p-4 flex items-center gap-2 text-xs text-slate-400">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-400" />
              <span>Gemini is composing strategy advice...</span>
            </div>
          </div>
        )}

        {error && (
          <div className="bg-rose-950/40 border border-rose-500/30 text-rose-200 p-4 rounded-xl text-xs flex gap-2 max-w-md mx-auto">
            <AlertCircle className="w-5 h-5 text-rose-400 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Starters */}
      {messages.length === 1 && (
        <div className="grid grid-cols-2 gap-3 pb-3 flex-shrink-0">
          {starters.map((str, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(str.text)}
              className="p-3 bg-slate-950 border border-slate-900 hover:border-indigo-500/20 text-left rounded-xl transition-all text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
            >
              <span className="text-[10px] text-indigo-400 font-mono block mb-0.5">{str.label}</span>
              <span className="truncate block font-normal">{str.text}</span>
            </button>
          ))}
        </div>
      )}

      {/* Input box */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend(inputText);
        }}
        className="relative flex-shrink-0 flex gap-2.5 items-center bg-slate-950 border border-slate-800 focus-within:border-indigo-500 rounded-2xl p-2 transition-colors"
      >
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Ask about resume keywords, interview frameworks, custom cover letters..."
          className="flex-grow bg-transparent text-xs outline-none px-4 text-slate-100 placeholder-slate-500 py-2.5"
        />
        <button
          type="submit"
          disabled={!inputText.trim() || loading}
          className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 disabled:cursor-not-allowed text-white p-3 rounded-xl transition-colors cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
