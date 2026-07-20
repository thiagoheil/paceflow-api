import { randomUUID } from "node:crypto";
import { ValidationError } from "../../../../shared/domain/domain-error";
import { UseCase } from "../../../../shared/domain/use-case";
import {
  PessoaComVinculosError,
  PessoaNaoEncontradaError,
} from "../../domain/errors/people.errors";
import { validarCamposPersonalizados } from "../../domain/services/campos-personalizados";
import type {
  CampoPersonalizadoRepositoryPort,
  CamposPersonalizadosValores,
  Pessoa,
  PessoaRepositoryPort,
} from "../../domain/ports";

/** Use cases do Cadastro de Pessoas (agrupados — CRUD coeso). */

export interface ListPessoasInput {
  empresaId: string;
  busca?: string;
  ativo?: boolean;
}

export class ListPessoasUseCase implements UseCase<ListPessoasInput, Pessoa[]> {
  constructor(private readonly pessoas: PessoaRepositoryPort) {}

  execute(input: ListPessoasInput): Promise<Pessoa[]> {
    return this.pessoas.list(input.empresaId, { busca: input.busca, ativo: input.ativo });
  }
}

export class GetPessoaUseCase implements UseCase<{ empresaId: string; id: string }, Pessoa> {
  constructor(private readonly pessoas: PessoaRepositoryPort) {}

  async execute(input: { empresaId: string; id: string }): Promise<Pessoa> {
    const pessoa = await this.pessoas.findById(input.empresaId, input.id);
    if (!pessoa) throw new PessoaNaoEncontradaError();
    return pessoa;
  }
}

export interface CreatePessoaInput {
  empresaId: string;
  nome: string;
  email?: string;
  telefone?: string;
  documento?: string;
  avatarUrl?: string;
  observacoes?: string;
  camposPersonalizados?: CamposPersonalizadosValores;
}

export class CreatePessoaUseCase implements UseCase<CreatePessoaInput, Pessoa> {
  constructor(
    private readonly pessoas: PessoaRepositoryPort,
    private readonly campos: CampoPersonalizadoRepositoryPort,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async execute(input: CreatePessoaInput): Promise<Pessoa> {
    const nome = input.nome?.trim();
    if (!nome) throw new ValidationError("O nome da pessoa é obrigatório.", "NOME_OBRIGATORIO");

    const definicoes = await this.campos.list(input.empresaId, "pessoa");
    const valores = validarCamposPersonalizados(definicoes, input.camposPersonalizados ?? {});

    const pessoa: Pessoa = {
      id: randomUUID(),
      empresaId: input.empresaId,
      nome,
      email: input.email?.trim() || undefined,
      telefone: input.telefone?.trim() || undefined,
      documento: input.documento?.trim() || undefined,
      avatarUrl: input.avatarUrl,
      observacoes: input.observacoes?.trim() || undefined,
      camposPersonalizados: valores,
      ativo: true,
      criadoEm: this.now(),
    };
    await this.pessoas.create(pessoa);
    return pessoa;
  }
}

export interface UpdatePessoaInput extends Partial<Omit<CreatePessoaInput, "empresaId">> {
  empresaId: string;
  id: string;
  ativo?: boolean;
}

export class UpdatePessoaUseCase implements UseCase<UpdatePessoaInput, Pessoa> {
  constructor(
    private readonly pessoas: PessoaRepositoryPort,
    private readonly campos: CampoPersonalizadoRepositoryPort,
  ) {}

  async execute(input: UpdatePessoaInput): Promise<Pessoa> {
    const pessoa = await this.pessoas.findById(input.empresaId, input.id);
    if (!pessoa) throw new PessoaNaoEncontradaError();

    if (input.nome !== undefined) {
      const nome = input.nome.trim();
      if (!nome) throw new ValidationError("O nome da pessoa é obrigatório.", "NOME_OBRIGATORIO");
      pessoa.nome = nome;
    }
    if (input.email !== undefined) pessoa.email = input.email?.trim() || undefined;
    if (input.telefone !== undefined) pessoa.telefone = input.telefone?.trim() || undefined;
    if (input.documento !== undefined) pessoa.documento = input.documento?.trim() || undefined;
    if (input.avatarUrl !== undefined) pessoa.avatarUrl = input.avatarUrl || undefined;
    if (input.observacoes !== undefined) pessoa.observacoes = input.observacoes?.trim() || undefined;
    if (input.ativo !== undefined) pessoa.ativo = input.ativo;

    if (input.camposPersonalizados !== undefined) {
      const definicoes = await this.campos.list(input.empresaId, "pessoa");
      pessoa.camposPersonalizados = validarCamposPersonalizados(
        definicoes,
        input.camposPersonalizados,
      );
    }

    await this.pessoas.update(pessoa);
    return pessoa;
  }
}

export class DeletePessoaUseCase implements UseCase<{ empresaId: string; id: string }, { ok: true }> {
  constructor(private readonly pessoas: PessoaRepositoryPort) {}

  async execute(input: { empresaId: string; id: string }): Promise<{ ok: true }> {
    const pessoa = await this.pessoas.findById(input.empresaId, input.id);
    if (!pessoa) throw new PessoaNaoEncontradaError();

    const vinculos = await this.pessoas.countVinculos(input.empresaId, input.id);
    if (vinculos.membros > 0 || vinculos.recursos > 0) throw new PessoaComVinculosError();

    await this.pessoas.delete(input.empresaId, input.id);
    return { ok: true };
  }
}
