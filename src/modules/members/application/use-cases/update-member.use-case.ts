import { UseCase } from "../../../../shared/domain/use-case";
import { NotFoundError } from "../../../../shared/domain/domain-error";
import { Contrato, Preferencias } from "../../domain/entities/member.entity";
import { validarHorasCapacidade } from "../../domain/services/capacidade";
import {
  LimitePlanoError,
  MembroNaoEncontradoError,
} from "../../domain/errors/members.errors";
import type {
  EmpresaInfoPort,
  MembersRepositoryPort,
  RequesterPermissionsPort,
} from "../../domain/ports";
import { MemberOutput, toMemberOutputComNomes } from "../dtos/member.output";

export interface UpdateMemberInput {
  empresaId: string;
  requesterMemberId: string;
  memberId: string;
  nome?: string;
  cargoId?: string;
  /** null desvincula do time; undefined mantém. */
  timeId?: string | null;
  ativo?: boolean;
  custoHora?: number;
  contrato?: Contrato;
  capacidadeSemanal?: number;
  preferencias?: Preferencias;
}

export class UpdateMemberUseCase implements UseCase<UpdateMemberInput, MemberOutput> {
  constructor(
    private readonly members: MembersRepositoryPort,
    private readonly empresaInfo: EmpresaInfoPort,
    private readonly permissions: RequesterPermissionsPort,
  ) {}

  async execute(input: UpdateMemberInput): Promise<MemberOutput> {
    const member = await this.members.findById(input.empresaId, input.memberId);
    if (!member) throw new MembroNaoEncontradoError();

    // Reativar ocupa uma vaga: aplica a mesma checagem de seats do convite
    if (input.ativo === true && !member.ativo) {
      const empresa = await this.empresaInfo.getInfo(input.empresaId);
      if (!empresa) throw new NotFoundError("Empresa não encontrada.", "EMPRESA_NAO_ENCONTRADA");
      if (empresa.maxUsuarios !== null) {
        const ativos = await this.members.countAtivos(input.empresaId);
        if (ativos + 1 > empresa.maxUsuarios) throw new LimitePlanoError(empresa.maxUsuarios);
      }
    }

    if (input.capacidadeSemanal !== undefined) {
      validarHorasCapacidade(input.capacidadeSemanal);
      member.capacidadeSemanal = input.capacidadeSemanal;
    }
    if (input.nome !== undefined && input.nome.trim()) member.nome = input.nome.trim();
    if (input.cargoId !== undefined) member.cargoId = input.cargoId;
    if (input.timeId !== undefined) member.timeId = input.timeId ?? undefined;
    if (input.ativo !== undefined) {
      member.ativo = input.ativo;
      // Desativar/reativar reflete no status (convidado permanece convidado)
      if (member.status !== "convidado") member.status = input.ativo ? "ativo" : "inativo";
    }
    if (input.custoHora !== undefined) member.custoHora = input.custoHora;
    if (input.contrato !== undefined) member.contrato = input.contrato;
    if (input.preferencias !== undefined) {
      member.preferencias = { ...member.preferencias, ...input.preferencias };
    }

    await this.members.update(member);

    const row = await this.members.findByIdComNomes(input.empresaId, member.id);
    const podeVerCusto = await this.permissions.has(
      input.empresaId,
      input.requesterMemberId,
      "equipe.verCusto",
    );
    if (!row) throw new MembroNaoEncontradoError();
    return toMemberOutputComNomes(row, podeVerCusto);
  }
}
