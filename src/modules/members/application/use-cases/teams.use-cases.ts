import { randomUUID } from "node:crypto";
import { UseCase } from "../../../../shared/domain/use-case";
import { ValidationError } from "../../../../shared/domain/domain-error";
import { Time } from "../../domain/entities/time.entity";
import {
  MembroNaoEncontradoError,
  TimeNaoEncontradoError,
} from "../../domain/errors/members.errors";
import type { MembersRepositoryPort, TimesRepositoryPort } from "../../domain/ports";

export interface TeamOutput {
  id: string;
  nome: string;
  cor: string;
  liderId?: string;
  membros: number;
  criadoEm: Date;
}

function toOutput(time: Time, membros: number): TeamOutput {
  return {
    id: time.id,
    nome: time.nome,
    cor: time.cor,
    liderId: time.liderId,
    membros,
    criadoEm: time.criadoEm,
  };
}

export class ListTeamsUseCase implements UseCase<{ empresaId: string }, TeamOutput[]> {
  constructor(private readonly times: TimesRepositoryPort) {}

  async execute(input: { empresaId: string }): Promise<TeamOutput[]> {
    const rows = await this.times.list(input.empresaId);
    return rows.map((r) => toOutput(r.time, r.membros));
  }
}

export interface CreateTeamInput {
  empresaId: string;
  nome: string;
  cor?: string;
  liderId?: string;
}

export class CreateTeamUseCase implements UseCase<CreateTeamInput, TeamOutput> {
  constructor(
    private readonly times: TimesRepositoryPort,
    private readonly members: MembersRepositoryPort,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async execute(input: CreateTeamInput): Promise<TeamOutput> {
    if (!input.nome.trim()) {
      throw new ValidationError("Nome do time é obrigatório.", "TIME_NOME_OBRIGATORIO");
    }
    if (input.liderId) {
      const lider = await this.members.findById(input.empresaId, input.liderId);
      if (!lider) throw new MembroNaoEncontradoError();
    }
    const time = Time.criar({
      id: randomUUID(),
      empresaId: input.empresaId,
      nome: input.nome,
      cor: input.cor,
      liderId: input.liderId,
      agora: this.now(),
    });
    await this.times.create(time);
    return toOutput(time, 0);
  }
}

export interface UpdateTeamInput {
  empresaId: string;
  timeId: string;
  nome?: string;
  cor?: string;
  /** null remove o líder; undefined mantém. */
  liderId?: string | null;
}

export class UpdateTeamUseCase implements UseCase<UpdateTeamInput, TeamOutput> {
  constructor(
    private readonly times: TimesRepositoryPort,
    private readonly members: MembersRepositoryPort,
  ) {}

  async execute(input: UpdateTeamInput): Promise<TeamOutput> {
    const time = await this.times.findById(input.empresaId, input.timeId);
    if (!time) throw new TimeNaoEncontradoError();

    if (input.nome !== undefined) {
      if (!input.nome.trim()) {
        throw new ValidationError("Nome do time é obrigatório.", "TIME_NOME_OBRIGATORIO");
      }
      time.nome = input.nome.trim();
    }
    if (input.cor !== undefined) time.cor = input.cor;
    if (input.liderId !== undefined) {
      if (input.liderId) {
        const lider = await this.members.findById(input.empresaId, input.liderId);
        if (!lider) throw new MembroNaoEncontradoError();
      }
      time.liderId = input.liderId ?? undefined;
    }

    await this.times.update(time);
    const rows = await this.times.list(input.empresaId);
    const membros = rows.find((r) => r.time.id === time.id)?.membros ?? 0;
    return toOutput(time, membros);
  }
}

export interface DeleteTeamInput {
  empresaId: string;
  timeId: string;
}

export class DeleteTeamUseCase implements UseCase<DeleteTeamInput, { ok: true }> {
  constructor(private readonly times: TimesRepositoryPort) {}

  async execute(input: DeleteTeamInput): Promise<{ ok: true }> {
    const time = await this.times.findById(input.empresaId, input.timeId);
    if (!time) throw new TimeNaoEncontradoError();
    // Membros do time são desvinculados (timeId=null) na mesma transação
    await this.times.deleteComDesvinculo(input.empresaId, input.timeId);
    return { ok: true };
  }
}
