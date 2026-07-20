import { UseCase } from "../../../../shared/domain/use-case";
import {
  normalizarParaSegunda,
  validarHorasCapacidade,
} from "../../domain/services/capacidade";
import { MembroNaoEncontradoError } from "../../domain/errors/members.errors";
import type {
  LimiteCapacidade,
  LimiteCapacidadeRepositoryPort,
  MembersRepositoryPort,
} from "../../domain/ports";

export interface GetCapacityLimitsInput {
  empresaId: string;
  memberId: string;
}

export class GetCapacityLimitsUseCase
  implements UseCase<GetCapacityLimitsInput, LimiteCapacidade[]>
{
  constructor(
    private readonly members: MembersRepositoryPort,
    private readonly limites: LimiteCapacidadeRepositoryPort,
  ) {}

  async execute(input: GetCapacityLimitsInput): Promise<LimiteCapacidade[]> {
    const member = await this.members.findById(input.empresaId, input.memberId);
    if (!member) throw new MembroNaoEncontradoError();
    return this.limites.listByMember(input.empresaId, input.memberId);
  }
}

export interface SetCapacityLimitInput {
  empresaId: string;
  requesterMemberId: string;
  memberId: string;
  semanaInicio: string; // YYYY-MM-DD (qualquer dia; normalizado para segunda)
  horas: number;
}

/** Capacidade versionada por semana: um registro por (membro, segunda-feira). */
export class SetCapacityLimitUseCase implements UseCase<SetCapacityLimitInput, LimiteCapacidade> {
  constructor(
    private readonly members: MembersRepositoryPort,
    private readonly limites: LimiteCapacidadeRepositoryPort,
  ) {}

  async execute(input: SetCapacityLimitInput): Promise<LimiteCapacidade> {
    const member = await this.members.findById(input.empresaId, input.memberId);
    if (!member) throw new MembroNaoEncontradoError();

    validarHorasCapacidade(input.horas);
    const semanaInicio = normalizarParaSegunda(input.semanaInicio);

    return this.limites.upsert({
      empresaId: input.empresaId,
      memberId: input.memberId,
      semanaInicio,
      horas: input.horas,
      definidoPor: input.requesterMemberId,
    });
  }
}
