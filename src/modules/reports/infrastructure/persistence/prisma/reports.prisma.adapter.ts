import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../../../../shared/infrastructure/prisma/prisma.service";
import { ScopeService } from "../../../../../shared/infrastructure/scope/scope.service";
import type {
  ActiveUserRow,
  ActiveUsersFiltros,
  HoursReport,
  HoursReportFiltros,
  HoursReportLinha,
  ModalidadeTrabalho,
  ReportScopePort,
  ReportsQueryPort,
} from "../../../domain/ports";

/** Minutos → horas com 2 casas (agregados de leitura). */
function horas(minutos: number): number {
  return Math.round((minutos / 60) * 100) / 100;
}

@Injectable()
export class ReportsPrismaAdapter implements ReportsQueryPort {
  constructor(private readonly prisma: PrismaService) {}

  async hours(empresaId: string, filtros: HoursReportFiltros): Promise<HoursReport> {
    const sessoes = await this.prisma.sessao.findMany({
      where: {
        empresaId,
        data: { gte: filtros.from, lte: filtros.to },
        ...(filtros.clienteId ? { clienteId: filtros.clienteId } : {}),
        ...(filtros.projetoId ? { projetoId: filtros.projetoId } : {}),
        ...(filtros.membrosVisiveis === "todos"
          ? {}
          : { responsavelId: { in: filtros.membrosVisiveis } }),
      },
      include: {
        cliente: { select: { id: true, nome: true, cor: true } },
        projeto: { select: { id: true, nome: true } },
        card: { select: { id: true, titulo: true } },
        responsavel: { select: { id: true, nome: true } },
      },
    });

    const linhas = new Map<string, HoursReportLinha>();
    let totalMinutos = 0;

    for (const sessao of sessoes) {
      totalMinutos += sessao.duracao;
      let key: string;
      let id: string | null;
      let nome: string;
      let cor: string | undefined;

      switch (filtros.groupBy) {
        case "cliente":
          key = sessao.cliente.id;
          id = sessao.cliente.id;
          nome = sessao.cliente.nome;
          cor = sessao.cliente.cor;
          break;
        case "projeto":
          key = sessao.projeto?.id ?? "__sem_projeto__";
          id = sessao.projeto?.id ?? null;
          nome = sessao.projeto?.nome ?? "Sem projeto";
          break;
        case "membro":
          key = sessao.responsavel.id;
          id = sessao.responsavel.id;
          nome = sessao.responsavel.nome;
          break;
        case "card":
          key = sessao.card?.id ?? "__sem_card__";
          id = sessao.card?.id ?? null;
          nome = sessao.card?.titulo ?? "Sem card";
          break;
        case "dia":
          key = sessao.data;
          id = sessao.data;
          nome = sessao.data;
          break;
      }

      const linha = linhas.get(key) ?? { id, nome, cor, minutos: 0, horas: 0, sessoes: 0 };
      linha.minutos += sessao.duracao;
      linha.sessoes += 1;
      linhas.set(key, linha);
    }

    const ordenadas = [...linhas.values()]
      .map((linha) => ({ ...linha, horas: horas(linha.minutos) }))
      .sort((a, b) =>
        filtros.groupBy === "dia"
          ? String(a.id).localeCompare(String(b.id))
          : b.minutos - a.minutos,
      );

    return {
      from: filtros.from,
      to: filtros.to,
      groupBy: filtros.groupBy,
      totalMinutos,
      totalHoras: horas(totalMinutos),
      totalSessoes: sessoes.length,
      linhas: ordenadas,
    };
  }

  async activeUsers(empresaId: string, filtros: ActiveUsersFiltros): Promise<ActiveUserRow[]> {
    const membros = await this.prisma.member.findMany({
      where: {
        empresaId,
        ativo: true,
        ...(filtros.modalidade ? { modalidade: filtros.modalidade } : {}),
        ...(filtros.membrosVisiveis === "todos" ? {} : { id: { in: filtros.membrosVisiveis } }),
      },
      include: {
        cargo: { select: { nome: true } },
        time: { select: { nome: true } },
      },
      orderBy: { nome: "asc" },
    });
    if (membros.length === 0) return [];

    const sessoes = await this.prisma.sessao.groupBy({
      by: ["responsavelId"],
      where: {
        empresaId,
        responsavelId: { in: membros.map((m) => m.id) },
        data: { gte: filtros.from, lte: filtros.to },
      },
      _sum: { duracao: true },
      _max: { data: true },
    });
    const porMembro = new Map(sessoes.map((s) => [s.responsavelId, s]));

    const dias = await this.prisma.sessao.findMany({
      where: {
        empresaId,
        responsavelId: { in: membros.map((m) => m.id) },
        data: { gte: filtros.from, lte: filtros.to },
      },
      select: { responsavelId: true, data: true },
      distinct: ["responsavelId", "data"],
    });
    const diasAtivos = new Map<string, number>();
    for (const dia of dias) {
      diasAtivos.set(dia.responsavelId, (diasAtivos.get(dia.responsavelId) ?? 0) + 1);
    }

    const rows = membros.map((membro) => {
      const agregado = porMembro.get(membro.id);
      const minutos = agregado?._sum.duracao ?? 0;
      return {
        memberId: membro.id,
        nome: membro.nome,
        email: membro.email,
        cargoNome: membro.cargo.nome,
        modalidade: (membro.modalidade as ModalidadeTrabalho | null) ?? null,
        timeNome: membro.time?.nome ?? null,
        minutos,
        horas: horas(minutos),
        diasAtivos: diasAtivos.get(membro.id) ?? 0,
        ultimaAtividade: agregado?._max.data ?? null,
      };
    });

    return filtros.somenteComAtividade ? rows.filter((row) => row.minutos > 0) : rows;
  }
}

/** Adapter fino: o escopo de pessoas por módulo já vive no ScopeService. */
@Injectable()
export class ReportScopeAdapter implements ReportScopePort {
  constructor(private readonly scope: ScopeService) {}

  visibleMemberIds(empresaId: string, memberId: string, moduleKey: string) {
    return this.scope.visibleMemberIds(empresaId, memberId, moduleKey);
  }
}
