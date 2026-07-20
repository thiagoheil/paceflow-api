/** Outputs de aplicação do módulo clients (≠ DTOs HTTP). */
import { Cliente, ClienteStatus, ClienteTipo } from "../../domain/entities/cliente.entity";
import { HorarioPadrao } from "../../domain/services/horarios";
import { OrganizacaoResumo } from "../../domain/ports";

export interface ClienteOutput {
  id: string;
  organizacaoId?: string;
  nome: string;
  razaoSocial?: string;
  nomeFantasia?: string;
  cnpj?: string;
  cor: string;
  tipo: ClienteTipo;
  status: ClienteStatus;
  metaMensal: number;
  valorHora?: number;
  prazo?: Date;
  observacoes?: string;
  horariosPadrao: HorarioPadrao[];
  criadoEm: Date;
}

export interface ClienteListItemOutput extends ClienteOutput {
  /** Horas registradas no mês corrente (Sessao.duracao Σ / 60) */
  horasMes: number;
  /** Nº de projetos do cliente */
  projetos: number;
}

export interface ClienteDetalheOutput extends ClienteOutput {
  organizacao?: OrganizacaoResumo;
}

export function toClienteOutput(cliente: Cliente): ClienteOutput {
  return {
    id: cliente.id,
    organizacaoId: cliente.organizacaoId,
    nome: cliente.nome,
    razaoSocial: cliente.razaoSocial,
    nomeFantasia: cliente.nomeFantasia,
    cnpj: cliente.cnpj,
    cor: cliente.cor,
    tipo: cliente.tipo,
    status: cliente.status,
    metaMensal: cliente.metaMensal,
    valorHora: cliente.valorHora,
    prazo: cliente.prazo,
    observacoes: cliente.observacoes,
    horariosPadrao: cliente.horariosPadrao,
    criadoEm: cliente.criadoEm,
  };
}

/** Minutos → horas com 2 casas (agregados de leitura). */
export function minutosParaHoras(minutos: number): number {
  return Math.round((minutos / 60) * 100) / 100;
}
