import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsUUID } from 'class-validator';

export class CreateLessonDto {
  @ApiProperty({ example: 'Introduction to HTML' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'Learn the basics of HTML markup language' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ example: '<h1>HTML Basics</h1><p>HTML is a markup language...</p>' })
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsUUID()
  @IsNotEmpty()
  courseId: string;

  @ApiProperty({ example: 'https://example.com/video.mp4', required: false })
  @IsString()
  @IsOptional()
  videoUrl?: string;
}