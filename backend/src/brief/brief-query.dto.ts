import { IsISO8601, IsOptional, Matches } from 'class-validator';

const MESSAGE = 'date must be a real date in YYYY-MM-DD format';

export class BriefQueryDto {
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: MESSAGE })
  @IsISO8601({ strict: true }, { message: MESSAGE })
  date?: string;
}
