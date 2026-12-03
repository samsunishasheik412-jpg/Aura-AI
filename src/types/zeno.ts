export type NavSection =
  | 'overview'
  | 'subject'
  | 'coding'
  | 'chat'
  | 'guidance'
  | 'history';

export type SubjectLevel = 'school' | 'high_school' | 'college';
export type SubjectMode = 'full_guide' | 'practice_questions' | 'notes_formulas';

export type CodingLanguage = 'Python' | 'C' | 'C++' | 'Java' | 'JavaScript';
export type CodingMode = 'explain' | 'generate' | 'debug' | 'trace' | 'practice';

export type GuidanceMode = 'study_plan' | 'exam_prep' | 'daily_goals' | 'time_motivation';

export interface HealthStatus {
  status: string;
  configured: boolean;
  model: string;
  timestamp: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface LearningHistoryItem {
  id: string;
  category: 'subject' | 'coding' | 'chat' | 'guidance';
  title: string;
  subtitle: string;
  prompt: string;
  response: string;
  createdAt: string;
}

export interface StudyGoal {
  id: string;
  text: string;
  completed: boolean;
  createdAt: string;
}
