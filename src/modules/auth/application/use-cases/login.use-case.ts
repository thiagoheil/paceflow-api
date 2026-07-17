import { UseCase } from "../../../../shared/domain/use-case";
import { Email } from "../../domain/value-objects/email.vo";
import {
  CredenciaisInvalidasError,
  MembroInativoError,
} from "../../domain/errors/auth.errors";
import { NotFoundError } from "../../../../shared/domain/domain-error";
import type {
  EmpresaRepositoryPort,
  MemberRepositoryPort,
  PasswordHasherPort,
  RolePermissionsPort,
  TokenPort,
  UserRepositoryPort,
} from "../../domain/ports";
import { AuthResultOutput } from "../dtos/session-user.output";
import { buildSessionUser } from "./build-session-user";

export interface LoginInput {
  email: string;
  senha: string;
  /** Quando a identidade pertence a várias empresas, escolhe qual ativar */
  empresaId?: string;
}

export class LoginUseCase implements UseCase<LoginInput, AuthResultOutput> {
  constructor(
    private readonly users: UserRepositoryPort,
    private readonly members: MemberRepositoryPort,
    private readonly empresas: EmpresaRepositoryPort,
    private readonly hasher: PasswordHasherPort,
    private readonly tokens: TokenPort,
    private readonly rolePermissions: RolePermissionsPort,
  ) {}

  async execute(input: LoginInput): Promise<AuthResultOutput> {
    const email = Email.create(input.email);
    const user = await this.users.findByEmail(email.value);
    if (!user) throw new CredenciaisInvalidasError();

    const ok = await this.hasher.compare(input.senha, user.senhaHash);
    if (!ok) throw new CredenciaisInvalidasError();

    const vinculos = (await this.members.findByUserId(user.id)).filter((m) => m.podeAutenticar);
    if (vinculos.length === 0) throw new MembroInativoError();

    const member = input.empresaId
      ? vinculos.find((m) => m.empresaId === input.empresaId)
      : vinculos[0];
    if (!member) throw new NotFoundError("Você não pertence a esta empresa.", "SEM_VINCULO");

    const empresa = await this.empresas.findById(member.empresaId);
    if (!empresa) throw new NotFoundError("Empresa não encontrada.", "EMPRESA_NAO_ENCONTRADA");

    const empresasResumo = await Promise.all(
      vinculos.map(async (v) => {
        const e = await this.empresas.findById(v.empresaId);
        return { id: v.empresaId, nome: e?.nome ?? "—" };
      }),
    );

    const token = await this.tokens.sign({
      userId: user.id,
      empresaId: member.empresaId,
      memberId: member.id,
    });
    const sessionUser = await buildSessionUser({
      member,
      empresa,
      empresas: empresasResumo,
      rolePermissions: this.rolePermissions,
    });
    return { user: sessionUser, token };
  }
}
