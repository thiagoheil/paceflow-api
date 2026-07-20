import { randomUUID } from "node:crypto";
import { NotFoundError, ValidationError } from "../../../../shared/domain/domain-error";
import { UseCase } from "../../../../shared/domain/use-case";
import { ClienteNaoEncontradoError } from "../../domain/errors/clients.errors";
import type {
  ClienteContato,
  ClienteContatoRepositoryPort,
  ClienteEndereco,
  ClienteEnderecoRepositoryPort,
  ClienteRepositoryPort,
} from "../../domain/ports";

/**
 * Contatos e endereços do cliente (unificação Organização→Cadastro de
 * Clientes). Use cases agrupados — CRUD coeso, mesmas guardas.
 */

class ContatoNaoEncontradoError extends NotFoundError {
  constructor() {
    super("Contato não encontrado.", "CONTATO_NAO_ENCONTRADO");
  }
}

class EnderecoNaoEncontradoError extends NotFoundError {
  constructor() {
    super("Endereço não encontrado.", "ENDERECO_NAO_ENCONTRADO");
  }
}

// ------------------------------- Contatos ------------------------------------

export class ListClientContactsUseCase implements UseCase<
  { empresaId: string; clienteId: string },
  ClienteContato[]
> {
  constructor(
    private readonly clientes: ClienteRepositoryPort,
    private readonly contatos: ClienteContatoRepositoryPort,
  ) {}

  async execute(input: { empresaId: string; clienteId: string }): Promise<ClienteContato[]> {
    if (!(await this.clientes.findById(input.empresaId, input.clienteId))) {
      throw new ClienteNaoEncontradoError();
    }
    return this.contatos.listByCliente(input.empresaId, input.clienteId);
  }
}

export interface UpsertContatoInput {
  empresaId: string;
  clienteId: string;
  nome: string;
  cargo?: string;
  email?: string;
  telefone?: string;
}

export class CreateClientContactUseCase implements UseCase<UpsertContatoInput, ClienteContato> {
  constructor(
    private readonly clientes: ClienteRepositoryPort,
    private readonly contatos: ClienteContatoRepositoryPort,
  ) {}

  async execute(input: UpsertContatoInput): Promise<ClienteContato> {
    if (!(await this.clientes.findById(input.empresaId, input.clienteId))) {
      throw new ClienteNaoEncontradoError();
    }
    const nome = input.nome?.trim();
    if (!nome) throw new ValidationError("O nome do contato é obrigatório.", "NOME_OBRIGATORIO");

    const contato: ClienteContato = {
      id: randomUUID(),
      clienteId: input.clienteId,
      nome,
      cargo: input.cargo?.trim() || undefined,
      email: input.email?.trim() || undefined,
      telefone: input.telefone?.trim() || undefined,
    };
    await this.contatos.create(input.empresaId, contato);
    return contato;
  }
}

export interface UpdateContatoInput extends Partial<Omit<UpsertContatoInput, "empresaId" | "clienteId">> {
  empresaId: string;
  clienteId: string;
  id: string;
}

export class UpdateClientContactUseCase implements UseCase<UpdateContatoInput, ClienteContato> {
  constructor(private readonly contatos: ClienteContatoRepositoryPort) {}

  async execute(input: UpdateContatoInput): Promise<ClienteContato> {
    const contato = await this.contatos.findById(input.empresaId, input.clienteId, input.id);
    if (!contato) throw new ContatoNaoEncontradoError();

    if (input.nome !== undefined) {
      const nome = input.nome.trim();
      if (!nome) throw new ValidationError("O nome do contato é obrigatório.", "NOME_OBRIGATORIO");
      contato.nome = nome;
    }
    if (input.cargo !== undefined) contato.cargo = input.cargo?.trim() || undefined;
    if (input.email !== undefined) contato.email = input.email?.trim() || undefined;
    if (input.telefone !== undefined) contato.telefone = input.telefone?.trim() || undefined;

    await this.contatos.update(input.empresaId, contato);
    return contato;
  }
}

export class DeleteClientContactUseCase implements UseCase<
  { empresaId: string; clienteId: string; id: string },
  { ok: true }
> {
  constructor(private readonly contatos: ClienteContatoRepositoryPort) {}

  async execute(input: { empresaId: string; clienteId: string; id: string }): Promise<{ ok: true }> {
    const contato = await this.contatos.findById(input.empresaId, input.clienteId, input.id);
    if (!contato) throw new ContatoNaoEncontradoError();
    await this.contatos.delete(input.empresaId, input.clienteId, input.id);
    return { ok: true };
  }
}

// ------------------------------- Endereços -----------------------------------

export class ListClientAddressesUseCase implements UseCase<
  { empresaId: string; clienteId: string },
  ClienteEndereco[]
> {
  constructor(
    private readonly clientes: ClienteRepositoryPort,
    private readonly enderecos: ClienteEnderecoRepositoryPort,
  ) {}

  async execute(input: { empresaId: string; clienteId: string }): Promise<ClienteEndereco[]> {
    if (!(await this.clientes.findById(input.empresaId, input.clienteId))) {
      throw new ClienteNaoEncontradoError();
    }
    return this.enderecos.listByCliente(input.empresaId, input.clienteId);
  }
}

export interface UpsertEnderecoInput {
  empresaId: string;
  clienteId: string;
  rotulo?: string;
  logradouro: string;
  numero?: string;
  complemento?: string;
  bairro?: string;
  cidade?: string;
  uf?: string;
  cep?: string;
  principal?: boolean;
}

export class CreateClientAddressUseCase implements UseCase<UpsertEnderecoInput, ClienteEndereco> {
  constructor(
    private readonly clientes: ClienteRepositoryPort,
    private readonly enderecos: ClienteEnderecoRepositoryPort,
  ) {}

  async execute(input: UpsertEnderecoInput): Promise<ClienteEndereco> {
    if (!(await this.clientes.findById(input.empresaId, input.clienteId))) {
      throw new ClienteNaoEncontradoError();
    }
    const logradouro = input.logradouro?.trim();
    if (!logradouro) {
      throw new ValidationError("O logradouro é obrigatório.", "LOGRADOURO_OBRIGATORIO");
    }

    const endereco: ClienteEndereco = {
      id: randomUUID(),
      clienteId: input.clienteId,
      rotulo: input.rotulo?.trim() || undefined,
      logradouro,
      numero: input.numero?.trim() || undefined,
      complemento: input.complemento?.trim() || undefined,
      bairro: input.bairro?.trim() || undefined,
      cidade: input.cidade?.trim() || undefined,
      uf: input.uf?.trim() || undefined,
      cep: input.cep?.trim() || undefined,
      principal: input.principal ?? false,
    };
    await this.enderecos.create(input.empresaId, endereco);
    return endereco;
  }
}

export interface UpdateEnderecoInput extends Partial<Omit<UpsertEnderecoInput, "empresaId" | "clienteId">> {
  empresaId: string;
  clienteId: string;
  id: string;
}

export class UpdateClientAddressUseCase implements UseCase<UpdateEnderecoInput, ClienteEndereco> {
  constructor(private readonly enderecos: ClienteEnderecoRepositoryPort) {}

  async execute(input: UpdateEnderecoInput): Promise<ClienteEndereco> {
    const endereco = await this.enderecos.findById(input.empresaId, input.clienteId, input.id);
    if (!endereco) throw new EnderecoNaoEncontradoError();

    if (input.logradouro !== undefined) {
      const logradouro = input.logradouro.trim();
      if (!logradouro) {
        throw new ValidationError("O logradouro é obrigatório.", "LOGRADOURO_OBRIGATORIO");
      }
      endereco.logradouro = logradouro;
    }
    if (input.rotulo !== undefined) endereco.rotulo = input.rotulo?.trim() || undefined;
    if (input.numero !== undefined) endereco.numero = input.numero?.trim() || undefined;
    if (input.complemento !== undefined) endereco.complemento = input.complemento?.trim() || undefined;
    if (input.bairro !== undefined) endereco.bairro = input.bairro?.trim() || undefined;
    if (input.cidade !== undefined) endereco.cidade = input.cidade?.trim() || undefined;
    if (input.uf !== undefined) endereco.uf = input.uf?.trim() || undefined;
    if (input.cep !== undefined) endereco.cep = input.cep?.trim() || undefined;
    if (input.principal !== undefined) endereco.principal = input.principal;

    await this.enderecos.update(input.empresaId, endereco);
    return endereco;
  }
}

export class DeleteClientAddressUseCase implements UseCase<
  { empresaId: string; clienteId: string; id: string },
  { ok: true }
> {
  constructor(private readonly enderecos: ClienteEnderecoRepositoryPort) {}

  async execute(input: { empresaId: string; clienteId: string; id: string }): Promise<{ ok: true }> {
    const endereco = await this.enderecos.findById(input.empresaId, input.clienteId, input.id);
    if (!endereco) throw new EnderecoNaoEncontradoError();
    await this.enderecos.delete(input.empresaId, input.clienteId, input.id);
    return { ok: true };
  }
}
