import { Injectable } from '@nestjs/common';
import { hash } from 'bcrypt';

const BCRYPT_COST = 10;

@Injectable()
export class PasswordService {
  hash(plain: string): Promise<string> {
    return hash(plain, BCRYPT_COST);
  }
}
