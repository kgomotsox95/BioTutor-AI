
export enum View {
  CHAT = 'CHAT',
  QUIZ = 'QUIZ',
  VISUAL_LAB = 'VISUAL_LAB',
  VOICE_STATION = 'VOICE_STATION'
}

export interface Message {
  role: 'user' | 'model';
  content: string;
  image?: string;
  explanations?: string[];
  followUps?: string[];
  timestamp: Date;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface BioResponse {
  answer: string;
  explanations: string[];
  followUps: string[];
}
