import { Injectable, NotFoundException } from '@nestjs/common';
import { HEARTS_MAX, MODULES, OFFSETS, UNIT_COLORS } from '../data/lessons.data';
import { Lesson, LessonStatus, PublicModule, Question } from '../common/types';
import { ProgressService } from '../progress/progress.service';

function normalize(s: string) {
  return s.trim().replace(/\s+/g, ' ');
}

@Injectable()
export class LessonsService {
  constructor(private readonly progressService: ProgressService) {}

  /** All modules/lessons with progress-aware status, answers stripped out. */
  async getPublicModules(userId: string): Promise<PublicModule[]> {
    const progress = await this.progressService.getProgress(userId);
    return MODULES.map((mod) => ({
      id: mod.id,
      name: mod.name,
      unit: mod.unit,
      lessons: mod.lessons.map((lesson) => ({
        id: lesson.id,
        title: lesson.title,
        xp: lesson.xp,
        questionCount: lesson.questions.length,
        status: (progress.lessonStatus[lesson.id] ?? 'locked') as LessonStatus,
      })),
    }));
  }

  getMeta() {
    return { unitColors: UNIT_COLORS, heartsMax: HEARTS_MAX, offsets: OFFSETS };
  }

  private findLesson(lessonId: string): Lesson {
    for (const mod of MODULES) {
      const lesson = mod.lessons.find((l) => l.id === lessonId);
      if (lesson) return lesson;
    }
    throw new NotFoundException(`Lesson ${lessonId} not found`);
  }

  /** A lesson's questions with correct-answer fields stripped for the client. */
  getLessonForPlay(lessonId: string) {
    const lesson = this.findLesson(lessonId);
    return {
      id: lesson.id,
      title: lesson.title,
      xp: lesson.xp,
      questions: lesson.questions.map((q) => this.stripQuestion(q)),
    };
  }

  private stripQuestion(q: Question) {
    return {
      type: q.type,
      prompt: q.prompt,
      code: q.code,
      options: q.options,
      placeholder: q.placeholder,
    };
  }

  checkAnswer(lessonId: string, questionIndex: number, selected?: number, textAnswer?: string) {
    const lesson = this.findLesson(lessonId);
    const q = lesson.questions[questionIndex];
    if (!q) throw new NotFoundException('Question not found');

    let correct = false;
    if (q.type === 'mcq') {
      correct = selected === q.answer;
    } else if (q.type === 'fill') {
      correct = normalize(textAnswer ?? '').toLowerCase() === normalize(String(q.answer ?? '')).toLowerCase();
    } else if (q.type === 'code') {
      try {
        correct = new RegExp(q.pattern as string, 'i').test(textAnswer ?? '');
      } catch {
        correct = false;
      }
    }

    const xpPerQuestion = Math.round(lesson.xp / lesson.questions.length);

    return {
      correct,
      earnedXp: correct ? xpPerQuestion : 0,
      hint: !correct ? q.hint ?? q.placeholder : undefined,
      correctOption: q.type === 'mcq' ? (q.answer as number) : undefined,
      isLastQuestion: questionIndex === lesson.questions.length - 1,
    };
  }
}
