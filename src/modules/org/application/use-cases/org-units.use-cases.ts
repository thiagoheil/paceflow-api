import { randomUUID } from "node:crypto";
import { ValidationError } from "../../../../shared/domain/domain-error";
import { UseCase } from "../../../../shared/domain/use-case";
import {
  CicloOrganogramaError,
  MembroNaoEncontradoError,
  TimeNaoEncontradoError,
  UnidadeComFilhosError,
  UnidadeNaoEncontradaError,
} from "../../domain/errors/org.errors";
import type {
  OrgLookupPort,
  UnidadeOrganizacional,
  UnidadeRepositoryPort,
} from "../../domain/ports";

/** Use cases do organograma dinâmico (Cadastro de Organização). */

export interface UnidadeNode extends UnidadeOrganizacional {
  filhos: UnidadeNode[];
}

/** Monta a árvore a partir da lista plana (raízes = parentId null). */
export function montarArvore(unidades: UnidadeOrganizacional[]): UnidadeNode[] {
  const nodes = new Map<string, UnidadeNode>(
    unidades.map((u) => [u.id, { ...u, filhos: [] }]),
  );
  const raizes: UnidadeNode[] = [];
  for (const node of nodes.values()) {
    const pai = node.parentId ? nodes.get(node.parentId) : undefined;
    if (pai) pai.filhos.push(node);
    else raizes.push(node);
  }
  const ordenar = (lista: UnidadeNode[]) => {
    lista.sort((a, b) => a.ordem - b.ordem || a.nome.localeCompare(b.nome));
    lista.forEach((n) => ordenar(n.filhos));
  };
  ordenar(raizes);
  return raizes;
}

export class ListOrgUnitsUseCase implements UseCase<{ empresaId: string }, UnidadeNode[]> {
  constructor(private readonly unidades: UnidadeRepositoryPort) {}

  async execute(input: { empresaId: string }): Promise<UnidadeNode[]> {
    return montarArvore(await this.unidades.listByEmpresa(input.empresaId));
  }
}

export interface CreateOrgUnitInput {
  empresaId: string;
  nome: string;
  parentId?: string;
  tipo?: string;
  ordem?: number;
  timeId?: string;
}

export class CreateOrgUnitUseCase implements UseCase<CreateOrgUnitInput, UnidadeOrganizacional> {
  constructor(
    private readonly unidades: UnidadeRepositoryPort,
    private readonly lookup: OrgLookupPort,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async execute(input: CreateOrgUnitInput): Promise<UnidadeOrganizacional> {
    const nome = input.nome?.trim();
    if (!nome) throw new ValidationError("O nome da unidade é obrigatório.", "NOME_OBRIGATORIO");

    if (input.parentId) {
      const pai = await this.unidades.findById(input.empresaId, input.parentId);
      if (!pai) throw new UnidadeNaoEncontradaError();
    }
    if (input.timeId && !(await this.lookup.timeExiste(input.empresaId, input.timeId))) {
      throw new TimeNaoEncontradoError();
    }

    const unidade: UnidadeOrganizacional = {
      id: randomUUID(),
      empresaId: input.empresaId,
      parentId: input.parentId,
      nome,
      tipo: input.tipo?.trim() || undefined,
      ordem: input.ordem ?? 0,
      timeId: input.timeId,
      responsaveis: [],
      criadoEm: this.now(),
    };
    await this.unidades.create(unidade);
    return unidade;
  }
}

export interface UpdateOrgUnitInput {
  empresaId: string;
  id: string;
  nome?: string;
  tipo?: string | null;
  ordem?: number;
  /** null move para a raiz */
  parentId?: string | null;
  timeId?: string | null;
}

export class UpdateOrgUnitUseCase implements UseCase<UpdateOrgUnitInput, UnidadeOrganizacional> {
  constructor(
    private readonly unidades: UnidadeRepositoryPort,
    private readonly lookup: OrgLookupPort,
  ) {}

  async execute(input: UpdateOrgUnitInput): Promise<UnidadeOrganizacional> {
    const unidade = await this.unidades.findById(input.empresaId, input.id);
    if (!unidade) throw new UnidadeNaoEncontradaError();

    if (input.nome !== undefined) {
      const nome = input.nome.trim();
      if (!nome) throw new ValidationError("O nome da unidade é obrigatório.", "NOME_OBRIGATORIO");
      unidade.nome = nome;
    }
    if (input.tipo !== undefined) unidade.tipo = input.tipo?.trim() || undefined;
    if (input.ordem !== undefined) unidade.ordem = input.ordem;

    if (input.parentId !== undefined) {
      if (input.parentId === unidade.id) throw new CicloOrganogramaError();
      if (input.parentId) {
        const todas = await this.unidades.listByEmpresa(input.empresaId);
        if (!todas.some((u) => u.id === input.parentId)) throw new UnidadeNaoEncontradaError();
        // O novo pai não pode ser descendente da unidade movida
        const filhosPorPai = new Map<string, string[]>();
        for (const u of todas) {
          if (!u.parentId) continue;
          const lista = filhosPorPai.get(u.parentId) ?? [];
          lista.push(u.id);
          filhosPorPai.set(u.parentId, lista);
        }
        const fila = [...(filhosPorPai.get(unidade.id) ?? [])];
        while (fila.length > 0) {
          const atual = fila.pop()!;
          if (atual === input.parentId) throw new CicloOrganogramaError();
          fila.push(...(filhosPorPai.get(atual) ?? []));
        }
      }
      unidade.parentId = input.parentId ?? undefined;
    }

    if (input.timeId !== undefined) {
      if (input.timeId && !(await this.lookup.timeExiste(input.empresaId, input.timeId))) {
        throw new TimeNaoEncontradoError();
      }
      unidade.timeId = input.timeId ?? undefined;
    }

    await this.unidades.update(unidade);
    return unidade;
  }
}

export class DeleteOrgUnitUseCase implements UseCase<{ empresaId: string; id: string }, { ok: true }> {
  constructor(private readonly unidades: UnidadeRepositoryPort) {}

  async execute(input: { empresaId: string; id: string }): Promise<{ ok: true }> {
    const unidade = await this.unidades.findById(input.empresaId, input.id);
    if (!unidade) throw new UnidadeNaoEncontradaError();
    if ((await this.unidades.countFilhos(input.empresaId, input.id)) > 0) {
      throw new UnidadeComFilhosError();
    }
    await this.unidades.delete(input.empresaId, input.id);
    return { ok: true };
  }
}

export interface SetUnidadeResponsaveisInput {
  empresaId: string;
  unidadeId: string;
  memberIds: string[];
}

export class SetUnidadeResponsaveisUseCase implements UseCase<
  SetUnidadeResponsaveisInput,
  UnidadeOrganizacional
> {
  constructor(
    private readonly unidades: UnidadeRepositoryPort,
    private readonly lookup: OrgLookupPort,
  ) {}

  async execute(input: SetUnidadeResponsaveisInput): Promise<UnidadeOrganizacional> {
    const unidade = await this.unidades.findById(input.empresaId, input.unidadeId);
    if (!unidade) throw new UnidadeNaoEncontradaError();

    const ids = [...new Set(input.memberIds)];
    if (ids.length > 0 && !(await this.lookup.membrosExistem(input.empresaId, ids))) {
      throw new MembroNaoEncontradoError();
    }
    await this.unidades.setResponsaveis(input.empresaId, input.unidadeId, ids);
    return (await this.unidades.findById(input.empresaId, input.unidadeId))!;
  }
}
