/**
 * Permissões granulares por cargo — regra de negócio pura, compartilhada por
 * todos os módulos (o RBAC atravessa o sistema inteiro).
 * permissão = "<modulo>.<acao>"; escopoProprio = módulos com escopo "proprio".
 */

export type EscopoDados = "todos" | "proprio" | "times" | "usuarios";

export interface ModuloAcesso {
  ver: boolean;
  acoes: string[];
  escopo: EscopoDados;
  timeIds?: string[];
  membroIds?: string[];
}

export type CargoModulos = Record<string, ModuloAcesso>;

export function flattenPermissions(modulos: CargoModulos): string[] {
  const out: string[] = [];
  for (const [mod, acesso] of Object.entries(modulos)) {
    if (!acesso.ver) continue;
    out.push(`${mod}.ver`);
    for (const acao of acesso.acoes) out.push(`${mod}.${acao}`);
  }
  return out;
}

export function ownScopeModules(modulos: CargoModulos): string[] {
  return Object.entries(modulos)
    .filter(([, m]) => m.ver && m.escopo === "proprio")
    .map(([k]) => k);
}

// ---------------------------------------------------------------------------
// Matriz padrão dos cargos de sistema (fonte: accessMatrix do frontend).
// Usada ao criar uma empresa nova; depois o admin pode customizar.
// ---------------------------------------------------------------------------

const CRUD = ["criar", "editar", "excluir"];
const mk = (ver: boolean, acoes: string[] = [], escopo: EscopoDados = "todos"): ModuloAcesso => ({
  ver,
  acoes,
  escopo,
});

export const DEFAULT_CARGO_MODULOS: Record<"admin" | "gestor" | "colaborador", CargoModulos> = {
  admin: {
    dashboard: mk(true),
    board: mk(true, [...CRUD, "criarTemplate"]),
    calendario: mk(true, CRUD),
    timer: mk(true, ["usar"]),
    clientes: mk(true, CRUD),
    organizacoes: mk(true, CRUD),
    equipe: mk(true, [...CRUD, "verCusto"]),
    timesheet: mk(true, ["submeter", "aprovar", "faturar"]),
    relatorios: mk(true, ["exportar"]),
    financeiro: mk(true, CRUD),
    notificacoes: mk(true, ["marcar"]),
    config: mk(true, ["editar"]),
  },
  gestor: {
    dashboard: mk(true),
    board: mk(true, [...CRUD, "criarTemplate"]),
    calendario: mk(true, CRUD),
    timer: mk(true, ["usar"]),
    clientes: mk(true, CRUD),
    organizacoes: mk(true, CRUD),
    equipe: mk(true), // só leitura, sem verCusto
    timesheet: mk(true, ["aprovar"]),
    relatorios: mk(true, ["exportar"]),
    financeiro: mk(true, CRUD),
    notificacoes: mk(true, ["marcar"]),
  },
  colaborador: {
    dashboard: mk(true, [], "proprio"),
    board: mk(true, ["criar", "editar"], "proprio"),
    calendario: mk(true, ["criar", "editar"], "proprio"),
    timer: mk(true, ["usar"], "proprio"),
    clientes: mk(true),
    organizacoes: mk(true),
    timesheet: mk(true, ["submeter"], "proprio"),
    relatorios: mk(true),
    notificacoes: mk(true, ["marcar"], "proprio"),
  },
};
