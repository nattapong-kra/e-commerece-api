import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { PaginationQueryDto, toPagination } from './pagination-query.dto.js';

async function validateQuery(
  plain: Record<string, unknown>,
): Promise<string[]> {
  const dto = plainToInstance(PaginationQueryDto, plain);
  const errors = await validate(dto);
  return errors.flatMap((error) => Object.values(error.constraints ?? {}));
}

describe('PaginationQueryDto', () => {
  it('accepts the default page and an in-range page', async () => {
    expect(await validateQuery({})).toEqual([]);
    expect(await validateQuery({ skip: 200, limit: 10 })).toEqual([]);
    expect(toPagination(plainToInstance(PaginationQueryDto, {}))).toEqual({
      skip: 0,
      limit: 20,
    });
    expect(
      toPagination(plainToInstance(PaginationQueryDto, { skip: 0, limit: 2 })),
    ).toEqual({ skip: 0, limit: 2 });
  });

  it('rejects limit outside 1–100 and a negative skip', async () => {
    for (const limit of [0, 101, -1, 'abc']) {
      expect(await validateQuery({ limit })).not.toEqual([]);
    }
    expect(await validateQuery({ skip: -1 })).not.toEqual([]);
  });
});
