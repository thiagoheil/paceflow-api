import { Organizacao } from "../../domain/entities/organizacao.entity";

/** Output de aplicação: organização com contatos e contagem de clientes. */
export interface ContatoOutput {
  id: string;
  nome: string;
  cargo: string | null;
  email: string | null;
  telefone: string | null;
}

export interface OrganizationOutput {
  id: string;
  razaoSocial: string;
  nomeFantasia: string | null;
  cnpj: string | null;
  endereco: string | null;
  observacoes: string | null;
  contatos: ContatoOutput[];
  /** Clientes vinculados (Cliente.organizacaoId). */
  clientes: number;
  criadoEm: Date;
}

export function toOrganizationOutput(org: Organizacao, clientes: number): OrganizationOutput {
  return {
    id: org.id,
    razaoSocial: org.razaoSocial,
    nomeFantasia: org.nomeFantasia ?? null,
    cnpj: org.cnpj ?? null,
    endereco: org.endereco ?? null,
    observacoes: org.observacoes ?? null,
    contatos: org.contatos.map((c) => ({
      id: c.id,
      nome: c.nome,
      cargo: c.cargo ?? null,
      email: c.email ?? null,
      telefone: c.telefone ?? null,
    })),
    clientes,
    criadoEm: org.criadoEm,
  };
}
