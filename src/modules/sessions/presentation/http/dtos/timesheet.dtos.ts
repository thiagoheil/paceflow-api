import { IsNotEmpty, IsOptional, IsString, Matches } from "class-validator";

/** DTOs HTTP do timesheet — só validação de forma. */

const DATA_RE = /^\d{4}-\d{2}-\d{2}$/;

export class TimesheetPeriodoQueryDto {
  @Matches(DATA_RE, { message: 'from deve estar no formato "YYYY-MM-DD"' })
  from!: string;

  @Matches(DATA_RE, { message: 'to deve estar no formato "YYYY-MM-DD"' })
  to!: string;

  /** Omitido = o próprio membro da sessão */
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  memberId?: string;
}

export class TimesheetPeriodoBodyDto extends TimesheetPeriodoQueryDto {}
