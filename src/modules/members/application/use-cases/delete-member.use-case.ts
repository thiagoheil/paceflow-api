import { UseCase } from "../../../../shared/domain/use-case";
import { NotFoundError } from "../../../../shared/domain/domain-error";
import {
  MembroNaoEncontradoError,
  OwnerNaoExcluivelError,
} from "../../domain/errors/members.errors";
import type { EmpresaInfoPort, MembersRepositoryPort } from "../../domain/ports";

export interface DeleteMemberInput {
  empresaId: string;
  memberId: string;
}

export class DeleteMemberUseCase implements UseCase<DeleteMemberInput, { ok: true }> {
  constructor(
    private readonly members: MembersRepositoryPort,
    private readonly empresaInfo: EmpresaInfoPort,
  ) {}

  async execute(input: DeleteMemberInput): Promise<{ ok: true }> {
    const member = await this.members.findById(input.empresaId, input.memberId);
    if (!member) throw new MembroNaoEncontradoError();

    const empresa = await this.empresaInfo.getInfo(input.empresaId);
    if (!empresa) throw new NotFoundError("Empresa não encontrada.", "EMPRESA_NAO_ENCONTRADA");
    // O owner é a raiz do tenant: sem ele a empresa fica órfã
    if (empresa.ownerId === member.id) throw new OwnerNaoExcluivelError();

    await this.members.delete(input.empresaId, input.memberId);
    return { ok: true };
  }
}
