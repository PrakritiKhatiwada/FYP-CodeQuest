export type QuestionType = 'mcq' | 'fill' | 'code';

export interface Question {
  type: QuestionType;
  prompt: string;
  code?: string;
  options?: string[];
  answer?: number | string; // hidden from public API responses
  pattern?: string; // hidden from public API responses
  hint?: string;
  placeholder?: string;
}

export interface Lesson {
  id: string;
  title: string;
  xp: number;
  questions: Question[];
}

export interface LessonModule {
  id: string;
  name: string;
  unit: number;
  lessons: Lesson[];
}

export type LessonStatus = 'locked' | 'unlocked' | 'done';

export interface PublicQuestion {
  type: QuestionType;
  prompt: string;
  code?: string;
  options?: string[];
  placeholder?: string;
}

export interface PublicLesson {
  id: string;
  title: string;
  xp: number;
  questionCount: number;
  status: LessonStatus;
}

export interface PublicModule {
  id: string;
  name: string;
  unit: number;
  lessons: PublicLesson[];
}
