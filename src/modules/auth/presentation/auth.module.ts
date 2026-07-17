import { Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtModule, type JwtSignOptions } from "@nestjs/jwt";
import {
  EMPRESA_REPOSITORY,
  MAILER,
  MEMBER_REPOSITORY,
  PASSWORD_HASHER,
  ROLE_PERMISSIONS,
  TOKEN_SERVICE,
  type EmpresaRepositoryPort,
  type MailerPort,
  type MemberRepositoryPort,
  type PasswordHasherPort,
  type RolePermissionsPort,
  type TokenPort,
  USER_REPOSITORY,
  type UserRepositoryPort,
} from "../domain/ports";
import { LoginUseCase } from "../application/use-cases/login.use-case";
import { SignUpCompanyUseCase } from "../application/use-cases/sign-up-company.use-case";
import { GetSessionUseCase } from "../application/use-cases/get-session.use-case";
import { UserPrismaRepository } from "../infrastructure/persistence/prisma/user.prisma.repository";
import { MemberPrismaRepository } from "../infrastructure/persistence/prisma/member.prisma.repository";
import { EmpresaPrismaRepository } from "../infrastructure/persistence/prisma/empresa.prisma.repository";
import { RolePermissionsPrismaResolver } from "../infrastructure/persistence/prisma/role-permissions.prisma.resolver";
import { BcryptPasswordHasher } from "../infrastructure/adapters/bcrypt-password-hasher";
import { JwtTokenAdapter } from "../infrastructure/adapters/jwt-token.adapter";
import { ConsoleMailerAdapter } from "../infrastructure/adapters/mailer/console-mailer.adapter";
import { AuthController } from "./http/controllers/auth.controller";
import { JwtAuthGuard } from "./http/guards/jwt-auth.guard";

/**
 * Composição do módulo: liga cada PORT (Symbol) ao seu ADAPTER concreto e
 * instancia os use cases com as dependências invertidas.
 */
@Module({
  imports: [
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>("JWT_SECRET") ?? "dev-secret",
        signOptions: {
          expiresIn: (config.get<string>("JWT_EXPIRES_IN") ??
            "7d") as JwtSignOptions["expiresIn"],
        },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    // Ports → Adapters
    { provide: USER_REPOSITORY, useClass: UserPrismaRepository },
    { provide: MEMBER_REPOSITORY, useClass: MemberPrismaRepository },
    { provide: EMPRESA_REPOSITORY, useClass: EmpresaPrismaRepository },
    { provide: ROLE_PERMISSIONS, useClass: RolePermissionsPrismaResolver },
    { provide: PASSWORD_HASHER, useClass: BcryptPasswordHasher },
    { provide: TOKEN_SERVICE, useClass: JwtTokenAdapter },
    { provide: MAILER, useClass: ConsoleMailerAdapter },
    JwtAuthGuard,
    // Use cases (fábricas com ports injetados)
    {
      provide: LoginUseCase,
      inject: [
        USER_REPOSITORY,
        MEMBER_REPOSITORY,
        EMPRESA_REPOSITORY,
        PASSWORD_HASHER,
        TOKEN_SERVICE,
        ROLE_PERMISSIONS,
      ],
      useFactory: (
        users: UserRepositoryPort,
        members: MemberRepositoryPort,
        empresas: EmpresaRepositoryPort,
        hasher: PasswordHasherPort,
        tokens: TokenPort,
        roles: RolePermissionsPort,
      ) => new LoginUseCase(users, members, empresas, hasher, tokens, roles),
    },
    {
      provide: SignUpCompanyUseCase,
      inject: [
        USER_REPOSITORY,
        EMPRESA_REPOSITORY,
        PASSWORD_HASHER,
        TOKEN_SERVICE,
        ROLE_PERMISSIONS,
        MAILER,
      ],
      useFactory: (
        users: UserRepositoryPort,
        empresas: EmpresaRepositoryPort,
        hasher: PasswordHasherPort,
        tokens: TokenPort,
        roles: RolePermissionsPort,
        mailer: MailerPort,
      ) => new SignUpCompanyUseCase(users, empresas, hasher, tokens, roles, mailer),
    },
    {
      provide: GetSessionUseCase,
      inject: [MEMBER_REPOSITORY, EMPRESA_REPOSITORY, ROLE_PERMISSIONS],
      useFactory: (
        members: MemberRepositoryPort,
        empresas: EmpresaRepositoryPort,
        roles: RolePermissionsPort,
      ) => new GetSessionUseCase(members, empresas, roles),
    },
  ],
  exports: [TOKEN_SERVICE, JwtAuthGuard],
})
export class AuthModule {}
