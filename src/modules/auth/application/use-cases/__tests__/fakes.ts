/**
 * Fakes em memória para testes de use case — sem mock de framework,
 * sem Nest, sem Prisma: só as interfaces (ports) do domínio.
 */
import { Empresa } from "../../../domain/entities/empresa.entity";
import { Member } from "../../../domain/entities/member.entity";
import { User } from "../../../domain/entities/user.entity";
import {
  DEFAULT_CARGO_MODULOS,
  flattenPermissions,
  ownScopeModules,
} from "../../../domain/services/permissions";
import type {
  CargoPadrao,
  EmpresaRepositoryPort,
  MailerPort,
  MailTemplate,
  MemberRepositoryPort,
  PasswordHasherPort,
  RolePermissionsPort,
  SessionTokenPayload,
  TokenPort,
  UserRepositoryPort,
} from "../../../domain/ports";

export class FakeUserRepository implements UserRepositoryPort {
  users: User[] = [];

  async findByEmail(email: string) {
    return this.users.find((u) => u.email === email) ?? null;
  }
  async findById(id: string) {
    return this.users.find((u) => u.id === id) ?? null;
  }
  async create(params: { id: string; email: string; senhaHash: string }) {
    const user = new User(params.id, params.email, params.senhaHash, new Date());
    this.users.push(user);
    return user;
  }
}

export class FakeMemberRepository implements MemberRepositoryPort {
  members: Member[] = [];

  async findById(empresaId: string, id: string) {
    return this.members.find((m) => m.id === id && m.empresaId === empresaId) ?? null;
  }
  async findByUserId(userId: string) {
    return this.members.filter((m) => m.userId === userId);
  }
}

export class FakeEmpresaRepository implements EmpresaRepositoryPort {
  empresas: Empresa[] = [];
  cargos: (CargoPadrao & { empresaId: string })[] = [];

  constructor(private readonly memberRepo: FakeMemberRepository) {}

  async findById(id: string) {
    return this.empresas.find((e) => e.id === id) ?? null;
  }
  async createWithDefaults(params: {
    empresa: Empresa;
    owner: Member;
    cargosPadrao: CargoPadrao[];
  }) {
    this.empresas.push(params.empresa);
    this.cargos.push(...params.cargosPadrao.map((c) => ({ ...c, empresaId: params.empresa.id })));
    this.memberRepo.members.push(params.owner);
  }
}

/** Hash reversível de mentira — suficiente para testar a orquestração. */
export class FakePasswordHasher implements PasswordHasherPort {
  async hash(plain: string) {
    return `hashed:${plain}`;
  }
  async compare(plain: string, hash: string) {
    return hash === `hashed:${plain}`;
  }
}

export class FakeTokenService implements TokenPort {
  async sign(payload: SessionTokenPayload) {
    return `token:${payload.userId}:${payload.empresaId}:${payload.memberId}`;
  }
  async verify(token: string): Promise<SessionTokenPayload> {
    const [, userId, empresaId, memberId] = token.split(":");
    return { userId, empresaId, memberId };
  }
}

export class FakeRolePermissions implements RolePermissionsPort {
  constructor(private readonly empresaRepo: FakeEmpresaRepository) {}

  async resolve(empresaId: string, cargoId: string) {
    const cargo = this.empresaRepo.cargos.find(
      (c) => c.id === cargoId && c.empresaId === empresaId,
    );
    const modulos = cargo?.modulos ?? DEFAULT_CARGO_MODULOS.profissional;
    return {
      role: cargo?.chave ?? cargoId,
      permissions: flattenPermissions(modulos),
      scopeProprio: ownScopeModules(modulos),
    };
  }
}

export class FakeMailer implements MailerPort {
  sent: { to: string; template: MailTemplate }[] = [];

  async send(to: string, template: MailTemplate) {
    this.sent.push({ to, template });
  }
}

export function makeFakes() {
  const users = new FakeUserRepository();
  const members = new FakeMemberRepository();
  const empresas = new FakeEmpresaRepository(members);
  const hasher = new FakePasswordHasher();
  const tokens = new FakeTokenService();
  const roles = new FakeRolePermissions(empresas);
  const mailer = new FakeMailer();
  return { users, members, empresas, hasher, tokens, roles, mailer };
}
