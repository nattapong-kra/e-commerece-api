import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

export interface Pagination {
  skip: number;
  limit: number;
}

export class PaginationQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  skip?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;
}

export function toPagination(query: PaginationQueryDto): Pagination {
  return {
    skip: query.skip ?? 0,
    limit: query.limit ?? 20,
  };
}
