export type MemberStatus = "convidado" | "ativo" | "inativo";
export type ContratoTipo = "horista" | "fixo";
export type ContratoPeriodo = "mensal" | "semanal";

/** Contrato do membro — fonte única de limite de horas e custo. */
export interface Contrato {
  tipo: ContratoTipo;
  periodo: ContratoPeriodo;
  horasLimite: number;
  valorMensal?: number;
}

/** Preferências pessoais (sobrescrevem o config da empresa quando definidas). */
export interface Preferencias {
  prefTema?: string;
  prefFormato24h?: boolean;
  prefSemanaInicio?: number;
  prefTimezone?: string;
}

/**
 * Vínculo completo de uma pessoa com a empresa (visão do módulo members):
 * inclui contrato, custo e preferências — mais rico que a projeção do auth.
 * Entidade pura: sem Nest, sem Prisma.
 */
export class Member {
  constructor(
    readonly id: string,
    readonly empresaId: string,
    public userId: string | undefined,
    public nome: string,
    public email: string,
    public avatarUrl: string | undefined,
    public cargoId: string,
    public timeId: string | undefined,
    public status: MemberStatus,
    public ativo: boolean,
    public custoHora: number,
    public contrato: Contrato,
    public capacidadeSemanal: number,
    public preferencias: Preferencias,
    readonly criadoEm: Date,
  ) {}

  /** Membro criado pelo fluxo de convite: nasce sem User, aguardando aceite. */
  static convidar(params: {
    id: string;
    empresaId: string;
    nome: string;
    email: string;
    cargoId: string;
    timeId?: string;
    custoHora?: number;
    contrato?: Contrato;
    agora: Date;
  }): Member {
    return new Member(
      params.id,
      params.empresaId,
      undefined,
      params.nome.trim(),
      params.email,
      undefined,
      params.cargoId,
      params.timeId,
      "convidado",
      true,
      params.custoHora ?? 0,
      // Defaults espelham o schema: horista mensal com 176h (22 dias × 8h)
      params.contrato ?? { tipo: "horista", periodo: "mensal", horasLimite: 176 },
      40,
      {},
      params.agora,
    );
  }

  /** Aceite do convite: vincula a identidade global e ativa o membro. */
  aceitarConvite(userId: string, nome?: string) {
    this.userId = userId;
    if (nome && nome.trim()) this.nome = nome.trim();
    this.status = "ativo";
    this.ativo = true;
  }
}
