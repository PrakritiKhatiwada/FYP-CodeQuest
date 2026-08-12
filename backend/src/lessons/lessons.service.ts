import { Injectable, NotFoundException } from '@nestjs/common';
import { HEARTS_MAX, OFFSETS, UNIT_COLORS } from '../data/lessons.data';
import { LessonStatus, PublicModule, Question } from '../common/types';
import { ProgressService } from '../progress/progress.service';
import { PrismaService } from '../prisma/prisma.service';
import { Lesson as PrismaLesson } from '@prisma/client';

function normalize(s: string) {
  return s.trim().replace(/\s+/g, ' ');
}

/** True if two arrays contain the same set of values, ignoring order and duplicates. */
function sameSet(a: number[], b: number[]) {
  const setA = new Set(a);
  const setB = new Set(b);
  if (setA.size !== setB.size) return false;
  for (const v of setA) {
    if (!setB.has(v)) return false;
  }
  return true;
}

@Injectable()
export class LessonsService {
  constructor(
    private readonly progressService: ProgressService,
    private readonly prisma: PrismaService,
  ) {}

  /** All modules/lessons (from the DB) with progress-aware status, answers stripped out. */
  async getPublicModules(userId: string): Promise<PublicModule[]> {
    const [progress, modules, questionCounts] = await Promise.all([
      this.progressService.getProgress(userId),
      this.prisma.module.findMany({
        include: { lessons: { orderBy: [{ order: 'asc' }, { id: 'asc' }] } },
        orderBy: { unit: 'asc' },
      }),
      this.prisma.question.groupBy({
        by: ['lessonId'],
        _count: { _all: true },
      }),
    ]);

    const questionCountByLesson = new Map(questionCounts.map((c) => [c.lessonId, c._count._all]));

    return modules.map((mod) => ({
      id: mod.id,
      name: mod.name,
      unit: mod.unit,
      lessons: mod.lessons.map((lesson) => ({
        id: lesson.id,
        title: lesson.title,
        xp: lesson.xp,
        questionCount: questionCountByLesson.get(lesson.id) ?? 0,
        status: (progress.lessonStatus[lesson.id] ?? 'locked') as LessonStatus,
      })),
    }));
  }

  getMeta() {
    return { unitColors: UNIT_COLORS, heartsMax: HEARTS_MAX, offsets: OFFSETS };
  }

  private async findLesson(lessonId: string): Promise<PrismaLesson> {
    const lesson = await this.prisma.lesson.findUnique({ where: { id: lessonId } });
    if (!lesson) throw new NotFoundException(`Lesson ${lessonId} not found`);
    return lesson;
  }

  /** All admin-authored questions for a lesson, in a stable order. */
  private async getAllQuestions(lessonId: string): Promise<Question[]> {
    const rows = await this.prisma.question.findMany({
      where: { lessonId },
      orderBy: [{ order: 'asc' }, { id: 'asc' }],
    });

    return rows.map((q) => ({
      type: q.type as Question['type'],
      prompt: q.prompt,
      code: q.code ?? undefined,
      options: (q.options as string[] | null) ?? undefined,
      answer: (q.answer as number | number[] | string | null) ?? undefined,
      pattern: q.pattern ?? undefined,
      hint: q.hint ?? undefined,
      placeholder: q.placeholder ?? undefined,
    }));
  }

  /** A lesson's questions with correct-answer fields stripped for the client. */
  async getLessonForPlay(lessonId: string) {
    const lesson = await this.findLesson(lessonId);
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

  async checkAnswer(
    lessonId: string,
    questionIndex: number,
    selected?: number | number[],
    textAnswer?: string,
  ) {
    const lesson = await this.findLesson(lessonId);
    const questions = await this.getAllQuestions(lessonId);
    const q = questions[questionIndex];
    if (!q) throw new NotFoundException('Question not found');

    let correct = false;
    if (q.type === 'mcq') {
      correct = selected === q.answer;
    } else if (q.type === 'multi') {
      const selectedArr = Array.isArray(selected) ? selected : selected !== undefined ? [selected] : [];
      const answerArr = Array.isArray(q.answer) ? q.answer : q.answer !== undefined ? [q.answer as number] : [];
      correct = sameSet(selectedArr, answerArr);
    } else if (q.type === 'fill') {
      correct = normalize(textAnswer ?? '').toLowerCase() === normalize(String(q.answer ?? '')).toLowerCase();
    } else if (q.type === 'code') {
      try {
        correct = new RegExp(q.pattern as string, 'i').test(textAnswer ?? '');
      } catch {
        correct = false;
      }
    }

    const xpPerQuestion = questions.length > 0 ? Math.round(lesson.xp / questions.length) : 0;

    return {
      correct,
      earnedXp: correct ? xpPerQuestion : 0,
      hint: !correct ? q.hint ?? q.placeholder : undefined,
      correctOption:
        q.type === 'mcq' || q.type === 'multi' ? (q.answer as number | number[]) : undefined,
      isLastQuestion: questionIndex === questions.length - 1,
    };
  }
}