import { randomUUID } from "node:crypto";
import { UseCase } from "../../../../shared/domain/use-case";
import { Email } from "../../domain/value-objects/email.vo";
import { Empresa } from "../../domain/entities/empresa.entity";
import { Member } from "../../domain/entities/member.entity";
import { EmailEmUsoError, SenhaFracaError } from "../../domain/errors/auth.errors";
import { DEFAULT_CARGO_MODULOS } from "../../domain/services/permissions";
import type {
  EmpresaRepositoryPort,
  MailerPort,
  PasswordHasherPort,
  RolePermissionsPort,
  TokenPort,
  UserRepositoryPort,
} from "../../domain/ports";
import { AuthResultOutput } from "../dtos/session-user.output";
import { buildSessionUser } from "./build-session-user";

export interface SignUpCompanyInput {
  empresaNome: string;
  cnpj?: string;
  ownerNome: string;
  email: string;
  senha: string;
  appUrl: string;
}

/**
 * Cadastra empresa + owner. Se o e-mail já tem conta, a senha informada deve
 * conferir — assim a mesma identidade pode abrir uma segunda empresa.
 */
export class SignUpCompanyUseCase implements UseCase<SignUpCompanyInput, AuthResultOutput> {
  constructor(
    private readonly users: UserRepositoryPort,
    private readonly empresas: EmpresaRepositoryPort,
    private readonly hasher: PasswordHasherPort,
    private readonly tokens: TokenPort,
    private readonly rolePermissions: RolePermissionsPort,
    private readonly mailer: MailerPort,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async execute(input: SignUpCompanyInput): Promise<AuthResultOutput> {
    const email = Email.create(input.email);
    if (input.senha.length < 8) throw new SenhaFracaError();

    // Identidade: reusa a existente (senha deve conferir) ou cria uma nova
    let user = await this.users.findByEmail(email.value);
    if (user) {
      const ok = await this.hasher.compare(input.senha, user.senhaHash);
      if (!ok) throw new EmailEmUsoError();
    } else {
      user = await this.users.create({
        id: randomUUID(),
        email: email.value,
        senhaHash: await this.hasher.hash(input.senha),
      });
    }

    const agora = this.now();
    const empresa = Empresa.criar({
      id: randomUUID(),
      nome: input.empresaNome,
      cnpj: input.cnpj,
      agora,
    });
    const cargoAdminId = randomUUID();
    const owner = Member.criarOwner({
      id: randomUUID(),
      empresaId: empresa.id,
      userId: user.id,
      nome: input.ownerNome,
      email: email.value,
      cargoId: cargoAdminId,
      agora,
    });
    empresa.definirOwner(owner.id);

    await this.empresas.createWithDefaults({
      empresa,
      owner,
      cargosPadrao: [
        { id: cargoAdminId, chave: "admin", nome: "Admin", modulos: DEFAULT_CARGO_MODULOS.admin },
        {
          id: randomUUID(),
          chave: "gestor",
          nome: "Gestor",
          modulos: DEFAULT_CARGO_MODULOS.gestor,
        },
        {
          id: randomUUID(),
          chave: "profissional",
          nome: "Profissional",
          modulos: DEFAULT_CARGO_MODULOS.profissional,
        },
      ],
    });

    await this.mailer.send(email.value, {
      kind: "welcome",
      params: { nome: owner.nome, empresaNome: empresa.nome, appUrl: input.appUrl },
    });

    const token = await this.tokens.sign({
      userId: user.id,
      empresaId: empresa.id,
      memberId: owner.id,
    });
    const sessionUser = await buildSessionUser({
      member: owner,
      empresa,
      empresas: [{ id: empresa.id, nome: empresa.nome }],
      rolePermissions: this.rolePermissions,
    });
    return { user: sessionUser, token };
  }
}
