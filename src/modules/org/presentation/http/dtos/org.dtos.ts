import {
  IsArray,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
} from "class-validator";

/** DTOs HTTP do módulo org — só validação de forma. */

const MODALIDADES = ["presencial", "remoto", "hibrido"] as const;
export type ModalidadeDto = (typeof MODALIDADES)[number];

export class CreateOrgUnitDto {
  @IsString()
  @IsNotEmpty()
  nome!: string;

  @IsOptional()
  @IsString()
  parentId?: string;

  @IsOptional()
  @IsString()
  tipo?: string;

  @IsOptional()
  @IsInt()
  ordem?: number;

  @IsOptional()
  @IsString()
  timeId?: string;
}

export class UpdateOrgUnitDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  nome?: string;

  /** null move para a raiz */
  @IsOptional()
  parentId?: string | null;

  @IsOptional()
  tipo?: string | null;

  @IsOptional()
  @IsInt()
  ordem?: number;

  @IsOptional()
  timeId?: string | null;
}

export class SetResponsaveisDto {
  @IsArray()
  @IsString({ each: true })
  memberIds!: string[];
}

export class SetMemberTeamsDto {
  /** null remove a equipe principal (e, por consequência, as adicionais) */
  @IsOptional()
  principalTimeId?: string | null;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  adicionaisTimeIds?: string[];
}

export class SetModalidadeDto {
  /** null limpa a modalidade */
  @IsOptional()
  @IsIn(MODALIDADES)
  modalidade?: ModalidadeDto | null;
}
