import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MODULES } from '../data/lessons.data';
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
    const [userCount, questionCount, dbModuleCount, dbLessonCount] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.question.count(),
      this.prisma.module.count(),
      this.prisma.lesson.count(),
    ]);
    const staticLessonCount = MODULES.reduce((sum, mod) => sum + mod.lessons.length, 0);
    return {
      userCount,
      questionCount,
      lessonCount: staticLessonCount + dbLessonCount,
      moduleCount: MODULES.length + dbModuleCount,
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
    const staticList = MODULES.map((mod) => ({
      id: mod.id,
      name: mod.name,
      unit: mod.unit,
      custom: false,
      lessons: mod.lessons.map((l) => ({
        id: l.id,
        title: l.title,
        xp: l.xp,
        builtInQuestionCount: l.questions.length,
        custom: false,
      })),
    }));

    const dbModules = await this.prisma.module.findMany({
      include: { lessons: { orderBy: [{ order: 'asc' }, { id: 'asc' }] } },
      orderBy: { unit: 'asc' },
    });

    const customList = dbModules.map((mod) => ({
      id: mod.id,
      name: mod.name,
      unit: mod.unit,
      custom: true,
      lessons: mod.lessons.map((l) => ({
        id: l.id,
        title: l.title,
        xp: l.xp,
        builtInQuestionCount: 0,
        custom: true,
      })),
    }));

    return [...staticList, ...customList];
  }

  async createModule(dto: CreateModuleDto) {
    const id = dto.id ? slugify(dto.id) : slugify(dto.name);
    if (!id) throw new BadRequestException('Could not generate a valid module id from the name.');
    await this.assertModuleIdFree(id);
    return this.prisma.module.create({ data: { id, name: dto.name, unit: dto.unit } });
  }

  async updateModule(id: string, dto: UpdateModuleDto) {
    await this.assertDbModuleExists(id);
    return this.prisma.module.update({
      where: { id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name } : {}),
        ...(dto.unit !== undefined ? { unit: dto.unit } : {}),
      },
    });
  }

  async deleteModule(id: string) {
    await this.assertDbModuleExists(id);
    const lessons = await this.prisma.lesson.findMany({ where: { moduleId: id }, select: { id: true } });
    const lessonIds = lessons.map((l) => l.id);
    if (lessonIds.length) {
      await this.prisma.question.deleteMany({ where: { lessonId: { in: lessonIds } } });
    }
    await this.prisma.module.delete({ where: { id } });
    return { deleted: true };
  }

  private async assertModuleIdFree(id: string) {
    if (MODULES.some((m) => m.id === id)) {
      throw new BadRequestException(`Module id "${id}" is already used by a built-in module.`);
    }
    const existing = await this.prisma.module.findUnique({ where: { id } });
    if (existing) throw new BadRequestException(`Module id "${id}" is already in use.`);
  }

  private async assertDbModuleExists(id: string) {
    const existing = await this.prisma.module.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Module ${id} not found (built-in modules cannot be edited).`);
    }
  }

  private async findAnyModule(id: string) {
    if (MODULES.some((m) => m.id === id)) return true;
    const existing = await this.prisma.module.findUnique({ where: { id } });
    return !!existing;
  }

  async createLesson(dto: CreateLessonDto) {
    const moduleExists = await this.findAnyModule(dto.moduleId);
    if (!moduleExists) throw new NotFoundException(`Module ${dto.moduleId} not found`);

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
    await this.assertDbLessonExists(id);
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
    await this.assertDbLessonExists(id);
    await this.prisma.question.deleteMany({ where: { lessonId: id } });
    await this.prisma.lesson.delete({ where: { id } });
    return { deleted: true };
  }

  private async assertLessonIdFree(id: string) {
    if (this.findStaticLesson(id)) {
      throw new BadRequestException(`Lesson id "${id}" is already used by a built-in lesson.`);
    }
    const existing = await this.prisma.lesson.findUnique({ where: { id } });
    if (existing) throw new BadRequestException(`Lesson id "${id}" is already in use.`);
  }

  private async assertDbLessonExists(id: string) {
    const existing = await this.prisma.lesson.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Lesson ${id} not found (built-in lessons cannot be edited).`);
    }
  }

  private findStaticLesson(lessonId: string) {
    for (const mod of MODULES) {
      const lesson = mod.lessons.find((l) => l.id === lessonId);
      if (lesson) return lesson;
    }
    return null;
  }

  private async lessonExistsAnywhere(lessonId: string) {
    if (this.findStaticLesson(lessonId)) return true;
    const existing = await this.prisma.lesson.findUnique({ where: { id: lessonId } });
    return !!existing;
  }

  async getQuestionsForLesson(lessonId: string) {
    const staticLesson = this.findStaticLesson(lessonId);
    const dbLesson = staticLesson ? null : await this.prisma.lesson.findUnique({ where: { id: lessonId } });

    if (!staticLesson && !dbLesson) {
      throw new NotFoundException(`Lesson ${lessonId} not found`);
    }

    const custom = await this.prisma.question.findMany({
      where: { lessonId },
      orderBy: [{ order: 'asc' }, { id: 'asc' }],
    });

    return {
      lessonId,
      lessonTitle: staticLesson ? staticLesson.title : dbLesson!.title,
      builtIn: staticLesson
        ? staticLesson.questions.map((q, i) => ({ ...q, index: i, source: 'built-in' as const }))
        : [],
      custom: custom.map((q) => ({ ...q, source: 'custom' as const })),
    };
  }

  async createQuestion(dto: CreateQuestionDto) {
    if (!(await this.lessonExistsAnywhere(dto.lessonId))) {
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