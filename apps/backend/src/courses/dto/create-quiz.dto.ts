import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsUUID, IsOptional, IsNumber, Min } from 'class-validator';

export class CreateQuizDto {
  @ApiProperty({ example: 'HTML Basics Quiz' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'Test your knowledge of HTML basics' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsUUID()
  @IsNotEmpty()
  lessonId: string;

  @ApiProperty({ example: 10, required: false })
  @IsNumber()
  @Min(1)
  @IsOptional()
  timeLimit?: number;

  @ApiProperty({ example: 70, required: false })
  @IsNumber()
  @Min(0)
  @IsOptional()
  passingScore?: number;
}