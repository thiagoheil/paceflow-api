import { ValidationError } from "../../../../shared/domain/domain-error";
import { UseCase } from "../../../../shared/domain/use-case";
import {
  MembroNaoEncontradoError,
  TimeNaoEncontradoError,
} from "../../domain/errors/org.errors";
import type {
  EquipesDoMembro,
  MemberRef,
  MemberTeamsPort,
  ModalidadeTrabalho,
  OrgLookupPort,
} from "../../domain/ports";

/** Use cases de multi-equipe: principal + adicionais, responsáveis do time. */

export class GetMemberTeamsUseCase implements UseCase<
  { empresaId: string; memberId: string },
  EquipesDoMembro
> {
  constructor(
    private readonly equipes: MemberTeamsPort,
    private readonly lookup: OrgLookupPort,
  ) {}

  async execute(input: { empresaId: string; memberId: string }): Promise<EquipesDoMembro> {
    if (!(await this.lookup.membroExiste(input.empresaId, input.memberId))) {
      throw new MembroNaoEncontradoError();
    }
    return this.equipes.getEquipes(input.empresaId, input.memberId);
  }
}

export interface SetMemberTeamsInput {
  empresaId: string;
  memberId: string;
  principalTimeId: string | null;
  adicionaisTimeIds: string[];
}

export class SetMemberTeamsUseCase implements UseCase<SetMemberTeamsInput, EquipesDoMembro> {
  constructor(
    private readonly equipes: MemberTeamsPort,
    private readonly lookup: OrgLookupPort,
  ) {}

  async execute(input: SetMemberTeamsInput): Promise<EquipesDoMembro> {
    if (!(await this.lookup.membroExiste(input.empresaId, input.memberId))) {
      throw new MembroNaoEncontradoError();
    }

    // A principal nunca se repete nas adicionais
    const adicionais = [...new Set(input.adicionaisTimeIds)].filter(
      (id) => id !== input.principalTimeId,
    );
    if (adicionais.length > 0 && !input.principalTimeId) {
      throw new ValidationError(
        "Defina a equipe principal antes de adicionar equipes secundárias.",
        "EQUIPE_PRINCIPAL_OBRIGATORIA",
      );
    }
    for (const timeId of [input.principalTimeId, ...adicionais]) {
      if (timeId && !(await this.lookup.timeExiste(input.empresaId, timeId))) {
        throw new TimeNaoEncontradoError();
      }
    }

    await this.equipes.setEquipes(input.empresaId, input.memberId, input.principalTimeId, adicionais);
    return this.equipes.getEquipes(input.empresaId, input.memberId);
  }
}

export class GetTimeResponsaveisUseCase implements UseCase<
  { empresaId: string; timeId: string },
  MemberRef[]
> {
  constructor(
    private readonly equipes: MemberTeamsPort,
    private readonly lookup: OrgLookupPort,
  ) {}

  async execute(input: { empresaId: string; timeId: string }): Promise<MemberRef[]> {
    if (!(await this.lookup.timeExiste(input.empresaId, input.timeId))) {
      throw new TimeNaoEncontradoError();
    }
    return this.equipes.getTimeResponsaveis(input.empresaId, input.timeId);
  }
}

export interface SetTimeResponsaveisInput {
  empresaId: string;
  timeId: string;
  memberIds: string[];
}

export class SetTimeResponsaveisUseCase implements UseCase<SetTimeResponsaveisInput, MemberRef[]> {
  constructor(
    private readonly equipes: MemberTeamsPort,
    private readonly lookup: OrgLookupPort,
  ) {}

  async execute(input: SetTimeResponsaveisInput): Promise<MemberRef[]> {
    if (!(await this.lookup.timeExiste(input.empresaId, input.timeId))) {
      throw new TimeNaoEncontradoError();
    }
    const ids = [...new Set(input.memberIds)];
    if (ids.length > 0 && !(await this.lookup.membrosExistem(input.empresaId, ids))) {
      throw new MembroNaoEncontradoError();
    }
    await this.equipes.setTimeResponsaveis(input.empresaId, input.timeId, ids);
    return this.equipes.getTimeResponsaveis(input.empresaId, input.timeId);
  }
}

export interface SetMemberModalidadeInput {
  empresaId: string;
  memberId: string;
  modalidade: ModalidadeTrabalho | null;
}

export class SetMemberModalidadeUseCase implements UseCase<SetMemberModalidadeInput, { ok: true }> {
  constructor(
    private readonly equipes: MemberTeamsPort,
    private readonly lookup: OrgLookupPort,
  ) {}

  async execute(input: SetMemberModalidadeInput): Promise<{ ok: true }> {
    if (!(await this.lookup.membroExiste(input.empresaId, input.memberId))) {
      throw new MembroNaoEncontradoError();
    }
    await this.equipes.setModalidade(input.empresaId, input.memberId, input.modalidade);
    return { ok: true };
  }
}
