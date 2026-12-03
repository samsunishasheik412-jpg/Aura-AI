import type {
  CodingLanguage,
  CodingMode,
  GuidanceMode,
  HealthStatus,
  SubjectLevel,
  SubjectMode,
} from '../types/zeno';

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = (await response.json().catch(() => ({}))) as T & { error?: string };

  if (!response.ok) {
    throw new Error(data.error || `Request failed with status ${response.status}.`);
  }

  return data;
}

export async function fetchHealth(): Promise<HealthStatus> {
  const response = await fetch('/api/health');
  if (!response.ok) {
    throw new Error('Unable to reach backend health endpoint.');
  }
  return response.json() as Promise<HealthStatus>;
}

export async function sendChatMessage(
  message: string,
  history: Array<{ role: 'user' | 'assistant'; content: string }>
): Promise<{ reply: string; model: string }> {
  return postJson('/api/chat', { message, history });
}

export async function fetchSubjectExplanation(payload: {
  subject: string;
  topic: string;
  level: SubjectLevel;
  mode: SubjectMode;
  question?: string;
}): Promise<{ explanation: string; model: string }> {
  return postJson('/api/subject', payload);
}

export async function fetchCodingAssistance(payload: {
  language: CodingLanguage;
  mode: CodingMode;
  question: string;
  code?: string;
}): Promise<{ response: string; model: string }> {
  return postJson('/api/coding', payload);
}

export async function fetchAcademicGuidance(payload: {
  level: string;
  goal: string;
  subjects: string;
  hoursPerDay: number;
  challenge?: string;
  mode: GuidanceMode;
}): Promise<{ guidance: string; model: string }> {
  return postJson('/api/guidance', payload);
}
