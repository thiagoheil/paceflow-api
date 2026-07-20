import { UseCase } from "../../../../shared/domain/use-case";
import {
  CHAVE_PROFISSIONAL,
  CHAVE_PROFISSIONAL_LEGADA,
} from "../../domain/services/permissions";
import {
  CargoNaoEncontradoError,
  CargoProfissionalAusenteError,
} from "../../domain/errors/roles.errors";
import type { CargoRepositoryPort } from "../../domain/ports";

export interface DeleteRoleInput {
  empresaId: string;
  id: string;
}

export interface DeleteRoleOutput {
  ok: true;
  /** Cargo que recebeu os membros realocados. */
  realocadosParaCargoId: string;
}

/**
 * Exclui um perfil custom. Perfis de sistema / não removíveis são bloqueados;
 * os membros que usavam o perfil são realocados para o "profissional" da
 * empresa na MESMA transação (nenhum membro fica órfão de perfil).
 */
export class DeleteRoleUseCase implements UseCase<DeleteRoleInput, DeleteRoleOutput> {
  constructor(private readonly cargos: CargoRepositoryPort) {}

  async execute(input: DeleteRoleInput): Promise<DeleteRoleOutput> {
    const cargo = await this.cargos.findById(input.empresaId, input.id);
    if (!cargo) throw new CargoNaoEncontradoError();

    cargo.validarExclusao();

    // Empresas antigas ainda podem ter a chave legada "colaborador" no banco
    const profissional =
      (await this.cargos.findByChave(input.empresaId, CHAVE_PROFISSIONAL)) ??
      (await this.cargos.findByChave(input.empresaId, CHAVE_PROFISSIONAL_LEGADA));
    if (!profissional) throw new CargoProfissionalAusenteError();

    await this.cargos.deleteReassigningMembers(input.empresaId, cargo.id, profissional.id);
    return { ok: true, realocadosParaCargoId: profissional.id };
  }
}
