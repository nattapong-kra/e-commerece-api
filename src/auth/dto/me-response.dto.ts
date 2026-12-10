import { ApiProperty } from '@nestjs/swagger';
import type { AuthRole } from '../authenticated-request.js';

export class MeResponse {
  @ApiProperty()
  id: number;

  @ApiProperty()
  email: string;

  @ApiProperty({ enum: ['USER', 'ADMIN'] })
  role: AuthRole;
}
