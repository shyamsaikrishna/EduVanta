import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class RegisterFcmTokenDto {
  @ApiProperty({ example: 'fcm-token-string' })
  @IsString()
  @IsNotEmpty()
  token: string;

  @ApiProperty({ example: 'iPhone 12', required: false })
  @IsString()
  @IsOptional()
  device?: string;
}