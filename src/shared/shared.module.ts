import { Global, Module } from "@nestjs/common";
import { PermissionGuard } from "./presentation/permissions/permission.guard";
import { ScopeService } from "./infrastructure/scope/scope.service";

/** Transversais disponíveis a todos os módulos (PrismaModule já é global). */
@Global()
@Module({
  providers: [PermissionGuard, ScopeService],
  exports: [PermissionGuard, ScopeService],
})
export class SharedModule {}
