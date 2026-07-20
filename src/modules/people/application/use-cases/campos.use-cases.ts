import { randomUUID } from "node:crypto";
import { ValidationError } from "../../../../shared/domain/domain-error";
import { UseCase } from "../../../../shared/domain/use-case";
import {
  CampoChaveDuplicadaError,
  CampoNaoEncontradoError,
} from "../../domain/errors/people.errors";
import { chaveDeRotulo } from "../../domain/services/campos-personalizados";
import type {
  CampoPersonalizado,
  CampoPersonalizadoRepositoryPort,
  CampoTipo,
} from "../../domain/ports";

/** Use cases das definições de campos dinâmicos (o admin monta o formulário). */

const ENTIDADE_PADRAO = "pessoa";

export class ListCamposUseCase implements UseCase<
  { empresaId: string; entidade?: string },
  CampoPersonalizado[]
> {
  constructor(private readonly campos: CampoPersonalizadoRepositoryPort) {}

  execute(input: { empresaId: string; entidade?: string }): Promise<CampoPersonalizado[]> {
    return this.campos.list(input.empresaId, input.entidade ?? ENTIDADE_PADRAO);
  }
}

export interface CreateCampoInput {
  empresaId: string;
  rotulo: string;
  tipo: CampoTipo;
  obrigatorio?: boolean;
  opcoes?: string[];
  ordem?: number;
  entidade?: string;
}

export class CreateCampoUseCase implements UseCase<CreateCampoInput, CampoPersonalizado> {
  constructor(
    private readonly campos: CampoPersonalizadoRepositoryPort,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async execute(input: CreateCampoInput): Promise<CampoPersonalizado> {
    const rotulo = input.rotulo?.trim();
    if (!rotulo) throw new ValidationError("Informe o rótulo do campo.", "ROTULO_OBRIGATORIO");
    if (input.tipo === "selecao" && !(input.opcoes && input.opcoes.length > 0)) {
      throw new ValidationError('Campo de seleção exige a lista de "opcoes".', "OPCOES_OBRIGATORIAS");
    }

    const entidade = input.entidade ?? ENTIDADE_PADRAO;
    const chave = chaveDeRotulo(rotulo);
    if (!chave) throw new ValidationError("Rótulo não gera uma chave válida.", "ROTULO_INVALIDO");

    const existente = await this.campos.findByChave(input.empresaId, entidade, chave);
    if (existente) throw new CampoChaveDuplicadaError(chave);

    const campo: CampoPersonalizado = {
      id: randomUUID(),
      empresaId: input.empresaId,
      entidade,
      chave,
      rotulo,
      tipo: input.tipo,
      obrigatorio: input.obrigatorio ?? false,
      opcoes: input.tipo === "selecao" ? (input.opcoes ?? []) : [],
      ordem: input.ordem ?? 0,
      ativo: true,
      criadoEm: this.now(),
    };
    await this.campos.create(campo);
    return campo;
  }
}

export interface UpdateCampoInput {
  empresaId: string;
  id: string;
  rotulo?: string;
  obrigatorio?: boolean;
  opcoes?: string[];
  ordem?: number;
  ativo?: boolean;
}

/** A CHAVE e o TIPO são imutáveis (valores já gravados dependem deles). */
export class UpdateCampoUseCase implements UseCase<UpdateCampoInput, CampoPersonalizado> {
  constructor(private readonly campos: CampoPersonalizadoRepositoryPort) {}

  async execute(input: UpdateCampoInput): Promise<CampoPersonalizado> {
    const campo = await this.campos.findById(input.empresaId, input.id);
    if (!campo) throw new CampoNaoEncontradoError();

    if (input.rotulo !== undefined) {
      const rotulo = input.rotulo.trim();
      if (!rotulo) throw new ValidationError("Informe o rótulo do campo.", "ROTULO_OBRIGATORIO");
      campo.rotulo = rotulo;
    }
    if (input.obrigatorio !== undefined) campo.obrigatorio = input.obrigatorio;
    if (input.opcoes !== undefined && campo.tipo === "selecao") campo.opcoes = input.opcoes;
    if (input.ordem !== undefined) campo.ordem = input.ordem;
    if (input.ativo !== undefined) campo.ativo = input.ativo;

    await this.campos.update(campo);
    return campo;
  }
}

export class DeleteCampoUseCase implements UseCase<{ empresaId: string; id: string }, { ok: true }> {
  constructor(private readonly campos: CampoPersonalizadoRepositoryPort) {}

  async execute(input: { empresaId: string; id: string }): Promise<{ ok: true }> {
    const campo = await this.campos.findById(input.empresaId, input.id);
    if (!campo) throw new CampoNaoEncontradoError();
    await this.campos.delete(input.empresaId, input.id);
    return { ok: true };
  }
}
