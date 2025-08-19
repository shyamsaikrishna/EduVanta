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
import { LessonsService } from './lessons.service';
import { CreateLessonDto } from './dto/create-lesson.dto';
import { UpdateLessonDto } from './dto/update-lesson.dto';
import { ReorderLessonsDto } from './dto/reorder-lessons.dto';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('lessons')
@Controller('lessons')
@ApiBearerAuth()
export class LessonsController {
  constructor(private readonly lessonsService: LessonsService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({ summary: 'Create a new lesson' })
  @ApiResponse({ status: 201, description: 'Lesson created successfully' })
  create(@Body() createLessonDto: CreateLessonDto) {
    return this.lessonsService.create(createLessonDto);
  }

  @Get('course/:courseId')
  @ApiOperation({ summary: 'Get all lessons for a course' })
  @ApiResponse({ status: 200, description: 'Return all lessons for the course' })
  findAll(@Param('courseId') courseId: string) {
    return this.lessonsService.findAll(courseId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a lesson by ID' })
  @ApiResponse({ status: 200, description: 'Return the lesson' })
  @ApiResponse({ status: 404, description: 'Lesson not found' })
  findOne(@Param('id') id: string) {
    return this.lessonsService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({ summary: 'Update a lesson' })
  @ApiResponse({ status: 200, description: 'Lesson updated successfully' })
  @ApiResponse({ status: 404, description: 'Lesson not found' })
  update(@Param('id') id: string, @Body() updateLessonDto: UpdateLessonDto) {
    return this.lessonsService.update(id, updateLessonDto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({ summary: 'Delete a lesson' })
  @ApiResponse({ status: 200, description: 'Lesson deleted successfully' })
  @ApiResponse({ status: 404, description: 'Lesson not found' })
  remove(@Param('id') id: string) {
    return this.lessonsService.remove(id);
  }

  @Post('course/:courseId/reorder')
  @Roles(UserRole.ADMIN, UserRole.TEACHER)
  @ApiOperation({ summary: 'Reorder lessons in a course' })
  @ApiResponse({ status: 200, description: 'Lessons reordered successfully' })
  reorderLessons(
    @Param('courseId') courseId: string,
    @Body() reorderLessonsDto: ReorderLessonsDto,
  ) {
    return this.lessonsService.reorderLessons(courseId, reorderLessonsDto.lessonIds);
  }

  @Post(':id/complete')
  @ApiOperation({ summary: 'Mark a lesson as completed' })
  @ApiResponse({ status: 201, description: 'Lesson marked as completed' })
  markLessonCompleted(@Param('id') id: string, @Req() req) {
    return this.lessonsService.markLessonCompleted(id, req.user.sub);
  }

  @Get('course/:courseId/completions')
  @ApiOperation({ summary: 'Get user lesson completions for a course' })
  @ApiResponse({ status: 200, description: 'Return user lesson completions' })
  getUserLessonCompletions(@Param('courseId') courseId: string, @Req() req) {
    return this.lessonsService.getUserLessonCompletions(req.user.sub, courseId);
  }
}