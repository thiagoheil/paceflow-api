// ============================================================================
// Ports (contratos) do módulo clients — implementados na infraestrutura.
// Tokens de DI em Symbol para inverter a dependência no módulo Nest.
// ============================================================================
import { Cliente, ClienteStatus, ClienteTipo } from "../entities/cliente.entity";

export interface ClienteFiltros {
  status?: ClienteStatus;
  tipo?: ClienteTipo;
  organizacaoId?: string;
}

/** Item de listagem: entidade + agregados de leitura (horas do mês, projetos). */
export interface ClienteComAgregados {
  cliente: Cliente;
  /** Soma de Sessao.duracao (minutos) na competência consultada */
  minutosMes: number;
  /** Nº de projetos do cliente */
  projetos: number;
}

export interface ClienteRepositoryPort {
  /** Lista do tenant com filtros + agregados da competência (YYYY-MM). */
  findMany(
    empresaId: string,
    filtros: ClienteFiltros,
    competencia: string,
  ): Promise<ClienteComAgregados[]>;
  findById(empresaId: string, id: string): Promise<Cliente | null>;
  create(cliente: Cliente): Promise<void>;
  update(cliente: Cliente): Promise<void>;
  delete(empresaId: string, id: string): Promise<void>;
  /** Sessões registradas do cliente (guarda da exclusão). */
  countSessoes(empresaId: string, clienteId: string): Promise<number>;
}
export const CLIENTE_REPOSITORY = Symbol("CLIENTE_REPOSITORY");

export interface OrganizacaoResumo {
  id: string;
  razaoSocial: string;
  nomeFantasia?: string;
  cnpj?: string;
}

/** Lookup de organizações (cadastro formal) — só o que o módulo precisa. */
export interface OrganizacaoLookupPort {
  exists(empresaId: string, organizacaoId: string): Promise<boolean>;
  findResumo(empresaId: string, organizacaoId: string): Promise<OrganizacaoResumo | null>;
}
export const ORGANIZACAO_LOOKUP = Symbol("ORGANIZACAO_LOOKUP");

// ------------------ Contatos e endereços do cliente -------------------------
// (unificação Organização→Cadastro de Clientes)

export interface ClienteContato {
  id: string;
  clienteId: string;
  nome: string;
  cargo?: string;
  email?: string;
  telefone?: string;
}

export interface ClienteContatoRepositoryPort {
  listByCliente(empresaId: string, clienteId: string): Promise<ClienteContato[]>;
  findById(empresaId: string, clienteId: string, id: string): Promise<ClienteContato | null>;
  create(empresaId: string, contato: ClienteContato): Promise<void>;
  update(empresaId: string, contato: ClienteContato): Promise<void>;
  delete(empresaId: string, clienteId: string, id: string): Promise<void>;
}
export const CLIENTE_CONTATO_REPOSITORY = Symbol("CLIENTE_CONTATO_REPOSITORY");

export interface ClienteEndereco {
  id: string;
  clienteId: string;
  rotulo?: string;
  logradouro: string;
  numero?: string;
  complemento?: string;
  bairro?: string;
  cidade?: string;
  uf?: string;
  cep?: string;
  principal: boolean;
}

export interface ClienteEnderecoRepositoryPort {
  listByCliente(empresaId: string, clienteId: string): Promise<ClienteEndereco[]>;
  findById(empresaId: string, clienteId: string, id: string): Promise<ClienteEndereco | null>;
  /** `principal=true` desmarca o principal anterior — transação. */
  create(empresaId: string, endereco: ClienteEndereco): Promise<void>;
  update(empresaId: string, endereco: ClienteEndereco): Promise<void>;
  delete(empresaId: string, clienteId: string, id: string): Promise<void>;
}
export const CLIENTE_ENDERECO_REPOSITORY = Symbol("CLIENTE_ENDERECO_REPOSITORY");
