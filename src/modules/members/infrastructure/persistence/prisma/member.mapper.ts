import type { Member as PrismaMember } from "@prisma/client";
import {
  ContratoPeriodo,
  ContratoTipo,
  Member,
  MemberStatus,
} from "../../../domain/entities/member.entity";

/** Converte a linha do Prisma para a entidade — o tipo do Prisma morre aqui. */
export function memberToDomain(row: PrismaMember): Member {
  return new Member(
    row.id,
    row.empresaId,
    row.userId ?? undefined,
    row.nome,
    row.email,
    row.avatarUrl ?? undefined,
    row.cargoId,
    row.timeId ?? undefined,
    row.status as MemberStatus,
    row.ativo,
    Number(row.custoHora),
    {
      tipo: row.contratoTipo as ContratoTipo,
      periodo: row.contratoPeriodo as ContratoPeriodo,
      horasLimite: Number(row.contratoHorasLimite),
      valorMensal: row.contratoValorMensal === null ? undefined : Number(row.contratoValorMensal),
    },
    Number(row.capacidadeSemanal),
    {
      prefTema: row.prefTema ?? undefined,
      prefFormato24h: row.prefFormato24h ?? undefined,
      prefSemanaInicio: row.prefSemanaInicio ?? undefined,
      prefTimezone: row.prefTimezone ?? undefined,
    },
    row.criadoEm,
  );
}
