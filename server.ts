import express from "express";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { DatabaseState, UserProfile } from "./src/types.js";

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Database Persistence Setup
const DB_FILE = path.join(process.cwd(), 'data', 'db.json');
if (!fs.existsSync(path.join(process.cwd(), 'data'))) {
  fs.mkdirSync(path.join(process.cwd(), 'data'), { recursive: true });
}

function readDb(): DatabaseState {
  if (!fs.existsSync(DB_FILE)) {
    const initialState: DatabaseState = {
      users: {},
      resumes: {},
      atsReports: {},
      skillGaps: {},
      roadmaps: {},
      interviews: {},
      jobMatches: {},
      learningRecs: {},
      linkedinProfiles: {},
      portfolios: {},
      chats: {},
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialState, null, 2), 'utf-8');
    return initialState;
  }
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
  } catch (err) {
    return {
      users: {},
      resumes: {},
      atsReports: {},
      skillGaps: {},
      roadmaps: {},
      interviews: {},
      jobMatches: {},
      learningRecs: {},
      linkedinProfiles: {},
      portfolios: {},
      chats: {},
    };
  }
}

function writeDb(data: DatabaseState) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

// Cryptographic JWT Implementation
const JWT_SECRET = process.env.JWT_SECRET || 'careerpilot-ai-super-cryptographic-signing-secret';

function base64url(str: string): string {
  return Buffer.from(str)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64urlDecode(str: string): string {
  let base64 = str.replace(/-/g, '+').replace(/_/g, '/');
  while (base64.length % 4) {
    base64 += '=';
  }
  return Buffer.from(base64, 'base64').toString('utf-8');
}

function signJwt(payload: any): string {
  const header = { alg: 'HS256', typ: 'JWT' };
  const headerStr = base64url(JSON.stringify(header));
  const payloadStr = base64url(JSON.stringify({ ...payload, exp: Date.now() + 7 * 24 * 3600 * 1000 }));
  const signature = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${headerStr}.${payloadStr}`)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
  return `${headerStr}.${payloadStr}.${signature}`;
}

function verifyJwt(token: string): any | null {
  try {
    const [headerStr, payloadStr, signature] = token.split('.');
    if (!headerStr || !payloadStr || !signature) return null;
    
    const expectedSignature = crypto
      .createHmac('sha256', JWT_SECRET)
      .update(`${headerStr}.${payloadStr}`)
      .digest('base64')
      .replace(/=/g, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_');
      
    if (signature !== expectedSignature) return null;
    
    const payload = JSON.parse(base64urlDecode(payloadStr));
    if (payload.exp && Date.now() > payload.exp) return null;
    return payload;
  } catch (err) {
    return null;
  }
}

function hashPassword(password: string): string {
  return crypto.createHmac('sha256', JWT_SECRET).update(password).digest('hex');
}

// Authentication Middleware
function authenticateToken(req: any, res: any, next: any) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'Authorization token required' });
  }
  
  const decoded = verifyJwt(token);
  if (!decoded) {
    return res.status(403).json({ error: 'Invalid or expired authorization token' });
  }
  
  req.userId = decoded.userId;
  next();
}

// Gemini Client Lazy Initializer
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets.');
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
}

// ---------------- API ENDPOINTS ----------------

// 1. Authentication Endpoints
app.post('/api/auth/register', (req, res) => {
  const { email, password, name } = req.body;
  if (!email || !password || !name) {
    return res.status(400).json({ error: 'All fields (email, password, name) are required' });
  }
  
  const db = readDb();
  const lowerEmail = email.toLowerCase().trim();
  
  const existingUser = Object.values(db.users).find(u => u.email.toLowerCase() === lowerEmail);
  if (existingUser) {
    return res.status(400).json({ error: 'User with this email already exists' });
  }
  
  const userId = crypto.randomUUID();
  const newUser = {
    id: userId,
    email: lowerEmail,
    name: name.trim(),
    createdAt: new Date().toISOString(),
    passwordHash: hashPassword(password)
  };
  
  db.users[userId] = newUser;
  writeDb(db);
  
  const token = signJwt({ userId });
  const { passwordHash, ...userProfile } = newUser;
  res.status(201).json({ token, user: userProfile });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }
  
  const db = readDb();
  const lowerEmail = email.toLowerCase().trim();
  const user = Object.values(db.users).find(u => u.email.toLowerCase() === lowerEmail);
  
  if (!user || user.passwordHash !== hashPassword(password)) {
    return res.status(400).json({ error: 'Invalid email or password' });
  }
  
  const token = signJwt({ userId: user.id });
  const { passwordHash, ...userProfile } = user;
  res.json({ token, user: userProfile });
});

app.post('/api/auth/forgot-password', (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }
  // Standard simulated forgot-password flow with a success response
  res.json({ message: 'A password reset recovery email has been sent with link and instructions.' });
});

app.get('/api/auth/me', authenticateToken, (req: any, res) => {
  const db = readDb();
  const user = db.users[req.userId];
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  const { passwordHash, ...userProfile } = user;
  res.json(userProfile);
});

app.post('/api/auth/profile', authenticateToken, (req: any, res) => {
  const { name, targetRole, skills } = req.body;
  const db = readDb();
  const user = db.users[req.userId];
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  if (name !== undefined) user.name = name.trim();
  if (targetRole !== undefined) user.targetRole = targetRole.trim();
  if (skills !== undefined) user.skills = skills;
  
  writeDb(db);
  const { passwordHash, ...userProfile } = user;
  res.json(userProfile);
});

// 2. AI Resume Analyzer & ATS Checker
app.post('/api/resume/analyze', authenticateToken, async (req: any, res) => {
  const { text, fileBase64, fileName, fileMime } = req.body;
  if (!text && !fileBase64) {
    return res.status(400).json({ error: 'Resume text content or file upload is required' });
  }

  try {
    const ai = getGeminiClient();
    let contents: any[] = [];

    if (fileBase64 && fileMime) {
      contents.push({
        inlineData: {
          mimeType: fileMime,
          data: fileBase64
        }
      });
      contents.push({
        text: `Analyze this resume document. Extract the information and evaluate its completeness. Return a JSON report with exact fields matching this format:
        {
          "score": 0 to 100,
          "personalInfo": { "name": "extracted name", "email": "extracted email", "phone": "extracted phone", "location": "extracted location" },
          "skills": ["skill1", "skill2"],
          "education": [{ "degree": "Degree/Major", "school": "University", "year": "Year" }],
          "projects": [{ "name": "Project Title", "description": "Short Summary", "tech": ["tech1"] }],
          "certifications": ["cert1"],
          "missingSections": ["e.g. Certifications, Professional Summary"],
          "grammarIssues": ["grammar errors detected or suggestions"],
          "strengths": ["key strengths"],
          "weaknesses": ["key development opportunities"],
          "suggestions": ["specific improvement ideas"]
        }`
      });
    } else {
      contents.push({
        text: `Analyze this resume text content. Extract the information and evaluate its completeness.
        Resume Text:
        """
        ${text}
        """

        Return a JSON report with exact fields matching this format:
        {
          "score": 0 to 100,
          "personalInfo": { "name": "extracted name", "email": "extracted email", "phone": "extracted phone", "location": "extracted location" },
          "skills": ["skill1", "skill2"],
          "education": [{ "degree": "Degree/Major", "school": "University", "year": "Year" }],
          "projects": [{ "name": "Project Title", "description": "Short Summary", "tech": ["tech1"] }],
          "certifications": ["cert1"],
          "missingSections": ["e.g. Certifications"],
          "grammarIssues": ["grammar errors detected"],
          "strengths": ["key strengths"],
          "weaknesses": ["key opportunities"],
          "suggestions": ["specific improvement ideas"]
        }`
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        responseMimeType: "application/json",
        systemInstruction: "You are a professional recruiting coordinator and HR specialist. Analyze the resume accurately, extract genuine fields, rate objectively, and produce a perfectly structured JSON output matching the format instructions."
      }
    });

    const parsedData = JSON.parse(response.text || '{}');
    
    // Save report in state
    const db = readDb();
    const analysisId = crypto.randomUUID();
    const analysisReport = {
      id: analysisId,
      userId: req.userId,
      score: parsedData.score || 70,
      personalInfo: parsedData.personalInfo || { name: '', email: '', phone: '', location: '' },
      skills: parsedData.skills || [],
      education: parsedData.education || [],
      projects: parsedData.projects || [],
      certifications: parsedData.certifications || [],
      missingSections: parsedData.missingSections || [],
      grammarIssues: parsedData.grammarIssues || [],
      strengths: parsedData.strengths || [],
      weaknesses: parsedData.weaknesses || [],
      suggestions: parsedData.suggestions || [],
      analyzedAt: new Date().toISOString()
    };

    db.resumes[analysisId] = analysisReport;
    
    // Auto-update user skills/targetRole if empty
    const user = db.users[req.userId];
    if (user) {
      if (!user.skills || user.skills.length === 0) {
        user.skills = analysisReport.skills;
      }
    }

    writeDb(db);
    res.json(analysisReport);

  } catch (error: any) {
    console.error("Resume analyze error:", error);
    res.status(500).json({ error: error.message || "Failed to analyze resume" });
  }
});

app.post('/api/resume/ats', authenticateToken, async (req: any, res) => {
  const { resumeText, targetRole } = req.body;
  if (!resumeText) {
    return res.status(400).json({ error: 'Resume content is required' });
  }

  const role = targetRole || "Software Engineer";

  try {
    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Perform an Applicant Tracking System (ATS) compatibility check for a resume against the target role: "${role}".
      Resume Text:
      """
      ${resumeText}
      """

      Return a JSON report strictly structured as:
      {
        "score": 0 to 100,
        "compatibility": "High" or "Medium" or "Low",
        "keywordAnalysis": [
          { "keyword": "important tech keyword", "found": true or false }
        ],
        "missingKeywords": ["critical missing tech keywords"],
        "formattingIssues": ["ATS parsing risks e.g. multi-column layout, missing headers"],
        "improvements": ["step-by-step ATS checklist actions"]
      }`,
      config: {
        responseMimeType: "application/json",
        systemInstruction: "You are an ATS parser logic simulation. Analyze parsing compatibility, keyword matching, formatting standards, and output a valid JSON report."
      }
    });

    const parsedData = JSON.parse(response.text || '{}');
    const db = readDb();
    const reportId = crypto.randomUUID();
    const atsReport = {
      id: reportId,
      userId: req.userId,
      score: parsedData.score || 65,
      compatibility: parsedData.compatibility || 'Medium',
      keywordAnalysis: parsedData.keywordAnalysis || [],
      missingKeywords: parsedData.missingKeywords || [],
      formattingIssues: parsedData.formattingIssues || [],
      improvements: parsedData.improvements || [],
      checkedAt: new Date().toISOString()
    };

    db.atsReports[reportId] = atsReport;
    writeDb(db);
    res.json(atsReport);

  } catch (error: any) {
    console.error("ATS check error:", error);
    res.status(500).json({ error: error.message || "Failed to analyze ATS compatibility" });
  }
});

// 3. Skill Gap Analysis
app.post('/api/skills/gap', authenticateToken, async (req: any, res) => {
  const { currentSkills, targetRole } = req.body;
  if (!targetRole) {
    return res.status(400).json({ error: 'Target role is required' });
  }

  const skillsList = currentSkills || [];

  try {
    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Compare the candidate's current skills against the requirements for the target role: "${targetRole}".
      Current Skills: ${skillsList.join(', ')}

      Analyze gaps, prioritize, and estimate learning difficulty.
      Return a JSON report strictly structured as:
      {
        "matchPercentage": 0 to 100,
        "missingSkills": [
          {
            "skill": "Skill Name",
            "difficulty": "Easy" or "Medium" or "Hard",
            "priority": "High" or "Medium" or "Low",
            "description": "Why this skill is needed and brief learning description."
          }
        ],
        "summary": "Overall evaluation summary"
      }`,
      config: {
        responseMimeType: "application/json"
      }
    });

    const parsedData = JSON.parse(response.text || '{}');
    const db = readDb();
    const reportId = crypto.randomUUID();
    const gapReport = {
      id: reportId,
      userId: req.userId,
      targetRole,
      currentSkills: skillsList,
      matchPercentage: parsedData.matchPercentage || 50,
      missingSkills: parsedData.missingSkills || [],
      summary: parsedData.summary || "Skill gaps identified.",
      analyzedAt: new Date().toISOString()
    };

    db.skillGaps[reportId] = gapReport;
    
    // Auto update user profile with targetRole
    const user = db.users[req.userId];
    if (user) {
      user.targetRole = targetRole;
    }
    
    writeDb(db);
    res.json(gapReport);

  } catch (error: any) {
    console.error("Skill gap error:", error);
    res.status(500).json({ error: error.message || "Failed to analyze skill gaps" });
  }
});

// 4. Career Roadmap Generator
app.post('/api/skills/roadmap', authenticateToken, async (req: any, res) => {
  const { targetRole, skills } = req.body;
  if (!targetRole) {
    return res.status(400).json({ error: 'Target role is required' });
  }

  const skillsList = skills || [];

  try {
    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Create a step-by-step career path learning roadmap to transition/level-up to the target role: "${targetRole}".
      Starting Skills: ${skillsList.join(', ')}

      Structure this as exactly 3 phases: "Beginner Phase", "Intermediate Phase", and "Advanced Phase".
      For each phase, provide an action objective, a list of topics, specific learning resources with URLs (e.g., Coursera, Udemy, or free official docs), and hand-on projects.
      Also generate a weekly learning plan structure for the next 4 weeks.

      Return a JSON report strictly structured as:
      {
        "phases": [
          {
            "title": "Beginner Phase",
            "duration": "1-2 Months",
            "objective": "Objective statement",
            "topics": ["topic1", "topic2"],
            "resources": [{ "name": "Resource Name", "type": "Course/Book/Docs", "url": "https://..." }],
            "projects": [{ "title": "Project title", "description": "Hands-on project description" }]
          }
        ],
        "recommendedCertifications": ["Cert Name (Provider)"],
        "weeklyPlan": [
          "Week 1: Focus topic & goals",
          "Week 2: Focus topic & goals",
          "Week 3: Focus topic & goals",
          "Week 4: Focus topic & goals"
        ]
      }`,
      config: {
        responseMimeType: "application/json"
      }
    });

    const parsedData = JSON.parse(response.text || '{}');
    const db = readDb();
    const roadmapId = crypto.randomUUID();
    const roadmap = {
      id: roadmapId,
      userId: req.userId,
      targetRole,
      phases: parsedData.phases || [],
      recommendedCertifications: parsedData.recommendedCertifications || [],
      weeklyPlan: parsedData.weeklyPlan || [],
      generatedAt: new Date().toISOString()
    };

    db.roadmaps[roadmapId] = roadmap;
    writeDb(db);
    res.json(roadmap);

  } catch (error: any) {
    console.error("Roadmap generation error:", error);
    res.status(500).json({ error: error.message || "Failed to generate roadmap" });
  }
});

// 5. AI Mock Interview System
app.post('/api/interview/generate', authenticateToken, async (req: any, res) => {
  const { role, type } = req.body; // type: 'Technical' | 'HR' | 'Behavioral'
  if (!role || !type) {
    return res.status(400).json({ error: 'Role and interview type are required' });
  }

  try {
    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Generate 5 realistic, challenging, role-specific mock interview questions for a candidate applying as a "${role}".
      Interview Type: ${type} (e.g. Technical focus, cultural fit HR, or STAR-method Behavioral).

      Return a JSON array strictly structured as:
      {
        "questions": [
          { "id": "q1", "text": "Interview Question Text" },
          { "id": "q2", "text": "Interview Question Text" },
          { "id": "q3", "text": "Interview Question Text" },
          { "id": "q4", "text": "Interview Question Text" },
          { "id": "q5", "text": "Interview Question Text" }
        ]
      }`,
      config: {
        responseMimeType: "application/json"
      }
    });

    const parsedData = JSON.parse(response.text || '{}');
    const db = readDb();
    const sessionId = crypto.randomUUID();
    const interviewSession = {
      id: sessionId,
      userId: req.userId,
      role,
      type,
      questions: parsedData.questions || [],
      answers: [],
      overallScore: 0,
      confidenceScore: 0,
      feedbackSummary: "Interview in progress.",
      createdAt: new Date().toISOString()
    };

    db.interviews[sessionId] = interviewSession;
    writeDb(db);
    res.json(interviewSession);

  } catch (error: any) {
    console.error("Interview generate error:", error);
    res.status(500).json({ error: error.message || "Failed to generate interview questions" });
  }
});

app.post('/api/interview/submit-answer', authenticateToken, async (req: any, res) => {
  const { sessionId, questionId, questionText, answerText } = req.body;
  if (!sessionId || !questionId || !answerText) {
    return res.status(400).json({ error: 'Session ID, Question ID, and Answer Text are required' });
  }

  try {
    const db = readDb();
    const session = db.interviews[sessionId];
    if (!session) {
      return res.status(404).json({ error: 'Interview session not found' });
    }

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Evaluate this interview answer.
      Question: "${questionText}"
      Candidate's Answer: "${answerText}"
      Role: "${session.role}" (${session.type})

      Score the response from 0 to 100. Assess the communication, structured thinking (STAR method if behavioral, technical accuracy if technical), correctness, and suggest improvement feedback.

      Return a JSON strictly structured as:
      {
        "score": number (0-100),
        "confidenceScore": number (0-100, estimate confidence from language cues or directness),
        "feedback": "Detailed feedback focusing on strengths and what could be added/improved."
      }`,
      config: {
        responseMimeType: "application/json"
      }
    });

    const evalData = JSON.parse(response.text || '{}');
    
    // Add answer to session
    session.answers.push({
      questionId,
      questionText,
      answerText,
      feedback: evalData.feedback || "Answer analyzed.",
      score: evalData.score || 70
    });

    // Recalculate average session score
    const totalScore = session.answers.reduce((acc, a) => acc + a.score, 0);
    session.overallScore = Math.round(totalScore / session.answers.length);
    session.confidenceScore = evalData.confidenceScore || 75;

    if (session.answers.length >= session.questions.length) {
      session.feedbackSummary = `Completed. Your final performance score is ${session.overallScore}%. Great job practicing! Key development areas include focusing on structural answers and technical depth.`;
    } else {
      session.feedbackSummary = `Progressing. ${session.answers.length}/${session.questions.length} questions answered. Current score: ${session.overallScore}%.`;
    }

    db.interviews[sessionId] = session;
    writeDb(db);
    res.json(session);

  } catch (error: any) {
    console.error("Interview submit answer error:", error);
    res.status(500).json({ error: error.message || "Failed to evaluate answer" });
  }
});

app.get('/api/interview/history', authenticateToken, (req: any, res) => {
  const db = readDb();
  const userInterviews = Object.values(db.interviews).filter(i => i.userId === req.userId);
  res.json(userInterviews);
});

// 6. AI Job Matching
app.post('/api/jobs/match', authenticateToken, async (req: any, res) => {
  const { resumeText } = req.body;
  if (!resumeText) {
    return res.status(400).json({ error: 'Resume text is required' });
  }

  try {
    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Analyze this resume and match it against suitable modern roles.
      Resume Text:
      """
      ${resumeText}
      """

      Generate exactly 4 high-probability matched job roles. Give them a match score, detail matched skills, missing skills, and recommended tactical actions (e.g. build a portfolio project, get a certification).

      Return a JSON strictly structured as:
      {
        "jobs": [
          {
            "id": "job1",
            "title": "Job Title (e.g. Senior Frontend Engineer)",
            "company": "Target Industry / Company Category (e.g. Tech SaaS Startups)",
            "score": number (0-100),
            "matchedSkills": ["skill1", "skill2"],
            "missingSkills": ["missingSkill1"],
            "actions": ["action item 1", "action item 2"],
            "description": "Short explanation of why this role matches their background."
          }
        ]
      }`,
      config: {
        responseMimeType: "application/json"
      }
    });

    const parsedData = JSON.parse(response.text || '{}');
    const db = readDb();
    const reportId = crypto.randomUUID();
    const matchReport = {
      id: reportId,
      userId: req.userId,
      jobs: parsedData.jobs || [],
      matchedAt: new Date().toISOString()
    };

    db.jobMatches[reportId] = matchReport;
    writeDb(db);
    res.json(matchReport);

  } catch (error: any) {
    console.error("Job matching error:", error);
    res.status(500).json({ error: error.message || "Failed to match jobs" });
  }
});

// 7. AI Learning Recommendation Engine
app.post('/api/learning/recommend', authenticateToken, async (req: any, res) => {
  const { skills, targetRole } = req.body;
  if (!targetRole) {
    return res.status(400).json({ error: 'Target role is required' });
  }

  try {
    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Recommend hyper-targeted learning items to close the skill gap for "${targetRole}".
      Current skills: ${(skills || []).join(', ')}

      Suggest:
      - 3 actual online courses (with platforms Coursera/Udemy/etc.)
      - 2 hands-on project ideas to build
      - 2 professional certifications

      Return a JSON strictly structured as:
      {
        "courses": [
          { "title": "Course Title", "provider": "Coursera/Udemy/edX", "url": "https://coursera.org", "level": "Beginner/Intermediate/Advanced", "duration": "4 Weeks" }
        ],
        "projects": [
          { "title": "Project Title", "description": "Actionable description of a buildable portfolio project", "tech": ["React", "Node"], "complexity": "Medium" }
        ],
        "certifications": [
          { "name": "AWS Certified Solutions Architect", "provider": "Amazon Web Services", "difficulty": "Medium" }
        ]
      }`,
      config: {
        responseMimeType: "application/json"
      }
    });

    const parsedData = JSON.parse(response.text || '{}');
    const db = readDb();
    const recId = crypto.randomUUID();
    const recReport = {
      id: recId,
      userId: req.userId,
      courses: parsedData.courses || [],
      projects: parsedData.projects || [],
      certifications: parsedData.certifications || [],
      recommendedAt: new Date().toISOString()
    };

    db.learningRecs[recId] = recReport;
    writeDb(db);
    res.json(recReport);

  } catch (error: any) {
    console.error("Learning recommendation error:", error);
    res.status(500).json({ error: error.message || "Failed to recommend learning items" });
  }
});

// 8. LinkedIn Profile Optimizer
app.post('/api/linkedin/optimize', authenticateToken, async (req: any, res) => {
  const { resumeText } = req.body;
  if (!resumeText) {
    return res.status(400).json({ error: 'Resume content is required' });
  }

  try {
    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Generate custom LinkedIn profile optimization suggestions based on this resume background.
      Resume:
      """
      ${resumeText}
      """

      Return a JSON strictly structured as:
      {
        "headline": "A punchy, modern professional LinkedIn headline (max 120 chars)",
        "about": "A compelling first-person professional LinkedIn 'About' summary (2-3 paragraphs, warm and tech-forward)",
        "experience": [
          {
            "title": "Company Name - Recommended job description edits",
            "bulletPoints": ["Highly optimized STAR-method bullet points starting with strong action verbs"]
          }
        ],
        "skills": ["top 5 keywords to pin in skills list"],
        "networkingTips": ["3 quick custom tactical tips to expand professional network or do outreach"]
      }`,
      config: {
        responseMimeType: "application/json"
      }
    });

    const parsedData = JSON.parse(response.text || '{}');
    const db = readDb();
    const optId = crypto.randomUUID();
    const linkedinOpt = {
      id: optId,
      userId: req.userId,
      headline: parsedData.headline || "Professional Headline",
      about: parsedData.about || "Professional Summary",
      experience: parsedData.experience || [],
      skills: parsedData.skills || [],
      networkingTips: parsedData.networkingTips || [],
      optimizedAt: new Date().toISOString()
    };

    db.linkedinProfiles[optId] = linkedinOpt;
    writeDb(db);
    res.json(linkedinOpt);

  } catch (error: any) {
    console.error("LinkedIn optimize error:", error);
    res.status(500).json({ error: error.message || "Failed to optimize LinkedIn profile" });
  }
});

// 9. Portfolio Analyzer
app.post('/api/portfolio/analyze', authenticateToken, async (req: any, res) => {
  const { portfolioUrl, githubUrl } = req.body;
  if (!portfolioUrl && !githubUrl) {
    return res.status(400).json({ error: 'Portfolio URL or GitHub URL is required' });
  }

  try {
    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Simulate an expert hiring manager reviewing this developer/professional portfolio and github profiles.
      Portfolio URL: ${portfolioUrl || "Not provided"}
      GitHub URL: ${githubUrl || "Not provided"}

      Provide an evaluation of project quality, technical depth, presentation, and hiring readiness (Senior, Mid, Junior, Not Ready). Add a score (0-100) and actionable bullet feedbacks.

      Return a JSON strictly structured as:
      {
        "score": number (0-100),
        "projectQuality": "Brief project analysis feedback",
        "technicalDepth": "Analysis of code structure, language patterns, and repository activity",
        "presentationQuality": "UI, design, or layout readiness feedback",
        "hiringReadiness": "Hiring Level (e.g. Strong Mid-Level readiness)",
        "feedback": ["actionable advice 1", "actionable advice 2"]
      }`,
      config: {
        responseMimeType: "application/json"
      }
    });

    const parsedData = JSON.parse(response.text || '{}');
    const db = readDb();
    const reportId = crypto.randomUUID();
    const portfolioReport = {
      id: reportId,
      userId: req.userId,
      portfolioUrl: portfolioUrl || '',
      githubUrl: githubUrl || '',
      score: parsedData.score || 75,
      projectQuality: parsedData.projectQuality || 'Reviewed.',
      technicalDepth: parsedData.technicalDepth || 'Reviewed.',
      presentationQuality: parsedData.presentationQuality || 'Reviewed.',
      hiringReadiness: parsedData.hiringReadiness || 'Ready.',
      feedback: parsedData.feedback || [],
      analyzedAt: new Date().toISOString()
    };

    db.portfolios[reportId] = portfolioReport;
    writeDb(db);
    res.json(portfolioReport);

  } catch (error: any) {
    console.error("Portfolio analyzer error:", error);
    res.status(500).json({ error: error.message || "Failed to analyze portfolio" });
  }
});

// 10. AI Career Chat Assistant
app.get('/api/chat/history', authenticateToken, (req: any, res) => {
  const db = readDb();
  let chat = db.chats[req.userId];
  if (!chat) {
    chat = {
      id: req.userId,
      userId: req.userId,
      messages: [
        {
          id: 'welcome',
          role: 'assistant',
          content: "Hello! I'm your CareerPilot AI assistant. How can I help you today? You can ask me for resume feedback, interview advice, custom skill roadmaps, or learning recommendations!",
          timestamp: new Date().toISOString()
        }
      ],
      updatedAt: new Date().toISOString()
    };
    db.chats[req.userId] = chat;
    writeDb(db);
  }
  res.json(chat.messages);
});

app.post('/api/chat/send', authenticateToken, async (req: any, res) => {
  const { message } = req.body;
  if (!message) {
    return res.status(400).json({ error: 'Message content is required' });
  }

  try {
    const db = readDb();
    let chat = db.chats[req.userId];
    if (!chat) {
      chat = {
        id: req.userId,
        userId: req.userId,
        messages: [],
        updatedAt: new Date().toISOString()
      };
    }

    const user = db.users[req.userId];
    const resume = Object.values(db.resumes).find(r => r.userId === req.userId);
    const targetRole = user?.targetRole || (resume?.personalInfo ? "Software Engineer" : "");
    const skills = user?.skills || resume?.skills || [];

    // Save user message
    const userMsg = {
      id: crypto.randomUUID(),
      role: 'user' as const,
      content: message,
      timestamp: new Date().toISOString()
    };
    chat.messages.push(userMsg);

    // Limit context history to last 8 messages for token budget
    const recentMessages = chat.messages.slice(-8).map(m => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`).join('\n');

    const ai = getGeminiClient();
    const systemPrompt = `You are an expert Executive Career Coach and Technical Recruiter.
    The user is named: ${user?.name || "Candidate"}.
    ${targetRole ? `Their target role is: ${targetRole}.` : ""}
    ${skills.length > 0 ? `Their core skills include: ${skills.join(', ')}.` : ""}

    Provide direct, inspiring, and tactical career coaching advice. Keep answers structured (with bold subheaders or bullet points if appropriate) and concise (max 3 short paragraphs). Ensure answers are deeply tailored and practical.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `System Context:\n${systemPrompt}\n\nRecent Conversation History:\n${recentMessages}\n\nAssistant Response:`,
    });

    const aiText = response.text || "I'm processing your request. Could you please specify a bit more?";

    const assistantMsg = {
      id: crypto.randomUUID(),
      role: 'assistant' as const,
      content: aiText,
      timestamp: new Date().toISOString()
    };
    chat.messages.push(assistantMsg);
    chat.updatedAt = new Date().toISOString();

    db.chats[req.userId] = chat;
    writeDb(db);

    res.json(assistantMsg);

  } catch (error: any) {
    console.error("Career chat error:", error);
    res.status(500).json({ error: error.message || "Failed to generate chat response" });
  }
});

// Clean Chat endpoint
app.post('/api/chat/clear', authenticateToken, (req: any, res) => {
  const db = readDb();
  db.chats[req.userId] = {
    id: req.userId,
    userId: req.userId,
    messages: [
      {
        id: 'welcome',
        role: 'assistant',
        content: "Hello! I'm your CareerPilot AI assistant. How can I help you today? You can ask me for resume feedback, interview advice, custom skill roadmaps, or learning recommendations!",
        timestamp: new Date().toISOString()
      }
    ],
    updatedAt: new Date().toISOString()
  };
  writeDb(db);
  res.json(db.chats[req.userId].messages);
});

// Combined Analytics Dashboard Summary Endpoint
app.get('/api/analytics/dashboard', authenticateToken, (req: any, res) => {
  const db = readDb();
  
  // Find latest reports for this user
  const resume = Object.values(db.resumes)
    .filter(r => r.userId === req.userId)
    .sort((a, b) => new Date(b.analyzedAt).getTime() - new Date(a.analyzedAt).getTime())[0] || null;
    
  const ats = Object.values(db.atsReports)
    .filter(a => a.userId === req.userId)
    .sort((a, b) => new Date(b.checkedAt).getTime() - new Date(a.checkedAt).getTime())[0] || null;
    
  const skillGap = Object.values(db.skillGaps)
    .filter(s => s.userId === req.userId)
    .sort((a, b) => new Date(b.analyzedAt).getTime() - new Date(a.analyzedAt).getTime())[0] || null;
    
  const interview = Object.values(db.interviews)
    .filter(i => i.userId === req.userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0] || null;

  const roadmap = Object.values(db.roadmaps)
    .filter(r => r.userId === req.userId)
    .sort((a, b) => new Date(b.generatedAt).getTime() - new Date(a.generatedAt).getTime())[0] || null;

  // Compile aggregate metrics
  const resumeScore = resume ? resume.score : 0;
  const atsScore = ats ? ats.score : 0;
  const interviewScore = interview ? interview.overallScore : 0;
  
  // Custom gamification & career readiness calculation
  let careerReadiness = 30; // base score
  if (resume) careerReadiness += 20;
  if (ats) careerReadiness += 15;
  if (skillGap) careerReadiness += 15;
  if (interview) careerReadiness += 20;
  
  // Cap at 100
  careerReadiness = Math.min(100, careerReadiness);

  // Skill completion simulation for chart
  const skillProgress = [
    { name: 'Core Foundations', completed: resume ? 90 : 30 },
    { name: 'Target Tooling', completed: skillGap ? 75 : 20 },
    { name: 'Advanced Domain', completed: roadmap ? 60 : 10 },
    { name: 'System Design', completed: interview ? 80 : 0 }
  ];

  res.json({
    resumeScore,
    atsScore,
    interviewScore,
    careerReadiness,
    skillProgress,
    streak: resume || ats || skillGap || interview ? 3 : 1,
    badges: [
      { id: 'resume', name: 'Profile Scored', unlocked: !!resume, icon: 'FileCheck' },
      { id: 'ats', name: 'ATS Approved', unlocked: ats && ats.score > 70, icon: 'ShieldCheck' },
      { id: 'roadmap', name: 'Pathfinder', unlocked: !!roadmap, icon: 'Map' },
      { id: 'interview', name: 'Ready to Practice', unlocked: !!interview, icon: 'Mic' }
    ]
  });
});

// Vite Setup for Development or Static Files Serving for Production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
