import { ValidationError } from "../../../../shared/domain/domain-error";
import { ClienteEncerradoDefinitivoError } from "../errors/clients.errors";
import { HorarioPadrao, validarHorariosPadrao } from "../services/horarios";

export type ClienteTipo = "fixo" | "projeto" | "interno";
export type ClienteStatus = "ativo" | "pausado" | "encerrado";

export const COR_PADRAO = "#6366f1";

export interface AtualizarClienteParams {
  nome?: string;
  /** Dados formais (unificação Organização→Cadastro de Clientes) */
  razaoSocial?: string | null;
  nomeFantasia?: string | null;
  cnpj?: string | null;
  cor?: string;
  tipo?: ClienteTipo;
  metaMensal?: number;
  /** null limpa o campo; undefined mantém */
  valorHora?: number | null;
  prazo?: Date | null;
  observacoes?: string | null;
  organizacaoId?: string | null;
  horariosPadrao?: HorarioPadrao[];
}

/**
 * Conta operacional de cliente (ex-"colmeia"). Entidade pura — regras:
 *  - tipo "interno" não tem meta comercial → metaMensal sempre 0;
 *  - prazo só faz sentido para tipo "projeto" (escopo fechado com entrega);
 *  - encerramento é definitivo: encerrado não volta a ativo/pausado.
 */
export class Cliente {
  constructor(
    readonly id: string,
    readonly empresaId: string,
    public organizacaoId: string | undefined,
    public nome: string,
    public razaoSocial: string | undefined,
    public nomeFantasia: string | undefined,
    public cnpj: string | undefined,
    public cor: string,
    public tipo: ClienteTipo,
    public status: ClienteStatus,
    public metaMensal: number,
    public valorHora: number | undefined,
    public prazo: Date | undefined,
    public observacoes: string | undefined,
    public horariosPadrao: HorarioPadrao[],
    readonly criadoEm: Date,
  ) {}

  static criar(params: {
    id: string;
    empresaId: string;
    nome: string;
    razaoSocial?: string;
    nomeFantasia?: string;
    cnpj?: string;
    cor?: string;
    tipo?: ClienteTipo;
    metaMensal?: number;
    valorHora?: number;
    prazo?: Date;
    observacoes?: string;
    organizacaoId?: string;
    horariosPadrao?: HorarioPadrao[];
    agora: Date;
  }): Cliente {
    const nome = params.nome?.trim();
    if (!nome) throw new ValidationError("O nome do cliente é obrigatório.", "NOME_OBRIGATORIO");

    const tipo = params.tipo ?? "fixo";
    const horarios = params.horariosPadrao ?? [];
    validarHorariosPadrao(horarios);
    Cliente.validarValores(params.metaMensal, params.valorHora);

    return new Cliente(
      params.id,
      params.empresaId,
      params.organizacaoId,
      nome,
      params.razaoSocial?.trim() || undefined,
      params.nomeFantasia?.trim() || undefined,
      params.cnpj?.trim() || undefined,
      params.cor?.trim() || COR_PADRAO,
      tipo,
      "ativo",
      tipo === "interno" ? 0 : (params.metaMensal ?? 0),
      params.valorHora,
      tipo === "projeto" ? params.prazo : undefined,
      params.observacoes?.trim() || undefined,
      horarios,
      params.agora,
    );
  }

  atualizar(params: AtualizarClienteParams): void {
    if (params.nome !== undefined) {
      const nome = params.nome.trim();
      if (!nome) throw new ValidationError("O nome do cliente é obrigatório.", "NOME_OBRIGATORIO");
      this.nome = nome;
    }
    if (params.razaoSocial !== undefined) {
      this.razaoSocial = params.razaoSocial?.trim() || undefined;
    }
    if (params.nomeFantasia !== undefined) {
      this.nomeFantasia = params.nomeFantasia?.trim() || undefined;
    }
    if (params.cnpj !== undefined) this.cnpj = params.cnpj?.trim() || undefined;
    if (params.cor !== undefined) this.cor = params.cor.trim() || COR_PADRAO;
    if (params.tipo !== undefined) this.tipo = params.tipo;
    Cliente.validarValores(params.metaMensal, params.valorHora ?? undefined);
    if (params.metaMensal !== undefined) this.metaMensal = params.metaMensal;
    if (params.valorHora !== undefined) this.valorHora = params.valorHora ?? undefined;
    if (params.prazo !== undefined) this.prazo = params.prazo ?? undefined;
    if (params.observacoes !== undefined) {
      this.observacoes = params.observacoes?.trim() || undefined;
    }
    if (params.organizacaoId !== undefined) {
      this.organizacaoId = params.organizacaoId ?? undefined;
    }
    if (params.horariosPadrao !== undefined) {
      validarHorariosPadrao(params.horariosPadrao);
      this.horariosPadrao = params.horariosPadrao;
    }

    // Invariantes de tipo (valem qual seja a combinação enviada)
    if (this.tipo === "interno") this.metaMensal = 0;
    if (this.tipo !== "projeto") this.prazo = undefined;
  }

  /**
   * Transições permitidas: ativo⇄pausado, ativo|pausado→encerrado.
   * Encerrado é terminal (regra de produto: encerramento é definitivo).
   */
  alterarStatus(novo: ClienteStatus): void {
    if (novo === this.status) return;
    if (this.status === "encerrado") throw new ClienteEncerradoDefinitivoError();
    this.status = novo;
  }

  encerrar(): void {
    this.alterarStatus("encerrado");
  }

  private static validarValores(metaMensal?: number, valorHora?: number): void {
    if (metaMensal !== undefined && (!Number.isFinite(metaMensal) || metaMensal < 0)) {
      throw new ValidationError("Meta mensal não pode ser negativa.", "META_INVALIDA");
    }
    if (valorHora !== undefined && (!Number.isFinite(valorHora) || valorHora < 0)) {
      throw new ValidationError("Valor/hora não pode ser negativo.", "VALOR_HORA_INVALIDO");
    }
  }
}
