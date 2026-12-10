import { ApiProperty } from '@nestjs/swagger';

export class UserResponse {
  @ApiProperty()
  id: number;

  @ApiProperty()
  email: string;

  @ApiProperty()
  name: string;

  @ApiProperty({ enum: ['USER', 'ADMIN'] })
  role: 'USER' | 'ADMIN';

  @ApiProperty({ example: '2026-12-10T14:00:00.000Z' })
  createdAt: string;
}
