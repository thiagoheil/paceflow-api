import { CanActivate, ExecutionContext, Inject, Injectable } from "@nestjs/common";
import type { Request } from "express";
import { SessaoInvalidaError } from "../../../domain/errors/auth.errors";
import { TOKEN_SERVICE, type SessionTokenPayload, type TokenPort } from "../../../domain/ports";

export interface RequestWithSession extends Request {
  session: SessionTokenPayload;
}

/** Valida o Bearer token e anexa a sessão { userId, empresaId, memberId }. */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(@Inject(TOKEN_SERVICE) private readonly tokens: TokenPort) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<RequestWithSession>();
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) throw new SessaoInvalidaError();
    req.session = await this.tokens.verify(header.slice("Bearer ".length));
    return true;
  }
}
