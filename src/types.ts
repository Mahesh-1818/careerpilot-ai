export interface UserProfile {
  id: string;
  email: string;
  name: string;
  targetRole?: string;
  skills?: string[];
  createdAt: string;
}

export interface ResumeAnalysis {
  id: string;
  userId: string;
  score: number;
  personalInfo: {
    name: string;
    email: string;
    phone: string;
    location: string;
  };
  skills: string[];
  education: {
    degree: string;
    school: string;
    year: string;
  }[];
  projects: {
    name: string;
    description: string;
    tech: string[];
  }[];
  certifications: string[];
  missingSections: string[];
  grammarIssues: string[];
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  analyzedAt: string;
}

export interface ATSReport {
  id: string;
  userId: string;
  score: number;
  compatibility: 'High' | 'Medium' | 'Low';
  keywordAnalysis: {
    keyword: string;
    found: boolean;
  }[];
  missingKeywords: string[];
  formattingIssues: string[];
  improvements: string[];
  checkedAt: string;
}

export interface SkillGapReport {
  id: string;
  userId: string;
  targetRole: string;
  currentSkills: string[];
  matchPercentage: number;
  missingSkills: {
    skill: string;
    difficulty: 'Easy' | 'Medium' | 'Hard';
    priority: 'High' | 'Medium' | 'Low';
    description: string;
  }[];
  summary: string;
  analyzedAt: string;
}

export interface CareerRoadmap {
  id: string;
  userId: string;
  targetRole: string;
  phases: {
    title: string;
    duration: string;
    objective: string;
    topics: string[];
    resources: { name: string; type: string; url?: string }[];
    projects: { title: string; description: string }[];
  }[];
  recommendedCertifications: string[];
  weeklyPlan: string[];
  generatedAt: string;
}

export interface InterviewSession {
  id: string;
  userId: string;
  role: string;
  type: 'Technical' | 'HR' | 'Behavioral';
  questions: {
    id: string;
    text: string;
  }[];
  answers: {
    questionId: string;
    questionText: string;
    answerText: string;
    feedback: string;
    score: number;
  }[];
  overallScore: number;
  confidenceScore: number;
  feedbackSummary: string;
  createdAt: string;
}

export interface JobMatch {
  id: string;
  title: string;
  company: string;
  score: number;
  matchedSkills: string[];
  missingSkills: string[];
  actions: string[];
  description: string;
}

export interface JobMatchReport {
  id: string;
  userId: string;
  jobs: JobMatch[];
  matchedAt: string;
}

export interface LearningRecommendations {
  id: string;
  userId: string;
  courses: {
    title: string;
    provider: string;
    url?: string;
    level: string;
    duration: string;
  }[];
  projects: {
    title: string;
    description: string;
    tech: string[];
    complexity: string;
  }[];
  certifications: {
    name: string;
    provider: string;
    difficulty: string;
  }[];
  recommendedAt: string;
}

export interface LinkedInOptimization {
  id: string;
  userId: string;
  headline: string;
  about: string;
  experience: {
    title: string;
    bulletPoints: string[];
  }[];
  skills: string[];
  networkingTips: string[];
  optimizedAt: string;
}

export interface PortfolioReport {
  id: string;
  userId: string;
  portfolioUrl: string;
  githubUrl: string;
  score: number;
  projectQuality: string;
  technicalDepth: string;
  presentationQuality: string;
  hiringReadiness: string;
  feedback: string[];
  analyzedAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface ChatSession {
  id: string;
  userId: string;
  messages: ChatMessage[];
  updatedAt: string;
}

export interface DatabaseState {
  users: { [id: string]: UserProfile & { passwordHash: string } };
  resumes: { [id: string]: ResumeAnalysis };
  atsReports: { [id: string]: ATSReport };
  skillGaps: { [id: string]: SkillGapReport };
  roadmaps: { [id: string]: CareerRoadmap };
  interviews: { [id: string]: InterviewSession };
  jobMatches: { [id: string]: JobMatchReport };
  learningRecs: { [id: string]: LearningRecommendations };
  linkedinProfiles: { [id: string]: LinkedInOptimization };
  portfolios: { [id: string]: PortfolioReport };
  chats: { [id: string]: ChatSession };
}
