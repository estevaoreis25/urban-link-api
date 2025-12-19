import { IsString, IsOptional, MinLength, MaxLength } from 'class-validator';

export class UpdateNewsDto {
  @IsOptional()
  @IsString({ message: 'Title must be a string' })
  @MinLength(3, { message: 'Title must have at least 3 characters' })
  @MaxLength(255, { message: 'Title must not exceed 255 characters' })
  title?: string;

  @IsOptional()
  @IsString({ message: 'Description must be a string' })
  @MinLength(10, { message: 'Description must have at least 10 characters' })
  @MaxLength(5000, { message: 'Description must not exceed 5000 characters' })
  description?: string;
}
