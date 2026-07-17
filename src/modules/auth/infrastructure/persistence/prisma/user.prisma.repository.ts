import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../../../../shared/infrastructure/prisma/prisma.service";
import { User } from "../../../domain/entities/user.entity";
import type { UserRepositoryPort } from "../../../domain/ports";
import type { User as PrismaUser } from "@prisma/client";

/** Nunca vaza tipo do Prisma: converte para a entidade de domínio. */
function toDomain(row: PrismaUser): User {
  return new User(row.id, row.email, row.senhaHash, row.criadoEm);
}

@Injectable()
export class UserPrismaRepository implements UserRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async findByEmail(email: string): Promise<User | null> {
    const row = await this.prisma.user.findUnique({ where: { email } });
    return row ? toDomain(row) : null;
  }

  async findById(id: string): Promise<User | null> {
    const row = await this.prisma.user.findUnique({ where: { id } });
    return row ? toDomain(row) : null;
  }

  async create(params: { id: string; email: string; senhaHash: string }): Promise<User> {
    const row = await this.prisma.user.create({ data: params });
    return toDomain(row);
  }
}
