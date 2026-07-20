import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../../../../shared/infrastructure/prisma/prisma.service";
import {
  CargoModulos,
  flattenPermissions,
} from "../../../../../shared/domain/permissions";
import { TimesheetStatus } from "../../../domain/entities/sessao.entity";
import { statusAgregado } from "../../../domain/services/timesheet";
import type { RequesterPermissions, RequesterPermissionsPort } from "../../../domain/ports";
import type {
  ResumoPorCard,
  ResumoPorCliente,
  ResumoPorDia,
  ResumoPorProjeto,
  ResumoTimesheet,
  TimesheetPort,
} from "../../../domain/ports/timesheet";

/** Minutos → horas com 2 casas (agregados de leitura). */
function horas(minutos: number): number {
  return Math.round((minutos / 60) * 100) / 100;
}

@Injectable()
export class TimesheetPrismaAdapter implements TimesheetPort {
  constructor(private readonly prisma: PrismaService) {}

  async listStatuses(
    empresaId: string,
    responsavelId: string,
    from: string,
    to: string,
  ): Promise<TimesheetStatus[]> {
    const rows = await this.prisma.sessao.findMany({
      where: { empresaId, responsavelId, data: { gte: from, lte: to } },
      select: { status: true },
      distinct: ["status"],
    });
    return rows.map((r) => r.status as TimesheetStatus);
  }

  async setStatusPeriodo(
    empresaId: string,
    responsavelId: string,
    from: string,
    to: string,
    deStatus: TimesheetStatus,
    paraStatus: TimesheetStatus,
  ): Promise<number> {
    const result = await this.prisma.sessao.updateMany({
      where: { empresaId, responsavelId, data: { gte: from, lte: to }, status: deStatus },
      data: { status: paraStatus },
    });
    return result.count;
  }

  async resumo(
    empresaId: string,
    responsavelId: string,
    from: string,
    to: string,
  ): Promise<ResumoTimesheet> {
    const sessoes = await this.prisma.sessao.findMany({
      where: { empresaId, responsavelId, data: { gte: from, lte: to } },
      include: {
        cliente: { select: { id: true, nome: true, cor: true } },
        projeto: { select: { id: true, nome: true } },
        card: { select: { id: true, titulo: true } },
      },
      orderBy: { data: "asc" },
    });

    const porDia = new Map<string, number>();
    const porCard = new Map<string, ResumoPorCard>();
    const porProjeto = new Map<string, ResumoPorProjeto>();
    const porCliente = new Map<string, ResumoPorCliente>();
    let totalMinutos = 0;

    for (const sessao of sessoes) {
      totalMinutos += sessao.duracao;
      porDia.set(sessao.data, (porDia.get(sessao.data) ?? 0) + sessao.duracao);

      const cardKey = sessao.card?.id ?? "__sem_card__";
      const card = porCard.get(cardKey) ?? {
        cardId: sessao.card?.id ?? null,
        cardTitulo: sessao.card?.titulo ?? null,
        clienteNome: sessao.cliente.nome,
        projetoNome: sessao.projeto?.nome ?? null,
        minutos: 0,
        horas: 0,
        sessoes: 0,
      };
      card.minutos += sessao.duracao;
      card.sessoes += 1;
      porCard.set(cardKey, card);

      const projetoKey = sessao.projeto?.id ?? "__sem_projeto__";
      const projeto = porProjeto.get(projetoKey) ?? {
        projetoId: sessao.projeto?.id ?? null,
        projetoNome: sessao.projeto?.nome ?? null,
        clienteNome: sessao.cliente.nome,
        minutos: 0,
        horas: 0,
      };
      projeto.minutos += sessao.duracao;
      porProjeto.set(projetoKey, projeto);

      const cliente = porCliente.get(sessao.cliente.id) ?? {
        clienteId: sessao.cliente.id,
        clienteNome: sessao.cliente.nome,
        clienteCor: sessao.cliente.cor,
        minutos: 0,
        horas: 0,
      };
      cliente.minutos += sessao.duracao;
      porCliente.set(sessao.cliente.id, cliente);
    }

    const fecharHoras = <T extends { minutos: number; horas: number }>(itens: T[]): T[] =>
      itens.map((item) => ({ ...item, horas: horas(item.minutos) }));

    const dias: ResumoPorDia[] = [...porDia.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([data, minutos]) => ({ data, minutos, horas: horas(minutos) }));

    return {
      from,
      to,
      memberId: responsavelId,
      statusAgregado: statusAgregado(sessoes.map((s) => s.status as TimesheetStatus)),
      totalMinutos,
      totalHoras: horas(totalMinutos),
      totalSessoes: sessoes.length,
      porDia: dias,
      porCard: fecharHoras([...porCard.values()].sort((a, b) => b.minutos - a.minutos)),
      porProjeto: fecharHoras([...porProjeto.values()].sort((a, b) => b.minutos - a.minutos)),
      porCliente: fecharHoras([...porCliente.values()].sort((a, b) => b.minutos - a.minutos)),
    };
  }
}

/** Resolve as permissões efetivas do cargo do solicitante (mesma semântica do guard). */
@Injectable()
export class RequesterPermissionsPrismaResolver implements RequesterPermissionsPort {
  constructor(private readonly prisma: PrismaService) {}

  async resolve(empresaId: string, memberId: string): Promise<RequesterPermissions> {
    const member = await this.prisma.member.findFirst({
      where: { id: memberId, empresaId },
      include: { cargo: true },
    });
    if (!member) return { isAdmin: false, permissions: [] };
    return {
      isAdmin: member.cargo.chave === "admin",
      permissions: flattenPermissions(member.cargo.modulos as unknown as CargoModulos),
    };
  }
}
