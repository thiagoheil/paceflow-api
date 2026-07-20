import { IsBoolean, IsNotEmpty, IsObject, IsOptional, IsString } from "class-validator";

/**
 * DTOs HTTP — só validação de forma. O shape granular de `modulos`
 * (ver/acoes/escopo por módulo) é validado no domínio (parseCargoModulos).
 */

export class CreateRoleDto {
  @IsString()
  @IsNotEmpty()
  nome!: string;

  @IsObject()
  modulos!: Record<string, unknown>;
}

export class UpdateRoleDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  nome?: string;

  @IsOptional()
  @IsObject()
  modulos?: Record<string, unknown>;

  @IsOptional()
  @IsBoolean()
  ativo?: boolean;
}
