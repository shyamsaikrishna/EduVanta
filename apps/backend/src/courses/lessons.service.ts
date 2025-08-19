import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateLessonDto } from './dto/create-lesson.dto';
import { UpdateLessonDto } from './dto/update-lesson.dto';
import { GamificationService } from '../gamification/gamification.service';

@Injectable()
export class LessonsService {
  constructor(
    private prisma: PrismaService,
    private gamificationService: GamificationService,
  ) {}

  async create(createLessonDto: CreateLessonDto) {
    // Get the highest order in the course
    const highestOrder = await this.prisma.lesson.findFirst({
      where: { courseId: createLessonDto.courseId },
      orderBy: { order: 'desc' },
      select: { order: true },
    });

    const order = highestOrder ? highestOrder.order + 1 : 1;

    return this.prisma.lesson.create({
      data: {
        ...createLessonDto,
        order,
      },
    });
  }

  async findAll(courseId: string) {
    return this.prisma.lesson.findMany({
      where: { courseId },
      orderBy: { order: 'asc' },
      include: {
        quizzes: {
          select: {
            id: true,
            title: true,
            description: true,
            _count: {
              select: { questions: true },
            },
          },
        },
      },
    });
  }

  async findOne(id: string) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id },
      include: {
        quizzes: {
          include: {
            questions: {
              select: {
                id: true,
                text: true,
                type: true,
                options: true,
                // Don't include correct answers
              },
            },
          },
        },
      },
    });

    if (!lesson) {
      throw new NotFoundException(`Lesson with ID ${id} not found`);
    }

    return lesson;
  }

  async update(id: string, updateLessonDto: UpdateLessonDto) {
    await this.findOne(id); // Check if lesson exists

    return this.prisma.lesson.update({
      where: { id },
      data: updateLessonDto,
    });
  }

  async remove(id: string) {
    await this.findOne(id); // Check if lesson exists

    return this.prisma.lesson.delete({
      where: { id },
    });
  }

  async reorderLessons(courseId: string, lessonIds: string[]) {
    // Verify all lessons belong to the course
    const lessons = await this.prisma.lesson.findMany({
      where: { courseId },
      select: { id: true },
    });

    const lessonIdSet = new Set(lessons.map((lesson) => lesson.id));
    const allLessonsExist = lessonIds.every((id) => lessonIdSet.has(id));

    if (!allLessonsExist) {
      throw new NotFoundException('One or more lessons not found in this course');
    }

    // Update order for each lesson
    const updates = lessonIds.map((id, index) => {
      return this.prisma.lesson.update({
        where: { id },
        data: { order: index + 1 },
      });
    });

    await this.prisma.$transaction(updates);

    return { success: true, message: 'Lessons reordered successfully' };
  }

  async markLessonCompleted(lessonId: string, userId: string) {
    const lesson = await this.findOne(lessonId);

    // Check if already completed
    const existingCompletion = await this.prisma.lessonCompletion.findUnique({
      where: {
        userId_lessonId: {
          userId,
          lessonId,
        },
      },
    });

    if (existingCompletion) {
      return existingCompletion;
    }

    // Create completion record
    const completion = await this.prisma.lessonCompletion.create({
      data: {
        userId,
        lessonId,
      },
    });

    // Award XP for completing the lesson
    await this.gamificationService.awardXp({
      userId,
      amount: 10,
      reason: `Completed lesson: ${lesson.title}`,
    });

    return completion;
  }

  async getUserLessonCompletions(userId: string, courseId: string) {
    const lessons = await this.prisma.lesson.findMany({
      where: { courseId },
      select: { id: true },
    });

    const lessonIds = lessons.map((lesson) => lesson.id);

    return this.prisma.lessonCompletion.findMany({
      where: {
        userId,
        lessonId: { in: lessonIds },
      },
    });
  }
}