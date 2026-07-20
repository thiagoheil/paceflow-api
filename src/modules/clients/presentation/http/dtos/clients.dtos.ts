import { Type } from "class-transformer";
import {
  ArrayNotEmpty,
  IsArray,
  IsDateString,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
  ValidateNested,
} from "class-validator";

/** DTOs HTTP (class-validator) — só validação de forma; regra fica no domínio. */

const TIPOS = ["fixo", "projeto", "interno"] as const;
const STATUS = ["ativo", "pausado", "encerrado"] as const;
export type ClienteTipoDto = (typeof TIPOS)[number];
export type ClienteStatusDto = (typeof STATUS)[number];

const HORA_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export class HorarioPadraoDto {
  @IsArray()
  @ArrayNotEmpty()
  @IsInt({ each: true })
  @Min(0, { each: true })
  @Max(6, { each: true })
  dias!: number[];

  @Matches(HORA_RE, { message: 'inicio deve estar no formato "HH:MM"' })
  inicio!: string;

  @Matches(HORA_RE, { message: 'fim deve estar no formato "HH:MM"' })
  fim!: string;
}

export class ListClientsQueryDto {
  @IsOptional()
  @IsIn(STATUS)
  status?: ClienteStatusDto;

  @IsOptional()
  @IsIn(TIPOS)
  tipo?: ClienteTipoDto;

  @IsOptional()
  @IsString()
  organizacaoId?: string;
}

export class CreateClientDto {
  @IsString()
  @IsNotEmpty()
  nome!: string;

  @IsOptional()
  @IsString()
  razaoSocial?: string;

  @IsOptional()
  @IsString()
  nomeFantasia?: string;

  @IsOptional()
  @IsString()
  cnpj?: string;

  @IsOptional()
  @IsString()
  cor?: string;

  @IsOptional()
  @IsIn(TIPOS)
  tipo?: ClienteTipoDto;

  @IsOptional()
  @IsNumber()
  metaMensal?: number;

  @IsOptional()
  @IsNumber()
  valorHora?: number;

  @IsOptional()
  @IsDateString()
  prazo?: string;

  @IsOptional()
  @IsString()
  observacoes?: string;

  @IsOptional()
  @IsString()
  organizacaoId?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => HorarioPadraoDto)
  horariosPadrao?: HorarioPadraoDto[];
}

// ------------------ Contatos e endereços do cliente -------------------------

export class CreateContatoDto {
  @IsString()
  @IsNotEmpty()
  nome!: string;

  @IsOptional()
  @IsString()
  cargo?: string;

  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsString()
  telefone?: string;
}

export class UpdateContatoDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  nome?: string;

  @IsOptional()
  @IsString()
  cargo?: string;

  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsString()
  telefone?: string;
}

export class CreateEnderecoDto {
  @IsString()
  @IsNotEmpty()
  logradouro!: string;

  @IsOptional()
  @IsString()
  rotulo?: string;

  @IsOptional()
  @IsString()
  numero?: string;

  @IsOptional()
  @IsString()
  complemento?: string;

  @IsOptional()
  @IsString()
  bairro?: string;

  @IsOptional()
  @IsString()
  cidade?: string;

  @IsOptional()
  @IsString()
  uf?: string;

  @IsOptional()
  @IsString()
  cep?: string;

  @IsOptional()
  principal?: boolean;
}

export class UpdateEnderecoDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  logradouro?: string;

  @IsOptional()
  @IsString()
  rotulo?: string;

  @IsOptional()
  @IsString()
  numero?: string;

  @IsOptional()
  @IsString()
  complemento?: string;

  @IsOptional()
  @IsString()
  bairro?: string;

  @IsOptional()
  @IsString()
  cidade?: string;

  @IsOptional()
  @IsString()
  uf?: string;

  @IsOptional()
  @IsString()
  cep?: string;

  @IsOptional()
  principal?: boolean;
}

export class UpdateClientDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  nome?: string;

  /** null limpa o campo */
  @IsOptional()
  razaoSocial?: string | null;

  @IsOptional()
  nomeFantasia?: string | null;

  @IsOptional()
  cnpj?: string | null;

  @IsOptional()
  @IsString()
  cor?: string;

  @IsOptional()
  @IsIn(TIPOS)
  tipo?: ClienteTipoDto;

  @IsOptional()
  @IsIn(STATUS)
  status?: ClienteStatusDto;

  @IsOptional()
  @IsNumber()
  metaMensal?: number;

  /** null limpa o campo */
  @IsOptional()
  @IsNumber()
  valorHora?: number | null;

  @IsOptional()
  @IsDateString()
  prazo?: string | null;

  @IsOptional()
  @IsString()
  observacoes?: string | null;

  @IsOptional()
  @IsString()
  organizacaoId?: string | null;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => HorarioPadraoDto)
  horariosPadrao?: HorarioPadraoDto[];
}
