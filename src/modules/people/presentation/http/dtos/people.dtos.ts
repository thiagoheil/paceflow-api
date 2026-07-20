import { Type } from "class-transformer";
import {
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
} from "class-validator";

/** DTOs HTTP — só validação de forma; regra fica no domínio. */

const CAMPO_TIPOS = ["texto", "numero", "data", "selecao", "booleano"] as const;
export type CampoTipoDto = (typeof CAMPO_TIPOS)[number];

// ------------------------------- Pessoas ------------------------------------

export class ListPessoasQueryDto {
  @IsOptional()
  @IsString()
  busca?: string;

  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  ativo?: boolean;
}

export class CreatePessoaDto {
  @IsString()
  @IsNotEmpty()
  nome!: string;

  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsString()
  telefone?: string;

  @IsOptional()
  @IsString()
  documento?: string;

  @IsOptional()
  @IsString()
  avatarUrl?: string;

  @IsOptional()
  @IsString()
  observacoes?: string;

  /** { [chave da definição]: valor } — validado no domínio contra as definições */
  @IsOptional()
  @IsObject()
  camposPersonalizados?: Record<string, unknown>;
}

export class UpdatePessoaDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  nome?: string;

  @IsOptional()
  @IsString()
  email?: string | null;

  @IsOptional()
  @IsString()
  telefone?: string | null;

  @IsOptional()
  @IsString()
  documento?: string | null;

  @IsOptional()
  @IsString()
  avatarUrl?: string | null;

  @IsOptional()
  @IsString()
  observacoes?: string | null;

  @IsOptional()
  @IsObject()
  camposPersonalizados?: Record<string, unknown>;

  @IsOptional()
  @IsBoolean()
  ativo?: boolean;
}

// --------------------------- Campos dinâmicos --------------------------------

export class CreateCampoDto {
  @IsString()
  @IsNotEmpty()
  rotulo!: string;

  @IsIn(CAMPO_TIPOS)
  tipo!: CampoTipoDto;

  @IsOptional()
  @IsBoolean()
  obrigatorio?: boolean;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  opcoes?: string[];

  @IsOptional()
  @IsInt()
  ordem?: number;
}

export class UpdateCampoDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  rotulo?: string;

  @IsOptional()
  @IsBoolean()
  obrigatorio?: boolean;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  opcoes?: string[];

  @IsOptional()
  @IsInt()
  ordem?: number;

  @IsOptional()
  @IsBoolean()
  ativo?: boolean;
}

// ------------------------------- Recursos ------------------------------------

export class CreateRecursoDto {
  @IsString()
  @IsNotEmpty()
  pessoaId!: string;

  @IsString()
  @IsNotEmpty()
  nome!: string;

  @IsOptional()
  @IsString()
  tipo?: string;

  @IsOptional()
  @IsNumber()
  custoHora?: number;
}

export class UpdateRecursoDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  nome?: string;

  @IsOptional()
  @IsString()
  tipo?: string | null;

  @IsOptional()
  @IsNumber()
  custoHora?: number | null;

  @IsOptional()
  @IsBoolean()
  ativo?: boolean;
}
