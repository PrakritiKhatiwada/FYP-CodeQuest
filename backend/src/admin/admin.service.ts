import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { CreateModuleDto } from './dto/create-module.dto';
import { UpdateModuleDto } from './dto/update-module.dto';
import { CreateLessonDto } from './dto/create-lesson.dto';
import { UpdateLessonDto } from './dto/update-lesson.dto';

function slugify(text: string) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async getStats() {
    const [userCount, questionCount, moduleCount, lessonCount] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.question.count(),
      this.prisma.module.count(),
      this.prisma.lesson.count(),
    ]);
    return {
      userCount,
      questionCount,
      lessonCount,
      moduleCount,
    };
  }

  async listUsers() {
    return this.prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true, createdAt: true },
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
      select: { id: true, name: true, email: true, role: true, createdAt: true },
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

  async listLessons() {
    const modules = await this.prisma.module.findMany({
      include: { lessons: { orderBy: [{ order: 'asc' }, { id: 'asc' }] } },
      orderBy: { unit: 'asc' },
    });

    const questionCounts = await this.prisma.question.groupBy({
      by: ['lessonId'],
      _count: { _all: true },
    });
    const questionCountByLesson = new Map(questionCounts.map((c) => [c.lessonId, c._count._all]));

    return modules.map((mod) => ({
      id: mod.id,
      name: mod.name,
      unit: mod.unit,
      lessons: mod.lessons.map((l) => ({
        id: l.id,
        title: l.title,
        xp: l.xp,
        questionCount: questionCountByLesson.get(l.id) ?? 0,
      })),
    }));
  }

  async createModule(dto: CreateModuleDto) {
    const id = dto.id ? slugify(dto.id) : slugify(dto.name);
    if (!id) throw new BadRequestException('Could not generate a valid module id from the name.');
    await this.assertModuleIdFree(id);
    return this.prisma.module.create({ data: { id, name: dto.name, unit: dto.unit } });
  }

  async updateModule(id: string, dto: UpdateModuleDto) {
    await this.assertModuleExists(id);
    return this.prisma.module.update({
      where: { id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name } : {}),
        ...(dto.unit !== undefined ? { unit: dto.unit } : {}),
      },
    });
  }

  async deleteModule(id: string) {
    const existing = await this.prisma.module.findUnique({ where: { id } });
    if (!existing) {
      // Already deleted (e.g. a stale UI list or a duplicate click) — the desired
      // end state (module gone) is already true, so treat this as a success
      // instead of surfacing a confusing "not found" error to the admin.
      return { deleted: true };
    }
    const lessons = await this.prisma.lesson.findMany({ where: { moduleId: id }, select: { id: true } });
    const lessonIds = lessons.map((l) => l.id);
    if (lessonIds.length) {
      await this.prisma.question.deleteMany({ where: { lessonId: { in: lessonIds } } });
    }
    await this.prisma.module.delete({ where: { id } });
    return { deleted: true };
  }

  private async assertModuleIdFree(id: string) {
    const existing = await this.prisma.module.findUnique({ where: { id } });
    if (existing) throw new BadRequestException(`Module id "${id}" is already in use.`);
  }

  private async assertModuleExists(id: string) {
    const existing = await this.prisma.module.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException(`Module ${id} not found`);
  }

  async createLesson(dto: CreateLessonDto) {
    await this.assertModuleExists(dto.moduleId);

    const id = dto.id ? slugify(dto.id) : slugify(`${dto.moduleId}-${dto.title}`);
    if (!id) throw new BadRequestException('Could not generate a valid lesson id from the title.');
    await this.assertLessonIdFree(id);

    return this.prisma.lesson.create({
      data: {
        id,
        moduleId: dto.moduleId,
        title: dto.title,
        xp: dto.xp ?? 20,
        order: dto.order ?? 0,
      },
    });
  }

  async updateLesson(id: string, dto: UpdateLessonDto) {
    await this.assertLessonExists(id);
    return this.prisma.lesson.update({
      where: { id },
      data: {
        ...(dto.title !== undefined ? { title: dto.title } : {}),
        ...(dto.xp !== undefined ? { xp: dto.xp } : {}),
        ...(dto.order !== undefined ? { order: dto.order } : {}),
      },
    });
  }

  async deleteLesson(id: string) {
    const existing = await this.prisma.lesson.findUnique({ where: { id } });
    if (!existing) {
      // Already deleted — treat as success rather than erroring (see deleteModule).
      return { deleted: true };
    }
    await this.prisma.question.deleteMany({ where: { lessonId: id } });
    await this.prisma.lesson.delete({ where: { id } });
    return { deleted: true };
  }

  private async assertLessonIdFree(id: string) {
    const existing = await this.prisma.lesson.findUnique({ where: { id } });
    if (existing) throw new BadRequestException(`Lesson id "${id}" is already in use.`);
  }

  private async assertLessonExists(id: string) {
    const existing = await this.prisma.lesson.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException(`Lesson ${id} not found`);
  }

  async getQuestionsForLesson(lessonId: string) {
    const lesson = await this.prisma.lesson.findUnique({ where: { id: lessonId } });
    if (!lesson) throw new NotFoundException(`Lesson ${lessonId} not found`);

    const questions = await this.prisma.question.findMany({
      where: { lessonId },
      orderBy: [{ order: 'asc' }, { id: 'asc' }],
    });

    return {
      lessonId,
      lessonTitle: lesson.title,
      questions,
    };
  }

  async createQuestion(dto: CreateQuestionDto) {
    await this.assertLessonExists(dto.lessonId);

    // Auto-append to the end of this lesson's order unless the caller
    // explicitly specified one, so new questions don't all collide at 0
    // and jump to the front of the list.
    let order = dto.order;
    if (order === undefined) {
      const last = await this.prisma.question.findFirst({
        where: { lessonId: dto.lessonId },
        orderBy: { order: 'desc' },
      });
      order = last ? last.order + 1 : 0;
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
        order,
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
    const existing = await this.prisma.question.findUnique({ where: { id } });
    if (!existing) {
      // Already deleted — treat as success rather than erroring (see deleteModule).
      return { deleted: true };
    }
    await this.prisma.question.delete({ where: { id } });
    return { deleted: true };
  }

  private async assertQuestionExists(id: number) {
    const existing = await this.prisma.question.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException(`Question ${id} not found`);
  }

  // Body: { lessonId, orderedIds } — orderedIds must be the full, exact
  // set of question ids belonging to this lesson, in the new order.
  //
  // Uses a single raw UPDATE with a CASE expression instead of N
  // sequential updates inside $transaction. This avoids Prisma's
  // interactive transaction timeout (default 5000ms) entirely, since
  // it's one DB round trip regardless of how many questions there are.
  // Values are fully parameterized via Prisma.sql/Prisma.join, so this
  // is safe from SQL injection.
  async reorderQuestions(lessonId: string, orderedIds: number[]) {
    await this.assertLessonExists(lessonId);

    const existing = await this.prisma.question.findMany({
      where: { lessonId },
      select: { id: true },
    });
    const existingIds = new Set(existing.map((q) => q.id));

    const allBelong = orderedIds.every((id) => existingIds.has(id));
    if (!allBelong || orderedIds.length !== existingIds.size) {
      throw new BadRequestException("orderedIds must match this lesson's question set exactly");
    }

    await this.prisma.$executeRaw`
      UPDATE "Question"
      SET "order" = CASE id
        ${Prisma.join(
          orderedIds.map((id, index) => Prisma.sql`WHEN ${id} THEN ${index}`),
          ' ',
        )}
        ELSE "order"
      END
      WHERE id IN (${Prisma.join(orderedIds)})
    `;

    return { ok: true };
  }
}