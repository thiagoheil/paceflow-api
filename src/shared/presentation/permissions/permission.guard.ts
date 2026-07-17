import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { ForbiddenError, UnauthorizedError } from "../../domain/domain-error";
import { CargoModulos, flattenPermissions } from "../../domain/permissions";
import { PrismaService } from "../../infrastructure/prisma/prisma.service";
import { PERMISSION_KEY } from "./require-permission.decorator";

interface SessionShape {
  userId: string;
  empresaId: string;
  memberId: string;
}

/**
 * Autorização server-side: carrega o cargo do membro da sessão e exige a
 * permissão declarada via @RequirePermission. O cargo com chave "admin" tem
 * acesso total. Deve rodar DEPOIS do JwtAuthGuard (que anexa req.session).
 */
@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const required = this.reflector.getAllAndOverride<string | undefined>(PERMISSION_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required) return true;

    const req = context.switchToHttp().getRequest<{ session?: SessionShape }>();
    const session = req.session;
    if (!session) throw new UnauthorizedError("Sessão ausente.", "SESSAO_AUSENTE");

    const member = await this.prisma.member.findFirst({
      where: { id: session.memberId, empresaId: session.empresaId },
      include: { cargo: true },
    });
    if (!member) throw new UnauthorizedError("Sessão inválida.", "SESSAO_INVALIDA");
    if (member.cargo.chave === "admin") return true;

    const permissions = flattenPermissions(member.cargo.modulos as unknown as CargoModulos);
    if (!permissions.includes(required)) {
      throw new ForbiddenError(`Permissão necessária: ${required}.`, "SEM_PERMISSAO");
    }
    return true;
  }
}
