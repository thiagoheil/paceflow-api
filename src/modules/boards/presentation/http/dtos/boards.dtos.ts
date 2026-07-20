import { IsIn, IsNotEmpty, IsOptional, IsString } from "class-validator";

/** DTOs HTTP do overview de boards — só validação de forma. */

export class ListBoardsQueryDto {
  @IsOptional()
  @IsString()
  clienteId?: string;

  /** scope=mine → só os boards em que o membro da sessão participa */
  @IsOptional()
  @IsIn(["mine", "all"])
  scope?: "mine" | "all";
}

export class CreateBoardDto {
  @IsString()
  @IsNotEmpty()
  nome!: string;

  @IsString()
  @IsNotEmpty()
  clienteId!: string;

  /** Opcional — boards sem projeto vinculado são válidos */
  @IsOptional()
  @IsString()
  projetoId?: string;
}
