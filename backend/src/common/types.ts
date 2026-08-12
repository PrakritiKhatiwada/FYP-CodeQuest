export type QuestionType = 'mcq' | 'multi' | 'fill' | 'code';

// Shape of a question as stored/returned internally (includes answer-revealing fields).
export interface Question {
  type: QuestionType;
  prompt: string;
  code?: string;
  options?: string[];
  answer?: number | number[] | string; // hidden from public API responses. number[] for 'multi'.
  pattern?: string; // hidden from public API responses
  hint?: string;
  placeholder?: string;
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

// NOTE: Modules and Lessons are now fully database-driven (see Prisma's Module/Lesson
// models). There is no longer a static curriculum — all module/lesson/question content
// is created and managed by admins through the admin API.