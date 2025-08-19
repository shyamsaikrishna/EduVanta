import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsUUID, ArrayMinSize } from 'class-validator';

export class ReorderQuestionsDto {
  @ApiProperty({
    example: [
      '123e4567-e89b-12d3-a456-426614174000',
      '223e4567-e89b-12d3-a456-426614174000',
    ],
    description: 'Array of question IDs in the desired order',
  })
  @IsArray()
  @ArrayMinSize(1)
  @IsUUID(4, { each: true })
  questionIds: string[];
}