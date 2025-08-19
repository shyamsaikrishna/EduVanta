import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsObject, IsOptional } from 'class-validator';

export class SendPushDto {
  @ApiProperty({ example: 'user-uuid' })
  @IsString()
  @IsNotEmpty()
  userId: string;

  @ApiProperty({ example: 'New Badge Earned' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'Congratulations! You earned the Quick Learner badge.' })
  @IsString()
  @IsNotEmpty()
  body: string;

  @ApiProperty({
    example: { badgeId: 'badge-uuid', type: 'badge_earned' },
    required: false,
  })
  @IsObject()
  @IsOptional()
  data?: Record<string, any>;
}