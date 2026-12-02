import { Type } from 'class-transformer';
import { IsInt, Max, Min } from 'class-validator';

export class ItalyVmsWorkflowPassportDateDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(31)
  day: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(12)
  month: number;

  @Type(() => Number)
  @IsInt()
  @Min(1900)
  @Max(2100)
  year: number;
}
