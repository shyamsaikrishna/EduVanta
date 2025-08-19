import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateQuizDto } from './dto/create-quiz.dto';
import { UpdateQuizDto } from './dto/update-quiz.dto';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';
import { SubmitQuizAttemptDto } from './dto/submit-quiz-attempt.dto';
import { SubmitCodeDto } from './dto/submit-code.dto';
import { GamificationService } from '../gamification/gamification.service';
import { CodeExecutionService } from './code-execution.service';

@Injectable()
export class QuizzesService {
  constructor(
    private prisma: PrismaService,
    private gamificationService: GamificationService,
    private codeExecutionService: CodeExecutionService,
  ) {}

  async createQuiz(createQuizDto: CreateQuizDto) {
    return this.prisma.quiz.create({
      data: createQuizDto,
    });
  }

  async findAllQuizzes(lessonId: string) {
    return this.prisma.quiz.findMany({
      where: { lessonId },
      include: {
        _count: {
          select: { questions: true },
        },
      },
    });
  }

  async findQuizById(id: string) {
    const quiz = await this.prisma.quiz.findUnique({
      where: { id },
      include: {
        questions: {
          orderBy: { order: 'asc' },
          select: {
            id: true,
            text: true,
            type: true,
            options: true,
            order: true,
            // Don't include correct answers
          },
        },
      },
    });

    if (!quiz) {
      throw new NotFoundException(`Quiz with ID ${id} not found`);
    }

    return quiz;
  }

  async updateQuiz(id: string, updateQuizDto: UpdateQuizDto) {
    await this.findQuizById(id); // Check if quiz exists

    return this.prisma.quiz.update({
      where: { id },
      data: updateQuizDto,
    });
  }

  async removeQuiz(id: string) {
    await this.findQuizById(id); // Check if quiz exists

    return this.prisma.quiz.delete({
      where: { id },
    });
  }

  async createQuestion(quizId: string, createQuestionDto: CreateQuestionDto) {
    // Get the highest order in the quiz
    const highestOrder = await this.prisma.question.findFirst({
      where: { quizId },
      orderBy: { order: 'desc' },
      select: { order: true },
    });

    const order = highestOrder ? highestOrder.order + 1 : 1;

    return this.prisma.question.create({
      data: {
        ...createQuestionDto,
        quizId,
        order,
      },
    });
  }

  async findAllQuestions(quizId: string, includeAnswers = false) {
    const select: any = {
      id: true,
      text: true,
      type: true,
      options: true,
      order: true,
    };

    if (includeAnswers) {
      select.correctAnswers = true;
    }

    return this.prisma.question.findMany({
      where: { quizId },
      select,
      orderBy: { order: 'asc' },
    });
  }

  async findQuestionById(id: string, includeAnswers = false) {
    const select: any = {
      id: true,
      text: true,
      type: true,
      options: true,
      order: true,
      quizId: true,
    };

    if (includeAnswers) {
      select.correctAnswers = true;
    }

    const question = await this.prisma.question.findUnique({
      where: { id },
      select,
    });

    if (!question) {
      throw new NotFoundException(`Question with ID ${id} not found`);
    }

    return question;
  }

  async updateQuestion(id: string, updateQuestionDto: UpdateQuestionDto) {
    await this.findQuestionById(id); // Check if question exists

    return this.prisma.question.update({
      where: { id },
      data: updateQuestionDto,
    });
  }

  async removeQuestion(id: string) {
    await this.findQuestionById(id); // Check if question exists

    return this.prisma.question.delete({
      where: { id },
    });
  }

  async reorderQuestions(quizId: string, questionIds: string[]) {
    // Verify all questions belong to the quiz
    const questions = await this.prisma.question.findMany({
      where: { quizId },
      select: { id: true },
    });

    const questionIdSet = new Set(questions.map((question) => question.id));
    const allQuestionsExist = questionIds.every((id) => questionIdSet.has(id));

    if (!allQuestionsExist) {
      throw new NotFoundException('One or more questions not found in this quiz');
    }

    // Update order for each question
    const updates = questionIds.map((id, index) => {
      return this.prisma.question.update({
        where: { id },
        data: { order: index + 1 },
      });
    });

    await this.prisma.$transaction(updates);

    return { success: true, message: 'Questions reordered successfully' };
  }

  async submitQuizAttempt(quizId: string, userId: string, submitQuizAttemptDto: SubmitQuizAttemptDto) {
    const quiz = await this.findQuizById(quizId);
    const questions = await this.findAllQuestions(quizId, true);

    // Validate that all questions are answered
    const answeredQuestionIds = new Set(submitQuizAttemptDto.answers.map((a) => a.questionId));
    const allQuestionsAnswered = questions.every((q) => answeredQuestionIds.has(q.id));

    if (!allQuestionsAnswered) {
      throw new BadRequestException('All questions must be answered');
    }

    // Calculate score
    let correctCount = 0;
    const questionMap = new Map(questions.map((q) => [q.id, q]));

    const answers = submitQuizAttemptDto.answers.map((answer) => {
      const question = questionMap.get(answer.questionId);
      const isCorrect = this.checkAnswer(question, answer.answer);

      if (isCorrect) {
        correctCount++;
      }

      return {
        questionId: answer.questionId,
        answer: answer.answer,
        isCorrect,
      };
    });

    const score = (correctCount / questions.length) * 100;

    // Create quiz attempt
    const quizAttempt = await this.prisma.quizAttempt.create({
      data: {
        quizId,
        userId,
        score,
        answers: {
          create: answers.map((a) => ({
            questionId: a.questionId,
            answer: a.answer,
            isCorrect: a.isCorrect,
          })),
        },
      },
      include: {
        answers: true,
      },
    });

    // Award XP based on score
    const xpAmount = Math.round(score / 10); // 0-10 XP based on score
    await this.gamificationService.awardXp({
      userId,
      amount: xpAmount,
      reason: `Completed quiz: ${quiz.title} with score ${score.toFixed(0)}%`,
    });

    return quizAttempt;
  }

  async executeCode(userId: string, submitCodeDto: SubmitCodeDto) {
    const { questionId, code } = submitCodeDto;
    
    // Find the question
    const question = await this.prisma.question.findUnique({
      where: { id: questionId },
    });
    
    if (!question) {
      throw new NotFoundException(`Question with ID ${questionId} not found`);
    }
    
    if (question.type !== 'CODING_EXERCISE') {
      throw new BadRequestException('This question is not a coding exercise');
    }
    
    // Parse test cases and expected outputs from the question
    const testCases = question.testCases as any[] || [];
    const expectedOutputs = question.expectedOutput as string[] || [];
    const language = question.language || 'java';
    
    // Execute the code
    const result = await this.codeExecutionService.executeCode(
      code,
      language,
      testCases,
      expectedOutputs,
    );
    
    // If all tests passed, award XP
    if (result.success && result.passedCount === result.totalTests && result.totalTests > 0) {
      await this.gamificationService.awardXp({
        userId,
        amount: 5, // Award 5 XP for completing a coding exercise
        reason: `Completed coding exercise: ${question.text}`,
      });
      
      // Record the successful answer
      await this.prisma.answer.create({
        data: {
          questionId,
          quizAttemptId: 'code-execution', // Special marker for code execution
          answer: code,
          isCorrect: true,
        },
      });
    }
    
    return result;
  }

  private checkAnswer(question: any, answer: any): boolean {
    switch (question.type) {
      case 'MULTIPLE_CHOICE':
        return question.correctAnswers.includes(answer);
      case 'MULTIPLE_ANSWER':
        if (!Array.isArray(answer) || !Array.isArray(question.correctAnswers)) {
          return false;
        }
        return (
          answer.length === question.correctAnswers.length &&
          answer.every((a) => question.correctAnswers.includes(a))
        );
      case 'TRUE_FALSE':
        return answer === question.correctAnswers[0];
      default:
        return false;
    }
  }

  async getUserQuizAttempts(userId: string, quizId?: string) {
    const where: any = { userId };
    if (quizId) {
      where.quizId = quizId;
    }

    return this.prisma.quizAttempt.findMany({
      where,
      include: {
        quiz: {
          select: {
            id: true,
            title: true,
            lessonId: true,
          },
        },
        answers: {
          include: {
            question: {
              select: {
                id: true,
                text: true,
                type: true,
                options: true,
                correctAnswers: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getQuizAttemptById(id: string) {
    const attempt = await this.prisma.quizAttempt.findUnique({
      where: { id },
      include: {
        quiz: {
          select: {
            id: true,
            title: true,
            lessonId: true,
          },
        },
        answers: {
          include: {
            question: {
              select: {
                id: true,
                text: true,
                type: true,
                options: true,
                correctAnswers: true,
              },
            },
          },
        },
      },
    });

    if (!attempt) {
      throw new NotFoundException(`Quiz attempt with ID ${id} not found`);
    }

    return attempt;
  }
}