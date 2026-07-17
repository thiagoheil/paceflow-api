import { SetMetadata } from "@nestjs/common";

export const PERMISSION_KEY = "required_permission";

/**
 * Declara a permissão exigida pelo handler (ex.: "clientes.criar").
 * Aplicada pelo PermissionGuard — use sempre em conjunto com JwtAuthGuard:
 *
 *   @UseGuards(JwtAuthGuard, PermissionGuard)
 *   @RequirePermission("clientes.criar")
 */
export const RequirePermission = (permission: string) => SetMetadata(PERMISSION_KEY, permission);
