import { randomUUID } from "node:crypto";
import { UseCase } from "../../../../shared/domain/use-case";
import { NotFoundError } from "../../../../shared/domain/domain-error";
import { Email } from "../../../auth/domain/value-objects/email.vo";
import type { MailerPort } from "../../../auth/domain/ports";
import { Contrato, Member } from "../../domain/entities/member.entity";
import { Convite, CONVITE_VALIDADE_DIAS } from "../../domain/entities/convite.entity";
import {
  EmailJaNaEmpresaError,
  LimitePlanoError,
} from "../../domain/errors/members.errors";
import type {
  ConviteRepositoryPort,
  EmpresaInfoPort,
  MembersRepositoryPort,
} from "../../domain/ports";
import { MemberOutput, toMemberOutput } from "../dtos/member.output";

export interface InviteMemberInput {
  empresaId: string;
  nome: string;
  email: string;
  cargoId: string;
  timeId?: string;
  custoHora?: number;
  contrato?: Contrato;
  appUrl: string;
}

/**
 * Convida uma pessoa: cria Member (status=convidado) + Convite (token, 7 dias)
 * em uma transação e envia o e-mail de convite.
 * Seats: convidados pendentes ocupam vaga do plano — evita convidar além do teto.
 */
export class InviteMemberUseCase implements UseCase<InviteMemberInput, MemberOutput> {
  constructor(
    private readonly members: MembersRepositoryPort,
    private readonly convites: ConviteRepositoryPort,
    private readonly empresaInfo: EmpresaInfoPort,
    private readonly mailer: MailerPort,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async execute(input: InviteMemberInput): Promise<MemberOutput> {
    const email = Email.create(input.email);

    const empresa = await this.empresaInfo.getInfo(input.empresaId);
    if (!empresa) throw new NotFoundError("Empresa não encontrada.", "EMPRESA_NAO_ENCONTRADA");

    const existente = await this.members.findByEmail(input.empresaId, email.value);
    if (existente) throw new EmailJaNaEmpresaError();

    if (empresa.maxUsuarios !== null) {
      const ativos = await this.members.countAtivos(input.empresaId);
      if (ativos + 1 > empresa.maxUsuarios) throw new LimitePlanoError(empresa.maxUsuarios);
    }

    const agora = this.now();
    const member = Member.convidar({
      id: randomUUID(),
      empresaId: input.empresaId,
      nome: input.nome,
      email: email.value,
      cargoId: input.cargoId,
      timeId: input.timeId,
      custoHora: input.custoHora,
      contrato: input.contrato,
      agora,
    });
    const convite = Convite.criar({
      id: randomUUID(),
      empresaId: input.empresaId,
      memberId: member.id,
      email: email.value,
      token: randomUUID(),
      agora,
    });

    await this.convites.createWithMember(member, convite);

    await this.mailer.send(email.value, {
      kind: "invite",
      params: {
        nome: member.nome,
        empresaNome: empresa.nome,
        conviteUrl: `${input.appUrl}/convite/${convite.token}`,
        expiraEmDias: CONVITE_VALIDADE_DIAS,
      },
    });

    // Quem convida define o custo — pode ver o que acabou de informar
    return toMemberOutput(member, { podeVerCusto: true });
  }
}
