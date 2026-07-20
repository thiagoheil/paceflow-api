import { randomUUID } from "node:crypto";
import { ValidationError } from "../../../../shared/domain/domain-error";
import { UseCase } from "../../../../shared/domain/use-case";
import {
  BoardNaoEncontradoError,
  ClienteNaoEncontradoError,
  EscopoLabelInvalidoError,
  LabelNaoEncontradaError,
} from "../../domain/errors/catalogs.errors";
import type {
  CatalogLookupPort,
  Label,
  LabelCatalogRepositoryPort,
  LabelFiltros,
} from "../../domain/ports";

/** Use cases do Cadastro de Labels (por board / por cliente). */

export class ListLabelsUseCase implements UseCase<
  { empresaId: string } & LabelFiltros,
  Label[]
> {
  constructor(private readonly labels: LabelCatalogRepositoryPort) {}

  execute(input: { empresaId: string } & LabelFiltros): Promise<Label[]> {
    return this.labels.list(input.empresaId, {
      boardId: input.boardId,
      clienteId: input.clienteId,
    });
  }
}

export interface CreateLabelInput {
  empresaId: string;
  nome: string;
  cor: string;
  boardId?: string;
  clienteId?: string;
}

export class CreateLabelUseCase implements UseCase<CreateLabelInput, Label> {
  constructor(
    private readonly labels: LabelCatalogRepositoryPort,
    private readonly lookup: CatalogLookupPort,
  ) {}

  async execute(input: CreateLabelInput): Promise<Label> {
    const nome = input.nome?.trim();
    if (!nome) throw new ValidationError("O nome da label é obrigatório.", "NOME_OBRIGATORIO");

    // Exatamente um escopo: board OU cliente
    if (Boolean(input.boardId) === Boolean(input.clienteId)) throw new EscopoLabelInvalidoError();
    if (input.boardId && !(await this.lookup.boardExiste(input.empresaId, input.boardId))) {
      throw new BoardNaoEncontradoError();
    }
    if (input.clienteId && !(await this.lookup.clienteExiste(input.empresaId, input.clienteId))) {
      throw new ClienteNaoEncontradoError();
    }

    const label: Label = {
      id: randomUUID(),
      boardId: input.boardId,
      clienteId: input.clienteId,
      nome,
      cor: input.cor?.trim() || "#6366f1",
    };
    await this.labels.create(input.empresaId, label);
    return label;
  }
}

export interface UpdateLabelInput {
  empresaId: string;
  id: string;
  nome?: string;
  cor?: string;
}

export class UpdateLabelUseCase implements UseCase<UpdateLabelInput, Label> {
  constructor(private readonly labels: LabelCatalogRepositoryPort) {}

  async execute(input: UpdateLabelInput): Promise<Label> {
    const label = await this.labels.findById(input.empresaId, input.id);
    if (!label) throw new LabelNaoEncontradaError();

    if (input.nome !== undefined) {
      const nome = input.nome.trim();
      if (!nome) throw new ValidationError("O nome da label é obrigatório.", "NOME_OBRIGATORIO");
      label.nome = nome;
    }
    if (input.cor !== undefined) label.cor = input.cor.trim() || label.cor;

    await this.labels.update(input.empresaId, label);
    return label;
  }
}

export class DeleteLabelUseCase implements UseCase<{ empresaId: string; id: string }, { ok: true }> {
  constructor(private readonly labels: LabelCatalogRepositoryPort) {}

  async execute(input: { empresaId: string; id: string }): Promise<{ ok: true }> {
    const label = await this.labels.findById(input.empresaId, input.id);
    if (!label) throw new LabelNaoEncontradaError();
    await this.labels.delete(input.empresaId, input.id);
    return { ok: true };
  }
}
