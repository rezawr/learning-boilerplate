import { ArrayMinSize, ArrayNotEmpty, IsArray } from 'class-validator';
import { Type } from 'class-transformer';

export class CorsConfig {
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMinSize(1)
  @Type(() => String)
  origins!: string[];
}
