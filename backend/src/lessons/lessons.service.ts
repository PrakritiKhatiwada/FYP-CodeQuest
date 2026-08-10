import { Injectable, NotFoundException } from '@nestjs/common';
import { HEARTS_MAX, MODULES, OFFSETS, UNIT_COLORS } from '../data/lessons.data';
import { Lesson, LessonStatus, PublicModule, Question } from '../common/types';
import { ProgressService } from '../progress/progress.service';
import { PrismaService } from '../prisma/prisma.service';

function normalize(s: string) {
  return s.trim().replace(/\s+/g, ' ');
}

@Injectable()
export class LessonsService {
  constructor(
    private readonly progressService: ProgressService,
    private readonly prisma: PrismaService,
  ) {}

  /** All modules/lessons with progress-aware status, answers stripped out. */
  async getPublicModules(userId: string): Promise<PublicModule[]> {
    const progress = await this.progressService.getProgress(userId);
    const customCounts = await this.prisma.question.groupBy({
      by: ['lessonId'],
      _count: { _all: true },
    });
    const customCountByLesson = new Map(customCounts.map((c) => [c.lessonId, c._count._all]));

    return MODULES.map((mod) => ({
      id: mod.id,
      name: mod.name,
      unit: mod.unit,
      lessons: mod.lessons.map((lesson) => ({
        id: lesson.id,
        title: lesson.title,
        xp: lesson.xp,
        questionCount: lesson.questions.length + (customCountByLesson.get(lesson.id) ?? 0),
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

  /** Built-in questions plus any questions an admin has added, in a stable order. */
  private async getAllQuestions(lessonId: string): Promise<Question[]> {
    const lesson = this.findLesson(lessonId);
    const custom = await this.prisma.question.findMany({
      where: { lessonId },
      orderBy: [{ order: 'asc' }, { id: 'asc' }],
    });

    const customAsQuestions: Question[] = custom.map((q) => ({
      type: q.type as Question['type'],
      prompt: q.prompt,
      code: q.code ?? undefined,
      options: (q.options as string[] | null) ?? undefined,
      answer: (q.answer as number | string | null) ?? undefined,
      pattern: q.pattern ?? undefined,
      hint: q.hint ?? undefined,
      placeholder: q.placeholder ?? undefined,
    }));

    return [...lesson.questions, ...customAsQuestions];
  }

  /** A lesson's questions with correct-answer fields stripped for the client. */
  async getLessonForPlay(lessonId: string) {
    const lesson = this.findLesson(lessonId);
    const questions = await this.getAllQuestions(lessonId);
    return {
      id: lesson.id,
      title: lesson.title,
      xp: lesson.xp,
      questions: questions.map((q) => this.stripQuestion(q)),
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

  async checkAnswer(lessonId: string, questionIndex: number, selected?: number, textAnswer?: string) {
    const lesson = this.findLesson(lessonId);
    const questions = await this.getAllQuestions(lessonId);
    const q = questions[questionIndex];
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

    const xpPerQuestion = Math.round(lesson.xp / questions.length);

    return {
      correct,
      earnedXp: correct ? xpPerQuestion : 0,
      hint: !correct ? q.hint ?? q.placeholder : undefined,
      correctOption: q.type === 'mcq' ? (q.answer as number) : undefined,
      isLastQuestion: questionIndex === questions.length - 1,
    };
  }
}
