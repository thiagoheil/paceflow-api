import { IsEmail, IsNotEmpty, IsOptional, IsString, MinLength } from "class-validator";

/** DTOs HTTP (class-validator) — só validação de forma; regra fica no domínio. */

export class LoginDto {
  @IsEmail()
  email!: string;

  @IsString()
  @IsNotEmpty()
  senha!: string;

  @IsOptional()
  @IsString()
  empresaId?: string;
}

export class SignUpDto {
  @IsString()
  @IsNotEmpty()
  empresaNome!: string;

  @IsOptional()
  @IsString()
  cnpj?: string;

  @IsString()
  @IsNotEmpty()
  ownerNome!: string;

  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(8)
  senha!: string;
}
