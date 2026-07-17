import { Body, Controller, Get, HttpCode, Post, UseGuards } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { LoginUseCase } from "../../../application/use-cases/login.use-case";
import { SignUpCompanyUseCase } from "../../../application/use-cases/sign-up-company.use-case";
import { GetSessionUseCase } from "../../../application/use-cases/get-session.use-case";
import type { SessionTokenPayload } from "../../../domain/ports";
import { LoginDto, SignUpDto } from "../dtos/auth.dtos";
import { JwtAuthGuard } from "../guards/jwt-auth.guard";
import { CurrentSession } from "../decorators/current-session.decorator";

/** Controller fino: valida entrada (DTO), delega ao use case, retorna output. */
@Controller("auth")
export class AuthController {
  constructor(
    private readonly loginUseCase: LoginUseCase,
    private readonly signUpUseCase: SignUpCompanyUseCase,
    private readonly getSessionUseCase: GetSessionUseCase,
    private readonly config: ConfigService,
  ) {}

  @Post("signup")
  signup(@Body() dto: SignUpDto) {
    return this.signUpUseCase.execute({
      empresaNome: dto.empresaNome,
      cnpj: dto.cnpj,
      ownerNome: dto.ownerNome,
      email: dto.email,
      senha: dto.senha,
      appUrl: this.config.get<string>("APP_URL") ?? "http://localhost:5173",
    });
  }

  @Post("login")
  @HttpCode(200)
  login(@Body() dto: LoginDto) {
    return this.loginUseCase.execute({
      email: dto.email,
      senha: dto.senha,
      empresaId: dto.empresaId,
    });
  }

  @Get("session")
  @UseGuards(JwtAuthGuard)
  session(@CurrentSession() session: SessionTokenPayload) {
    return this.getSessionUseCase.execute(session);
  }

  @Post("logout")
  @HttpCode(200)
  logout() {
    // Stateless JWT: o cliente descarta o token. (Blocklist entra se necessário.)
    return { ok: true as const };
  }
}
