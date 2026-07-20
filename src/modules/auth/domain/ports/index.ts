// ============================================================================
// Ports (contratos) do módulo auth — implementados na infraestrutura.
// Tokens de DI em Symbol para inverter a dependência nos módulos Nest.
// ============================================================================
import { Empresa } from "../entities/empresa.entity";
import { Member } from "../entities/member.entity";
import { User } from "../entities/user.entity";
import { CargoModulos } from "../services/permissions";

// ----------------------------- Repositórios --------------------------------

export interface UserRepositoryPort {
  findByEmail(email: string): Promise<User | null>;
  findById(id: string): Promise<User | null>;
  create(params: { id: string; email: string; senhaHash: string }): Promise<User>;
}
export const USER_REPOSITORY = Symbol("USER_REPOSITORY");

export interface MemberRepositoryPort {
  findById(empresaId: string, id: string): Promise<Member | null>;
  /** Vínculos de uma identidade em todas as empresas (para login/switch). */
  findByUserId(userId: string): Promise<Member[]>;
}
export const MEMBER_REPOSITORY = Symbol("MEMBER_REPOSITORY");

export interface CargoPadrao {
  id: string;
  chave: "admin" | "gestor" | "profissional";
  nome: string;
  modulos: CargoModulos;
}

export interface EmpresaRepositoryPort {
  findById(id: string): Promise<Empresa | null>;
  /**
   * Persiste o agregado de signup em UMA transação:
   * empresa + cargos padrão + member owner (+ ownerId da empresa).
   */
  createWithDefaults(params: {
    empresa: Empresa;
    owner: Member;
    cargosPadrao: CargoPadrao[];
  }): Promise<void>;
}
export const EMPRESA_REPOSITORY = Symbol("EMPRESA_REPOSITORY");

// ------------------------------- Serviços ----------------------------------

export interface PasswordHasherPort {
  hash(plain: string): Promise<string>;
  compare(plain: string, hash: string): Promise<boolean>;
}
export const PASSWORD_HASHER = Symbol("PASSWORD_HASHER");

export interface SessionTokenPayload {
  userId: string;
  empresaId: string;
  memberId: string;
}

export interface TokenPort {
  sign(payload: SessionTokenPayload): Promise<string>;
  verify(token: string): Promise<SessionTokenPayload>;
}
export const TOKEN_SERVICE = Symbol("TOKEN_SERVICE");

/** Resolve as permissões efetivas do cargo de um membro (JSON → flatten). */
export interface RolePermissionsPort {
  resolve(
    empresaId: string,
    cargoId: string,
  ): Promise<{ role: string; permissions: string[]; scopeProprio: string[] }>;
}
export const ROLE_PERMISSIONS = Symbol("ROLE_PERMISSIONS");

// ------------------------------- E-mail -------------------------------------

export type MailTemplate =
  | { kind: "welcome"; params: { nome: string; empresaNome: string; appUrl: string } }
  | {
      kind: "invite";
      params: { nome: string; empresaNome: string; conviteUrl: string; expiraEmDias: number };
    };

export interface MailerPort {
  send(to: string, template: MailTemplate): Promise<void>;
}
export const MAILER = Symbol("MAILER");
