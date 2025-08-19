import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsUUID } from 'class-validator';

export class SubmitCodeDto {
  @ApiProperty({ example: 'public class Solution { public static void main(String[] args) { System.out.println("Hello World"); } }' })
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiProperty({ example: 'question-uuid' })
  @IsUUID()
  @IsNotEmpty()
  questionId: string;
}