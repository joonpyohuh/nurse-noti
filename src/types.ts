export type Priority = 'emergency' | 'caution' | 'general';

export interface Abbreviation {
  term: string;
  meaning: string;
}

export interface RoleSummary {
  admin: string;
  doctor: string;
  nurse: string;
}

export interface InterpreterResult {
  abbreviations: Abbreviation[];
  roles: RoleSummary;
}

export interface Notification {
  id: string;
  content: string;
  priority: Priority;
  timestamp: Date;
  interpreter?: InterpreterResult;
  isSummarizing?: boolean;
}
