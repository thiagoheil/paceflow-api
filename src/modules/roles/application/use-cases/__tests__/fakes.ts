/**
 * Fakes em memória para testes de use case — sem mock de framework,
 * sem Nest, sem Prisma: só as interfaces (ports) do domínio.
 */
import { Cargo } from "../../../domain/entities/cargo.entity";
import { DEFAULT_CARGO_MODULOS } from "../../../domain/services/permissions";
import type { CargoComContagem, CargoRepositoryPort } from "../../../domain/ports";

export interface FakeMembro {
  id: string;
  empresaId: string;
  cargoId: string;
}

export class FakeCargoRepository implements CargoRepositoryPort {
  cargos: Cargo[] = [];
  membros: FakeMembro[] = [];

  async listByEmpresa(empresaId: string): Promise<CargoComContagem[]> {
    return this.cargos
      .filter((c) => c.empresaId === empresaId)
      .map((cargo) => ({
        cargo,
        membros: this.membros.filter((m) => m.empresaId === empresaId && m.cargoId === cargo.id)
          .length,
      }));
  }

  async findById(empresaId: string, id: string): Promise<Cargo | null> {
    return this.cargos.find((c) => c.id === id && c.empresaId === empresaId) ?? null;
  }

  async findByChave(empresaId: string, chave: string): Promise<Cargo | null> {
    return this.cargos.find((c) => c.chave === chave && c.empresaId === empresaId) ?? null;
  }

  async countMembros(empresaId: string, cargoId: string): Promise<number> {
    return this.membros.filter((m) => m.empresaId === empresaId && m.cargoId === cargoId).length;
  }

  async create(cargo: Cargo): Promise<void> {
    this.cargos.push(cargo);
  }

  async update(cargo: Cargo): Promise<void> {
    const idx = this.cargos.findIndex(
      (c) => c.id === cargo.id && c.empresaId === cargo.empresaId,
    );
    if (idx >= 0) this.cargos[idx] = cargo;
  }

  async deleteReassigningMembers(
    empresaId: string,
    cargoId: string,
    cargoDestinoId: string,
  ): Promise<void> {
    for (const membro of this.membros) {
      if (membro.empresaId === empresaId && membro.cargoId === cargoId) {
        membro.cargoId = cargoDestinoId;
      }
    }
    this.cargos = this.cargos.filter((c) => !(c.id === cargoId && c.empresaId === empresaId));
  }
}

export const EMPRESA_ID = "empresa-1";

/** Semeia os cargos padrão de sistema + um cargo custom, como após o signup. */
export function seedCargos(repo: FakeCargoRepository) {
  const admin = new Cargo(
    "cargo-admin",
    EMPRESA_ID,
    "admin",
    "Admin",
    DEFAULT_CARGO_MODULOS.admin,
    true,
    true,
    false,
  );
  const gestor = new Cargo(
    "cargo-gestor",
    EMPRESA_ID,
    "gestor",
    "Gestor",
    DEFAULT_CARGO_MODULOS.gestor,
    true,
    true,
    false,
  );
  const profissional = new Cargo(
    "cargo-profissional",
    EMPRESA_ID,
    "profissional",
    "Profissional",
    DEFAULT_CARGO_MODULOS.profissional,
    true,
    true,
    false,
  );
  const custom = new Cargo(
    "cargo-custom",
    EMPRESA_ID,
    undefined,
    "Designer",
    DEFAULT_CARGO_MODULOS.profissional,
    false,
    true,
    true,
  );
  repo.cargos.push(admin, gestor, profissional, custom);
  return { admin, gestor, profissional, custom };
}
