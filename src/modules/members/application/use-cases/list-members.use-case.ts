import { UseCase } from "../../../../shared/domain/use-case";
import type { MembersRepositoryPort, RequesterPermissionsPort } from "../../domain/ports";
import { MemberOutput, toMemberOutputComNomes } from "../dtos/member.output";

export interface ListMembersInput {
  empresaId: string;
  /** Membro da sessão — decide a visibilidade de custos. */
  requesterMemberId: string;
}

export class ListMembersUseCase implements UseCase<ListMembersInput, MemberOutput[]> {
  constructor(
    private readonly members: MembersRepositoryPort,
    private readonly permissions: RequesterPermissionsPort,
  ) {}

  async execute(input: ListMembersInput): Promise<MemberOutput[]> {
    const podeVerCusto = await this.permissions.has(
      input.empresaId,
      input.requesterMemberId,
      "equipe.verCusto",
    );
    const rows = await this.members.list(input.empresaId);
    return rows.map((row) => toMemberOutputComNomes(row, podeVerCusto));
  }
}
