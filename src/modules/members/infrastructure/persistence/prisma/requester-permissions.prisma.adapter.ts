import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../../../../shared/infrastructure/prisma/prisma.service";
import {
  CargoModulos,
  flattenPermissions,
} from "../../../../../shared/domain/permissions";
import type { RequesterPermissionsPort } from "../../../domain/ports";

/**
 * Resolve permissões granulares do membro da sessão (mesma semântica do
 * PermissionGuard): admin tem tudo; os demais dependem do JSON do cargo.
 */
@Injectable()
export class RequesterPermissionsPrismaAdapter implements RequesterPermissionsPort {
  constructor(private readonly prisma: PrismaService) {}

  async has(empresaId: string, memberId: string, permission: string): Promise<boolean> {
    const member = await this.prisma.member.findFirst({
      where: { id: memberId, empresaId },
      include: { cargo: true },
    });
    if (!member) return false;
    if (member.cargo.chave === "admin") return true;
    const permissions = flattenPermissions(member.cargo.modulos as unknown as CargoModulos);
    return permissions.includes(permission);
  }
}
