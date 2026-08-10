import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MODULES } from '../data/lessons.data';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  /** Quick counts for the admin dashboard overview. */
  async getStats() {
    const [userCount, questionCount] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.question.count(),
    ]);
    const lessonCount = MODULES.reduce((sum, mod) => sum + mod.lessons.length, 0);
    return {
      userCount,
      questionCount,
      lessonCount,
      moduleCount: MODULES.length,
    };
  }

  /** All registered users, for the admin "who's using this" view. */
  async listUsers() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateUser(id: number, dto: UpdateUserDto) {
    await this.assertUserExists(id);
    return this.prisma.user.update({
      where: { id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name } : {}),
        ...(dto.email !== undefined ? { email: dto.email } : {}),
        ...(dto.role !== undefined ? { role: dto.role } : {}),
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });
  }

  async deleteUser(id: number) {
    await this.assertUserExists(id);
    await this.prisma.user.delete({ where: { id } });
    return { deleted: true };
  }

  private async assertUserExists(id: number) {
    const existing = await this.prisma.user.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException(`User ${id} not found`);
  }

  /** Lessons an admin can pick from, grouped by module, for the "add question" form. */
  listLessons() {
    return MODULES.map((mod) => ({
      id: mod.id,
      name: mod.name,
      unit: mod.unit,
      lessons: mod.lessons.map((l) => ({
        id: l.id,
        title: l.title,
        builtInQuestionCount: l.questions.length,
      })),
    }));
  }

  private findStaticLesson(lessonId: string) {
    for (const mod of MODULES) {
      const lesson = mod.lessons.find((l) => l.id === lessonId);
      if (lesson) return lesson;
    }
    return null;
  }

  /** Built-in (read-only) questions plus admin-added custom questions for one lesson. */
  async getQuestionsForLesson(lessonId: string) {
    const lesson = this.findStaticLesson(lessonId);
    if (!lesson) throw new NotFoundException(`Lesson ${lessonId} not found`);

    const custom = await this.prisma.question.findMany({
      where: { lessonId },
      orderBy: [{ order: 'asc' }, { id: 'asc' }],
    });

    return {
      lessonId,
      lessonTitle: lesson.title,
      builtIn: lesson.questions.map((q, i) => ({ ...q, index: i, source: 'built-in' as const })),
      custom: custom.map((q) => ({ ...q, source: 'custom' as const })),
    };
  }

  createQuestion(dto: CreateQuestionDto) {
    if (!this.findStaticLesson(dto.lessonId)) {
      throw new NotFoundException(`Lesson ${dto.lessonId} not found`);
    }
    return this.prisma.question.create({
      data: {
        lessonId: dto.lessonId,
        type: dto.type,
        prompt: dto.prompt,
        code: dto.code,
        options: dto.options,
        answer: dto.answer as any,
        pattern: dto.pattern,
        hint: dto.hint,
        placeholder: dto.placeholder,
        order: dto.order ?? 0,
      },
    });
  }

  async updateQuestion(id: number, dto: UpdateQuestionDto) {
    await this.assertQuestionExists(id);
    return this.prisma.question.update({
      where: { id },
      data: {
        ...(dto.type !== undefined ? { type: dto.type } : {}),
        ...(dto.prompt !== undefined ? { prompt: dto.prompt } : {}),
        ...(dto.code !== undefined ? { code: dto.code } : {}),
        ...(dto.options !== undefined ? { options: dto.options } : {}),
        ...(dto.answer !== undefined ? { answer: dto.answer as any } : {}),
        ...(dto.pattern !== undefined ? { pattern: dto.pattern } : {}),
        ...(dto.hint !== undefined ? { hint: dto.hint } : {}),
        ...(dto.placeholder !== undefined ? { placeholder: dto.placeholder } : {}),
        ...(dto.order !== undefined ? { order: dto.order } : {}),
      },
    });
  }

  async deleteQuestion(id: number) {
    await this.assertQuestionExists(id);
    await this.prisma.question.delete({ where: { id } });
    return { deleted: true };
  }

  private async assertQuestionExists(id: number) {
    const existing = await this.prisma.question.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException(`Question ${id} not found`);
  }
}