
export interface GraduationData {
  name: string;
  date: string; // ISO string o formato YYYY-MM-DDTHH:mm
  degree: string;
}

export interface TodoItem {
  id: string;
  text: string;
  completed: boolean;
  emoji?: string;
}

export interface JournalEntry {
  id: string;
  content: string;
  date: string;
  mood?: string;
}

export interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  timestamp: string;
  isAI: boolean;
  color?: string;
}

export interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  total: number;
}

export interface AIContent {
  speech: string;
  imageUrl?: string;
  loading: boolean;
  error?: string;
}
