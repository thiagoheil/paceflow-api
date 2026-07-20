import { IsIn, IsOptional, IsString, Matches } from "class-validator";

/** DTOs HTTP do módulo reports — só validação de forma. */

const DATA_RE = /^\d{4}-\d{2}-\d{2}$/;
const GROUP_BY = ["cliente", "projeto", "membro", "dia", "card"] as const;
const MODALIDADES = ["presencial", "remoto", "hibrido"] as const;

export class HoursReportQueryDto {
  @Matches(DATA_RE, { message: 'from deve estar no formato "YYYY-MM-DD"' })
  from!: string;

  @Matches(DATA_RE, { message: 'to deve estar no formato "YYYY-MM-DD"' })
  to!: string;

  @IsIn(GROUP_BY)
  groupBy!: (typeof GROUP_BY)[number];

  @IsOptional()
  @IsString()
  clienteId?: string;

  @IsOptional()
  @IsString()
  projetoId?: string;
}

export class ActiveUsersQueryDto {
  @Matches(DATA_RE, { message: 'from deve estar no formato "YYYY-MM-DD"' })
  from!: string;

  @Matches(DATA_RE, { message: 'to deve estar no formato "YYYY-MM-DD"' })
  to!: string;

  @IsOptional()
  @IsIn(MODALIDADES)
  modalidade?: (typeof MODALIDADES)[number];

  /** "true" filtra só quem registrou horas no período */
  @IsOptional()
  @IsIn(["true", "false"])
  somenteComAtividade?: string;
}
