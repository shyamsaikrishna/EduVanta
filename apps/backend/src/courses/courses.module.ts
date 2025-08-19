import { Module } from '@nestjs/common';
import { CoursesService } from './courses.service';
import { CoursesController } from './courses.controller';
import { LessonsService } from './lessons.service';
import { LessonsController } from './lessons.controller';
import { QuizzesService } from './quizzes.service';
import { QuizzesController } from './quizzes.controller';
import { CodeExecutionService } from './code-execution.service';
import { GamificationModule } from '../gamification/gamification.module';

@Module({
  imports: [GamificationModule],
  controllers: [CoursesController, LessonsController, QuizzesController],
  providers: [CoursesService, LessonsService, QuizzesService, CodeExecutionService],
  exports: [CoursesService, LessonsService, QuizzesService, CodeExecutionService],
})
export class CoursesModule {}