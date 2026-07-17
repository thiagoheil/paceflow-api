import { Injectable } from "@nestjs/common";
import * as bcrypt from "bcryptjs";
import type { PasswordHasherPort } from "../../domain/ports";

@Injectable()
export class BcryptPasswordHasher implements PasswordHasherPort {
  private readonly rounds = 10;

  hash(plain: string): Promise<string> {
    return bcrypt.hash(plain, this.rounds);
  }

  compare(plain: string, hash: string): Promise<boolean> {
    return bcrypt.compare(plain, hash);
  }
}
