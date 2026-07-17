import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../../../../shared/infrastructure/prisma/prisma.service";
import { SessaoInvalidaError } from "../../../domain/errors/auth.errors";
import type { RolePermissionsPort } from "../../../domain/ports";
import {
  CargoModulos,
  flattenPermissions,
  ownScopeModules,
} from "../../../domain/services/permissions";

@Injectable()
export class RolePermissionsPrismaResolver implements RolePermissionsPort {
  constructor(private readonly prisma: PrismaService) {}

  async resolve(empresaId: string, cargoId: string) {
    const cargo = await this.prisma.cargo.findFirst({ where: { id: cargoId, empresaId } });
    if (!cargo) throw new SessaoInvalidaError();
    const modulos = cargo.modulos as unknown as CargoModulos;
    return {
      role: cargo.chave ?? cargo.id,
      permissions: flattenPermissions(modulos),
      scopeProprio: ownScopeModules(modulos),
    };
  }
}
