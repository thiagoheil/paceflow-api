import { randomUUID } from "node:crypto";
import { UseCase } from "../../../../shared/domain/use-case";
import { NotFoundError } from "../../../../shared/domain/domain-error";
import type { MailerPort } from "../../../auth/domain/ports";
import { CONVITE_VALIDADE_DIAS } from "../../domain/entities/convite.entity";
import {
  ConviteJaAceitoError,
  ConviteNaoEncontradoError,
  MembroNaoEncontradoError,
} from "../../domain/errors/members.errors";
import type {
  ConviteRepositoryPort,
  EmpresaInfoPort,
  MembersRepositoryPort,
} from "../../domain/ports";

export interface ResendInviteInput {
  empresaId: string;
  memberId: string;
  appUrl: string;
}

/** Reenvia o convite com token e validade renovados. */
export class ResendInviteUseCase implements UseCase<ResendInviteInput, { ok: true }> {
  constructor(
    private readonly members: MembersRepositoryPort,
    private readonly convites: ConviteRepositoryPort,
    private readonly empresaInfo: EmpresaInfoPort,
    private readonly mailer: MailerPort,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async execute(input: ResendInviteInput): Promise<{ ok: true }> {
    const member = await this.members.findById(input.empresaId, input.memberId);
    if (!member) throw new MembroNaoEncontradoError();
    if (member.status !== "convidado") throw new ConviteJaAceitoError();

    const convite = await this.convites.findByMemberId(input.empresaId, input.memberId);
    if (!convite) throw new ConviteNaoEncontradoError();
    if (convite.foiAceito) throw new ConviteJaAceitoError();

    const empresa = await this.empresaInfo.getInfo(input.empresaId);
    if (!empresa) throw new NotFoundError("Empresa não encontrada.", "EMPRESA_NAO_ENCONTRADA");

    convite.regenerar(randomUUID(), this.now());
    await this.convites.update(convite);

    await this.mailer.send(convite.email, {
      kind: "invite",
      params: {
        nome: member.nome,
        empresaNome: empresa.nome,
        conviteUrl: `${input.appUrl}/convite/${convite.token}`,
        expiraEmDias: CONVITE_VALIDADE_DIAS,
      },
    });
    return { ok: true };
  }
}
