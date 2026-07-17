import { Injectable } from "@nestjs/common";
import { CargoModulos } from "../../domain/permissions";
import { PrismaService } from "../prisma/prisma.service";

export type VisibleMembers = "todos" | string[];

/**
 * Escopo de dados de pessoas por módulo: resolve QUAIS membros o solicitante
 * pode consumir num módulo ("todos" | proprio | times | usuarios).
 * Os repositórios de listagem usam o resultado para filtrar por responsável.
 */
@Injectable()
export class ScopeService {
  constructor(private readonly prisma: PrismaService) {}

  async visibleMemberIds(
    empresaId: string,
    memberId: string,
    moduleKey: string,
  ): Promise<VisibleMembers> {
    const member = await this.prisma.member.findFirst({
      where: { id: memberId, empresaId },
      include: { cargo: true },
    });
    if (!member) return [];
    if (member.cargo.chave === "admin") return "todos";

    const modulos = member.cargo.modulos as unknown as CargoModulos;
    const acesso = modulos[moduleKey];
    if (!acesso || acesso.escopo === "todos") return "todos";
    if (acesso.escopo === "proprio") return [memberId];

    if (acesso.escopo === "times") {
      const doTime = await this.prisma.member.findMany({
        where: { empresaId, timeId: { in: acesso.timeIds ?? [] } },
        select: { id: true },
      });
      // o próprio usuário sempre se enxerga
      return [...new Set([...doTime.map((m) => m.id), memberId])];
    }
    // escopo "usuarios"
    return [...new Set([...(acesso.membroIds ?? []), memberId])];
  }
}
