import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsEnum, IsArray, IsOptional, IsObject, IsJSON } from 'class-validator';
import { QuestionType } from '@prisma/client';

export class CreateQuestionDto {
  @ApiProperty({ example: 'What does HTML stand for?' })
  @IsString()
  @IsNotEmpty()
  text: string;

  @ApiProperty({
    example: QuestionType.MULTIPLE_CHOICE,
    enum: QuestionType,
  })
  @IsEnum(QuestionType)
  @IsNotEmpty()
  type: QuestionType;

  @ApiProperty({
    example: [
      { id: '1', text: 'Hyper Text Markup Language' },
      { id: '2', text: 'High Tech Multi Language' },
      { id: '3', text: 'Hyper Transfer Markup Language' },
      { id: '4', text: 'None of the above' },
    ],
  })
  @IsArray()
  @IsOptional()
  options?: { id: string; text: string }[];

  @ApiProperty({
    example: ['Hyper Text Markup Language'],
    description: 'For MULTIPLE_CHOICE, provide a single string in an array. For MULTIPLE_ANSWER, provide multiple strings. For TRUE_FALSE, provide "true" or "false".',
  })
  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty()
  correctAnswers: string[];

  @ApiProperty({
    example: 'public class Solution {\n    public static void main(String[] args) {\n        // Your code here\n    }\n}',
    description: 'Starter code template for coding exercises',
    required: false
  })
  @IsString()
  @IsOptional()
  codeTemplate?: string;

  @ApiProperty({
    example: [
      { input: '5', description: 'Test with positive integer' },
      { input: '-3', description: 'Test with negative integer' },
      { input: '0', description: 'Test with zero' }
    ],
    description: 'Test cases for coding exercises',
    required: false
  })
  @IsOptional()
  testCases?: any;

  @ApiProperty({
    example: ['5', '-3', '0'],
    description: 'Expected outputs for test cases',
    required: false
  })
  @IsOptional()
  expectedOutput?: any;

  @ApiProperty({
    example: 'java',
    description: 'Programming language for the coding exercise',
    required: false
  })
  @IsString()
  @IsOptional()
  language?: string;

  @ApiProperty({ example: 'HTML is the standard markup language for Web pages.', required: false })
  @IsString()
  @IsOptional()
  explanation?: string;
}