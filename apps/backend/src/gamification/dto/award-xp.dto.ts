import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsNotEmpty, Min } from 'class-validator';

export class AwardXpDto {
  @ApiProperty({ example: 'user-uuid' })
  @IsString()
  @IsNotEmpty()
  userId: string;

  @ApiProperty({ example: 10 })
  @IsNumber()
  @Min(1)
  amount: number;

  @ApiProperty({ example: 'Completed lesson 1' })
  @IsString()
  @IsNotEmpty()
  reason: string;
}