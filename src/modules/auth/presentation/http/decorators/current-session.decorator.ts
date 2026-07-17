import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import type { SessionTokenPayload } from "../../../domain/ports";
import type { RequestWithSession } from "../guards/jwt-auth.guard";

/** Injeta a sessão anexada pelo JwtAuthGuard no handler. */
export const CurrentSession = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): SessionTokenPayload =>
    ctx.switchToHttp().getRequest<RequestWithSession>().session,
);
