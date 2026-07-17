import { Injectable } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { SessaoInvalidaError } from "../../domain/errors/auth.errors";
import type { SessionTokenPayload, TokenPort } from "../../domain/ports";

interface JwtClaims {
  sub: string; // userId
  emp: string; // empresaId
  mem: string; // memberId
}

@Injectable()
export class JwtTokenAdapter implements TokenPort {
  constructor(private readonly jwt: JwtService) {}

  async sign(payload: SessionTokenPayload): Promise<string> {
    const claims: JwtClaims = {
      sub: payload.userId,
      emp: payload.empresaId,
      mem: payload.memberId,
    };
    return this.jwt.signAsync(claims);
  }

  async verify(token: string): Promise<SessionTokenPayload> {
    try {
      const claims = await this.jwt.verifyAsync<JwtClaims>(token);
      return { userId: claims.sub, empresaId: claims.emp, memberId: claims.mem };
    } catch {
      throw new SessaoInvalidaError();
    }
  }
}
