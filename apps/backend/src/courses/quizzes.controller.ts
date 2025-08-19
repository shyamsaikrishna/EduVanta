import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Req,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { QuizzesService } from './quizzes.service';
import { CreateQuizDto } from './dto/create-quiz.dto';
import { UpdateQuizDto } from './dto/update-quiz.dto';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';
import { ReorderQuestionsDto } from './dto/reorder-questions.dto';
import { SubmitQuizAttemptDto } from './dto/submit-quiz-attempt.dto';
import { SubmitCodeDto } from './dto/submit-code.dto';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('quizzes')
@Controller('quizzes')
@ApiBearerAuth()
export class QuizzesController {
  constructor(private readonly quizzesService: QuizzesService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({ summary: 'Create a new quiz' })
  @ApiResponse({ status: 201, description: 'Quiz created successfully' })
  createQuiz(@Body() createQuizDto: CreateQuizDto) {
    return this.quizzesService.createQuiz(createQuizDto);
  }

  @Get('lesson/:lessonId')
  @ApiOperation({ summary: 'Get all quizzes for a lesson' })
  @ApiResponse({ status: 200, description: 'Return all quizzes for the lesson' })
  findAllQuizzes(@Param('lessonId') lessonId: string) {
    return this.quizzesService.findAllQuizzes(lessonId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a quiz by ID' })
  @ApiResponse({ status: 200, description: 'Return the quiz' })
  @ApiResponse({ status: 404, description: 'Quiz not found' })
  findQuizById(@Param('id') id: string) {
    return this.quizzesService.findQuizById(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({ summary: 'Update a quiz' })
  @ApiResponse({ status: 200, description: 'Quiz updated successfully' })
  @ApiResponse({ status: 404, description: 'Quiz not found' })
  updateQuiz(@Param('id') id: string, @Body() updateQuizDto: UpdateQuizDto) {
    return this.quizzesService.updateQuiz(id, updateQuizDto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({ summary: 'Delete a quiz' })
  @ApiResponse({ status: 200, description: 'Quiz deleted successfully' })
  @ApiResponse({ status: 404, description: 'Quiz not found' })
  removeQuiz(@Param('id') id: string) {
    return this.quizzesService.removeQuiz(id);
  }

  @Post(':quizId/questions')
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({ summary: 'Create a new question for a quiz' })
  @ApiResponse({ status: 201, description: 'Question created successfully' })
  createQuestion(
    @Param('quizId') quizId: string,
    @Body() createQuestionDto: CreateQuestionDto,
  ) {
    return this.quizzesService.createQuestion(quizId, createQuestionDto);
  }

  @Get(':quizId/questions')
  @ApiOperation({ summary: 'Get all questions for a quiz' })
  @ApiResponse({ status: 200, description: 'Return all questions for the quiz' })
  findAllQuestions(@Param('quizId') quizId: string, @Req() req) {
    // Only include answers for teachers and admins
    const includeAnswers = [UserRole.ADMIN, UserRole.TEACHER].includes(req.user.role);
    return this.quizzesService.findAllQuestions(quizId, includeAnswers);
  }

  @Get(':quizId/questions/:id')
  @ApiOperation({ summary: 'Get a question by ID' })
  @ApiResponse({ status: 200, description: 'Return the question' })
  @ApiResponse({ status: 404, description: 'Question not found' })
  findQuestionById(@Param('id') id: string, @Req() req) {
    // Only include answers for teachers and admins
    const includeAnswers = [UserRole.ADMIN, UserRole.TEACHER].includes(req.user.role);
    return this.quizzesService.findQuestionById(id, includeAnswers);
  }

  @Patch(':quizId/questions/:id')
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({ summary: 'Update a question' })
  @ApiResponse({ status: 200, description: 'Question updated successfully' })
  @ApiResponse({ status: 404, description: 'Question not found' })
  updateQuestion(
    @Param('id') id: string,
    @Body() updateQuestionDto: UpdateQuestionDto,
  ) {
    return this.quizzesService.updateQuestion(id, updateQuestionDto);
  }

  @Delete(':quizId/questions/:id')
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({ summary: 'Delete a question' })
  @ApiResponse({ status: 200, description: 'Question deleted successfully' })
  @ApiResponse({ status: 404, description: 'Question not found' })
  removeQuestion(@Param('id') id: string) {
    return this.quizzesService.removeQuestion(id);
  }

  @Post(':quizId/questions/reorder')
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({ summary: 'Reorder questions in a quiz' })
  @ApiResponse({ status: 200, description: 'Questions reordered successfully' })
  reorderQuestions(
    @Param('quizId') quizId: string,
    @Body() reorderQuestionsDto: ReorderQuestionsDto,
  ) {
    return this.quizzesService.reorderQuestions(quizId, reorderQuestionsDto.questionIds);
  }

  @Post(':quizId/attempts')
  @ApiOperation({ summary: 'Submit a quiz attempt' })
  @ApiResponse({ status: 201, description: 'Quiz attempt submitted successfully' })
  submitQuizAttempt(
    @Param('quizId') quizId: string,
    @Body() submitQuizAttemptDto: SubmitQuizAttemptDto,
    @Req() req,
  ) {
    return this.quizzesService.submitQuizAttempt(quizId, req.user.sub, submitQuizAttemptDto);
  }

  @Post('code/execute')
  @ApiOperation({ summary: 'Execute code for a coding exercise' })
  @ApiResponse({ status: 200, description: 'Code executed successfully' })
  @ApiResponse({ status: 400, description: 'Invalid code submission' })
  @ApiResponse({ status: 404, description: 'Question not found' })
  executeCode(
    @Req() req: any,
    @Body() submitCodeDto: SubmitCodeDto,
  ) {
    return this.quizzesService.executeCode(req.user.sub, submitCodeDto);
  }

  @Get('attempts/user')
  @ApiOperation({ summary: 'Get all quiz attempts for the current user' })
  @ApiResponse({ status: 200, description: 'Return all quiz attempts for the user' })
  getUserQuizAttempts(@Req() req) {
    return this.quizzesService.getUserQuizAttempts(req.user.sub);
  }

  @Get(':quizId/attempts/user')
  @ApiOperation({ summary: 'Get all attempts for a specific quiz by the current user' })
  @ApiResponse({ status: 200, description: 'Return all quiz attempts for the user and quiz' })
  getUserQuizAttemptsForQuiz(@Param('quizId') quizId: string, @Req() req) {
    return this.quizzesService.getUserQuizAttempts(req.user.sub, quizId);
  }

  @Get('attempts/:id')
  @ApiOperation({ summary: 'Get a quiz attempt by ID' })
  @ApiResponse({ status: 200, description: 'Return the quiz attempt' })
  @ApiResponse({ status: 404, description: 'Quiz attempt not found' })
  getQuizAttemptById(@Param('id') id: string) {
    return this.quizzesService.getQuizAttemptById(id);
  }
}