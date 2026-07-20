import { UseCase } from "../../../../shared/domain/use-case";
import { MembroNaoEncontradoError } from "../../domain/errors/members.errors";
import type { MembersRepositoryPort, RequesterPermissionsPort } from "../../domain/ports";
import { MemberOutput, toMemberOutputComNomes } from "../dtos/member.output";

export interface GetMemberInput {
  empresaId: string;
  requesterMemberId: string;
  memberId: string;
}

export class GetMemberUseCase implements UseCase<GetMemberInput, MemberOutput> {
  constructor(
    private readonly members: MembersRepositoryPort,
    private readonly permissions: RequesterPermissionsPort,
  ) {}

  async execute(input: GetMemberInput): Promise<MemberOutput> {
    const row = await this.members.findByIdComNomes(input.empresaId, input.memberId);
    if (!row) throw new MembroNaoEncontradoError();

    const podeVerCusto = await this.permissions.has(
      input.empresaId,
      input.requesterMemberId,
      "equipe.verCusto",
    );
    return toMemberOutputComNomes(row, podeVerCusto);
  }
}
