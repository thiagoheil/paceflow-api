import { randomUUID } from "node:crypto";
import { ValidationError } from "../../../../shared/domain/domain-error";
import { UseCase } from "../../../../shared/domain/use-case";
import {
  ClienteNaoEncontradoError,
  ProjetoNaoEncontradoError,
  TemplateNaoEncontradoError,
} from "../../domain/errors/catalogs.errors";
import type {
  CardTemplateItem,
  CatalogLookupPort,
  TemplateRepositoryPort,
} from "../../domain/ports";

/** Use cases do Cadastro de Templates — da empresa, não mais presos a cliente. */

export class ListTemplatesUseCase implements UseCase<
  { empresaId: string; clienteId?: string },
  CardTemplateItem[]
> {
  constructor(private readonly templates: TemplateRepositoryPort) {}

  execute(input: { empresaId: string; clienteId?: string }): Promise<CardTemplateItem[]> {
    return this.templates.list(input.empresaId, input.clienteId);
  }
}

export interface CreateTemplateInput {
  empresaId: string;
  nome: string;
  clienteId?: string;
  icone?: string;
  tituloBase?: string;
  descricaoBase?: string;
  raiaId?: string;
  projetoId?: string;
  horasEstimadas?: number;
  labelIds?: string[];
}

export class CreateTemplateUseCase implements UseCase<CreateTemplateInput, CardTemplateItem> {
  constructor(
    private readonly templates: TemplateRepositoryPort,
    private readonly lookup: CatalogLookupPort,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async execute(input: CreateTemplateInput): Promise<CardTemplateItem> {
    const nome = input.nome?.trim();
    if (!nome) throw new ValidationError("O nome do template é obrigatório.", "NOME_OBRIGATORIO");

    if (input.clienteId && !(await this.lookup.clienteExiste(input.empresaId, input.clienteId))) {
      throw new ClienteNaoEncontradoError();
    }
    if (input.projetoId && !(await this.lookup.projetoExiste(input.empresaId, input.projetoId))) {
      throw new ProjetoNaoEncontradoError();
    }

    const template: CardTemplateItem = {
      id: randomUUID(),
      empresaId: input.empresaId,
      clienteId: input.clienteId,
      nome,
      icone: input.icone,
      tituloBase: input.tituloBase,
      descricaoBase: input.descricaoBase,
      raiaId: input.raiaId,
      projetoId: input.projetoId,
      horasEstimadas: input.horasEstimadas,
      labelIds: input.labelIds ?? [],
      criadoEm: this.now(),
    };
    await this.templates.create(template);
    return template;
  }
}

export interface UpdateTemplateInput {
  empresaId: string;
  id: string;
  nome?: string;
  /** null torna o template global (todos os clientes) */
  clienteId?: string | null;
  icone?: string | null;
  tituloBase?: string | null;
  descricaoBase?: string | null;
  raiaId?: string | null;
  projetoId?: string | null;
  horasEstimadas?: number | null;
  labelIds?: string[];
}

export class UpdateTemplateUseCase implements UseCase<UpdateTemplateInput, CardTemplateItem> {
  constructor(
    private readonly templates: TemplateRepositoryPort,
    private readonly lookup: CatalogLookupPort,
  ) {}

  async execute(input: UpdateTemplateInput): Promise<CardTemplateItem> {
    const template = await this.templates.findById(input.empresaId, input.id);
    if (!template) throw new TemplateNaoEncontradoError();

    if (input.nome !== undefined) {
      const nome = input.nome.trim();
      if (!nome) throw new ValidationError("O nome do template é obrigatório.", "NOME_OBRIGATORIO");
      template.nome = nome;
    }
    if (input.clienteId !== undefined) {
      if (input.clienteId && !(await this.lookup.clienteExiste(input.empresaId, input.clienteId))) {
        throw new ClienteNaoEncontradoError();
      }
      template.clienteId = input.clienteId ?? undefined;
    }
    if (input.projetoId !== undefined) {
      if (input.projetoId && !(await this.lookup.projetoExiste(input.empresaId, input.projetoId))) {
        throw new ProjetoNaoEncontradoError();
      }
      template.projetoId = input.projetoId ?? undefined;
    }
    if (input.icone !== undefined) template.icone = input.icone ?? undefined;
    if (input.tituloBase !== undefined) template.tituloBase = input.tituloBase ?? undefined;
    if (input.descricaoBase !== undefined) template.descricaoBase = input.descricaoBase ?? undefined;
    if (input.raiaId !== undefined) template.raiaId = input.raiaId ?? undefined;
    if (input.horasEstimadas !== undefined) {
      template.horasEstimadas = input.horasEstimadas ?? undefined;
    }
    if (input.labelIds !== undefined) template.labelIds = input.labelIds;

    await this.templates.update(template);
    return template;
  }
}

export class DeleteTemplateUseCase implements UseCase<
  { empresaId: string; id: string },
  { ok: true }
> {
  constructor(private readonly templates: TemplateRepositoryPort) {}

  async execute(input: { empresaId: string; id: string }): Promise<{ ok: true }> {
    const template = await this.templates.findById(input.empresaId, input.id);
    if (!template) throw new TemplateNaoEncontradoError();
    await this.templates.delete(input.empresaId, input.id);
    return { ok: true };
  }
}
