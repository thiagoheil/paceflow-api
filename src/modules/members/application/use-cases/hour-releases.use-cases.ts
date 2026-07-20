import { UseCase } from "../../../../shared/domain/use-case";
import { NotFoundError } from "../../../../shared/domain/domain-error";
import {
  validarCompetencia,
  validarHorasLiberacao,
} from "../../domain/services/capacidade";
import {
  LiberacaoNaoEncontradaError,
  MembroNaoEncontradoError,
} from "../../domain/errors/members.errors";
import type {
  LiberacaoHoras,
  LiberacaoHorasRepositoryPort,
  MembersRepositoryPort,
} from "../../domain/ports";

export interface ListHourReleasesInput {
  empresaId: string;
  memberId: string;
  competencia?: string;
}

export class ListHourReleasesUseCase
  implements UseCase<ListHourReleasesInput, LiberacaoHoras[]>
{
  constructor(
    private readonly members: MembersRepositoryPort,
    private readonly liberacoes: LiberacaoHorasRepositoryPort,
  ) {}

  async execute(input: ListHourReleasesInput): Promise<LiberacaoHoras[]> {
    const member = await this.members.findById(input.empresaId, input.memberId);
    if (!member) throw new MembroNaoEncontradoError();
    if (input.competencia !== undefined) validarCompetencia(input.competencia);
    return this.liberacoes.listByMember(input.empresaId, input.memberId, input.competencia);
  }
}

export interface CreateHourReleaseInput {
  empresaId: string;
  requesterMemberId: string;
  memberId: string;
  projetoId: string;
  competencia: string;
  horas: number;
  observacao?: string;
}

/** Libera horas extras para membro+projeto+competência (auditado: definidoPor). */
export class CreateHourReleaseUseCase
  implements UseCase<CreateHourReleaseInput, LiberacaoHoras>
{
  constructor(
    private readonly members: MembersRepositoryPort,
    private readonly liberacoes: LiberacaoHorasRepositoryPort,
  ) {}

  async execute(input: CreateHourReleaseInput): Promise<LiberacaoHoras> {
    const member = await this.members.findById(input.empresaId, input.memberId);
    if (!member) throw new MembroNaoEncontradoError();

    validarCompetencia(input.competencia);
    validarHorasLiberacao(input.horas);

    const projetoOk = await this.liberacoes.existeProjeto(input.empresaId, input.projetoId);
    if (!projetoOk) throw new NotFoundError("Projeto não encontrado.", "PROJETO_NAO_ENCONTRADO");

    return this.liberacoes.create({
      empresaId: input.empresaId,
      membroId: input.memberId,
      projetoId: input.projetoId,
      competencia: input.competencia,
      horas: input.horas,
      definidoPor: input.requesterMemberId,
      observacao: input.observacao,
    });
  }
}

export interface DeleteHourReleaseInput {
  empresaId: string;
  memberId: string;
  releaseId: string;
}

export class DeleteHourReleaseUseCase implements UseCase<DeleteHourReleaseInput, { ok: true }> {
  constructor(private readonly liberacoes: LiberacaoHorasRepositoryPort) {}

  async execute(input: DeleteHourReleaseInput): Promise<{ ok: true }> {
    const removed = await this.liberacoes.delete(
      input.empresaId,
      input.memberId,
      input.releaseId,
    );
    if (!removed) throw new LiberacaoNaoEncontradaError();
    return { ok: true };
  }
}
