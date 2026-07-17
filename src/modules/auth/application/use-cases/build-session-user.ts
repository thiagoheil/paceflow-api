import { Empresa } from "../../domain/entities/empresa.entity";
import { Member } from "../../domain/entities/member.entity";
import type { RolePermissionsPort } from "../../domain/ports";
import { EmpresaResumo, SessionUserOutput } from "../dtos/session-user.output";

/** Monta o SessionUser com permissões resolvidas pelo servidor. */
export async function buildSessionUser(params: {
  member: Member;
  empresa: Empresa;
  empresas: EmpresaResumo[];
  rolePermissions: RolePermissionsPort;
}): Promise<SessionUserOutput> {
  const { member, empresa, empresas, rolePermissions } = params;
  const resolved = await rolePermissions.resolve(member.empresaId, member.cargoId);
  return {
    id: member.id,
    nome: member.nome,
    email: member.email,
    role: resolved.role,
    permissions: resolved.permissions,
    scopeProprio: resolved.scopeProprio,
    empresa: { id: empresa.id, nome: empresa.nome },
    empresas,
  };
}
