import { IsArray, IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";

/** DTOs HTTP do módulo catalogs — só validação de forma. */

export class CreateLabelDto {
  @IsString()
  @IsNotEmpty()
  nome!: string;

  @IsOptional()
  @IsString()
  cor?: string;

  /** Exatamente um dos dois: boardId OU clienteId (regra no domínio). */
  @IsOptional()
  @IsString()
  boardId?: string;

  @IsOptional()
  @IsString()
  clienteId?: string;
}

export class UpdateLabelDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  nome?: string;

  @IsOptional()
  @IsString()
  cor?: string;
}

export class CreateTemplateDto {
  @IsString()
  @IsNotEmpty()
  nome!: string;

  @IsOptional()
  @IsString()
  clienteId?: string;

  @IsOptional()
  @IsString()
  icone?: string;

  @IsOptional()
  @IsString()
  tituloBase?: string;

  @IsOptional()
  @IsString()
  descricaoBase?: string;

  @IsOptional()
  @IsString()
  raiaId?: string;

  @IsOptional()
  @IsString()
  projetoId?: string;

  @IsOptional()
  @IsNumber()
  horasEstimadas?: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  labelIds?: string[];
}

export class UpdateTemplateDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  nome?: string;

  /** null torna o template global */
  @IsOptional()
  clienteId?: string | null;

  @IsOptional()
  icone?: string | null;

  @IsOptional()
  tituloBase?: string | null;

  @IsOptional()
  descricaoBase?: string | null;

  @IsOptional()
  raiaId?: string | null;

  @IsOptional()
  projetoId?: string | null;

  @IsOptional()
  horasEstimadas?: number | null;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  labelIds?: string[];
}
