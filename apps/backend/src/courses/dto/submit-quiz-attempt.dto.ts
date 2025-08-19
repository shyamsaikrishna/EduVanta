import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsNotEmpty, IsUUID, ValidateNested, IsString } from 'class-validator';
import { Type } from 'class-transformer';

class AnswerDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsUUID()
  @IsNotEmpty()
  questionId: string;

  @ApiProperty({
    example: 'Hyper Text Markup Language',
    description: 'For MULTIPLE_CHOICE, provide a string. For MULTIPLE_ANSWER, provide an array of strings. For TRUE_FALSE, provide "true" or "false".',
  })
  @IsNotEmpty()
  answer: string | string[];
}

export class SubmitQuizAttemptDto {
  @ApiProperty({
    type: [AnswerDto],
    description: 'Array of answers for each question in the quiz',
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AnswerDto)
  answers: AnswerDto[];
}