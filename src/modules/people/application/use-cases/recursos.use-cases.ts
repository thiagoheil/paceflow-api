import { randomUUID } from "node:crypto";
import { ValidationError } from "../../../../shared/domain/domain-error";
import { UseCase } from "../../../../shared/domain/use-case";
import {
  PessoaNaoEncontradaError,
  RecursoNaoEncontradoError,
} from "../../domain/errors/people.errors";
import type {
  PessoaRepositoryPort,
  Recurso,
  RecursoComPessoa,
  RecursoRepositoryPort,
} from "../../domain/ports";

/** Use cases do Cadastro de Recursos — todo recurso exige uma Pessoa. */

export class ListRecursosUseCase implements UseCase<
  { empresaId: string; pessoaId?: string; ativo?: boolean },
  RecursoComPessoa[]
> {
  constructor(private readonly recursos: RecursoRepositoryPort) {}

  execute(input: { empresaId: string; pessoaId?: string; ativo?: boolean }) {
    return this.recursos.list(input.empresaId, { pessoaId: input.pessoaId, ativo: input.ativo });
  }
}

export interface CreateRecursoInput {
  empresaId: string;
  pessoaId: string;
  nome: string;
  tipo?: string;
  custoHora?: number;
}

export class CreateRecursoUseCase implements UseCase<CreateRecursoInput, Recurso> {
  constructor(
    private readonly recursos: RecursoRepositoryPort,
    private readonly pessoas: PessoaRepositoryPort,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async execute(input: CreateRecursoInput): Promise<Recurso> {
    const nome = input.nome?.trim();
    if (!nome) throw new ValidationError("O nome do recurso é obrigatório.", "NOME_OBRIGATORIO");

    // Invariante do produto: para ter um recurso, precisa de uma pessoa
    const pessoa = await this.pessoas.findById(input.empresaId, input.pessoaId);
    if (!pessoa) throw new PessoaNaoEncontradaError();

    const recurso: Recurso = {
      id: randomUUID(),
      empresaId: input.empresaId,
      pessoaId: input.pessoaId,
      nome,
      tipo: input.tipo?.trim() || undefined,
      custoHora: input.custoHora,
      ativo: true,
      criadoEm: this.now(),
    };
    await this.recursos.create(recurso);
    return recurso;
  }
}

export interface UpdateRecursoInput {
  empresaId: string;
  id: string;
  nome?: string;
  tipo?: string | null;
  custoHora?: number | null;
  ativo?: boolean;
}

export class UpdateRecursoUseCase implements UseCase<UpdateRecursoInput, Recurso> {
  constructor(private readonly recursos: RecursoRepositoryPort) {}

  async execute(input: UpdateRecursoInput): Promise<Recurso> {
    const recurso = await this.recursos.findById(input.empresaId, input.id);
    if (!recurso) throw new RecursoNaoEncontradoError();

    if (input.nome !== undefined) {
      const nome = input.nome.trim();
      if (!nome) throw new ValidationError("O nome do recurso é obrigatório.", "NOME_OBRIGATORIO");
      recurso.nome = nome;
    }
    if (input.tipo !== undefined) recurso.tipo = input.tipo?.trim() || undefined;
    if (input.custoHora !== undefined) recurso.custoHora = input.custoHora ?? undefined;
    if (input.ativo !== undefined) recurso.ativo = input.ativo;

    await this.recursos.update(recurso);
    return recurso;
  }
}

export class DeleteRecursoUseCase implements UseCase<{ empresaId: string; id: string }, { ok: true }> {
  constructor(private readonly recursos: RecursoRepositoryPort) {}

  async execute(input: { empresaId: string; id: string }): Promise<{ ok: true }> {
    const recurso = await this.recursos.findById(input.empresaId, input.id);
    if (!recurso) throw new RecursoNaoEncontradoError();
    await this.recursos.delete(input.empresaId, input.id);
    return { ok: true };
  }
}
