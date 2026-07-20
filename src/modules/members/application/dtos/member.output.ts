import { Member } from "../../domain/entities/member.entity";
import type {
  ContratoPeriodo,
  ContratoTipo,
  MemberStatus,
  Preferencias,
} from "../../domain/entities/member.entity";
import type { MemberComNomes } from "../../domain/ports";

export interface ContratoOutput {
  tipo: ContratoTipo;
  periodo: ContratoPeriodo;
  horasLimite: number;
  /** Omitido quando o solicitante não pode ver custos. */
  valorMensal?: number;
}

export interface MemberOutput {
  id: string;
  nome: string;
  email: string;
  avatarUrl?: string;
  cargoId: string;
  cargoNome?: string;
  timeId?: string;
  timeNome?: string;
  status: MemberStatus;
  ativo: boolean;
  /** Omitido quando o solicitante não pode ver custos. */
  custoHora?: number;
  contrato: ContratoOutput;
  capacidadeSemanal: number;
  preferencias: Preferencias;
  criadoEm: Date;
}

/**
 * Regra verCusto: quem não tem "equipe.verCusto" (nem é admin) não recebe
 * custoHora nem contratoValorMensal — a omissão acontece no servidor.
 */
export function toMemberOutput(
  member: Member,
  opts: { podeVerCusto: boolean; cargoNome?: string; timeNome?: string },
): MemberOutput {
  return {
    id: member.id,
    nome: member.nome,
    email: member.email,
    avatarUrl: member.avatarUrl,
    cargoId: member.cargoId,
    cargoNome: opts.cargoNome,
    timeId: member.timeId,
    timeNome: opts.timeNome,
    status: member.status,
    ativo: member.ativo,
    custoHora: opts.podeVerCusto ? member.custoHora : undefined,
    contrato: {
      tipo: member.contrato.tipo,
      periodo: member.contrato.periodo,
      horasLimite: member.contrato.horasLimite,
      valorMensal: opts.podeVerCusto ? member.contrato.valorMensal : undefined,
    },
    capacidadeSemanal: member.capacidadeSemanal,
    preferencias: member.preferencias,
    criadoEm: member.criadoEm,
  };
}

export function toMemberOutputComNomes(
  row: MemberComNomes,
  podeVerCusto: boolean,
): MemberOutput {
  return toMemberOutput(row.member, {
    podeVerCusto,
    cargoNome: row.cargoNome,
    timeNome: row.timeNome,
  });
}
