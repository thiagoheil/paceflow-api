import { randomUUID } from "node:crypto";
import { UseCase } from "../../../../shared/domain/use-case";
import type {
  PasswordHasherPort,
  TokenPort,
  UserRepositoryPort,
} from "../../../auth/domain/ports";
import {
  ConviteExpiradoError,
  ConviteJaAceitoError,
  ConviteNaoEncontradoError,
  MembroNaoEncontradoError,
  SenhaFracaError,
  SenhaNaoConfereError,
} from "../../domain/errors/members.errors";
import type { ConviteRepositoryPort, MembersRepositoryPort } from "../../domain/ports";

export interface AcceptInviteInput {
  token: string;
  senha: string;
  nome?: string;
}

export interface AcceptInviteOutput {
  ok: true;
  /** Token de sessão já ativo na empresa do convite (front chama GET /auth/session). */
  token: string;
  empresaId: string;
}

/**
 * Aceite do convite: cria a identidade global (ou vincula a existente, com a
 * senha atual conferida) e ativa o membro. Devolvemos o token de sessão
 * assinado — o SessionUser completo vem de GET /auth/session, evitando
 * duplicar a montagem de permissões que pertence ao módulo auth.
 */
export class AcceptInviteUseCase implements UseCase<AcceptInviteInput, AcceptInviteOutput> {
  constructor(
    private readonly convites: ConviteRepositoryPort,
    private readonly members: MembersRepositoryPort,
    private readonly users: UserRepositoryPort,
    private readonly hasher: PasswordHasherPort,
    private readonly tokens: TokenPort,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async execute(input: AcceptInviteInput): Promise<AcceptInviteOutput> {
    const convite = await this.convites.findByToken(input.token);
    if (!convite) throw new ConviteNaoEncontradoError();
    if (convite.foiAceito) throw new ConviteJaAceitoError();

    const agora = this.now();
    if (convite.estaExpirado(agora)) throw new ConviteExpiradoError();

    if (input.senha.length < 8) throw new SenhaFracaError();

    const member = await this.members.findById(convite.empresaId, convite.memberId);
    if (!member) throw new MembroNaoEncontradoError();

    // Identidade global: reusa a existente (senha deve conferir) ou cria nova
    let user = await this.users.findByEmail(convite.email);
    if (user) {
      const ok = await this.hasher.compare(input.senha, user.senhaHash);
      if (!ok) throw new SenhaNaoConfereError();
    } else {
      user = await this.users.create({
        id: randomUUID(),
        email: convite.email,
        senhaHash: await this.hasher.hash(input.senha),
      });
    }

    member.aceitarConvite(user.id, input.nome);
    convite.aceitar(agora);
    await this.convites.aceitar(member, convite);

    const token = await this.tokens.sign({
      userId: user.id,
      empresaId: member.empresaId,
      memberId: member.id,
    });
    return { ok: true, token, empresaId: member.empresaId };
  }
}
