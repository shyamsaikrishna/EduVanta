import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsNumber, Min, Max, IsUrl } from 'class-validator';

export class CreateCourseDto {
  @ApiProperty({ example: 'Introduction to Web Development' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: 'Learn the basics of HTML, CSS, and JavaScript' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ example: 'Web Development', required: false })
  @IsString()
  @IsOptional()
  category?: string;

  @ApiProperty({ example: 'https://example.com/course-image.jpg', required: false })
  @IsUrl()
  @IsOptional()
  imageUrl?: string;

  @ApiProperty({ example: 4.5, required: false })
  @IsNumber()
  @Min(0)
  @Max(5)
  @IsOptional()
  difficulty?: number;
}