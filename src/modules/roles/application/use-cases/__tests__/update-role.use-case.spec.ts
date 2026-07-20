import { UpdateRoleUseCase } from "../update-role.use-case";
import {
  CargoAdminImutavelError,
  CargoNaoDesativavelError,
  CargoNaoEncontradoError,
  ModulosInvalidosError,
} from "../../../domain/errors/roles.errors";
import { DEFAULT_CARGO_MODULOS } from "../../../domain/services/permissions";
import { EMPRESA_ID, FakeCargoRepository, seedCargos } from "./fakes";

function makeSut() {
  const cargos = new FakeCargoRepository();
  const seed = seedCargos(cargos);
  const sut = new UpdateRoleUseCase(cargos);
  return { sut, cargos, ...seed };
}

const MODULOS_VALIDOS = {
  dashboard: { ver: true, acoes: [], escopo: "proprio" },
  board: { ver: true, acoes: ["criar", "editar"], escopo: "times", timeIds: ["time-1"] },
};

describe("UpdateRoleUseCase", () => {
  it("atualiza nome, módulos e ativo de um cargo custom", async () => {
    const { sut, custom, cargos } = makeSut();
    cargos.membros.push({ id: "m1", empresaId: EMPRESA_ID, cargoId: custom.id });

    const out = await sut.execute({
      empresaId: EMPRESA_ID,
      id: custom.id,
      nome: "  Designer Sênior  ",
      modulos: MODULOS_VALIDOS,
      ativo: false,
    });

    expect(out.nome).toBe("Designer Sênior"); // trim aplicado no domínio
    expect(out.ativo).toBe(false);
    expect(out.modulos.board.timeIds).toEqual(["time-1"]);
    expect(out.membros).toBe(1);
  });

  it("bloqueia a edição dos MÓDULOS do cargo admin (imutável)", async () => {
    const { sut, admin } = makeSut();

    await expect(
      sut.execute({ empresaId: EMPRESA_ID, id: admin.id, modulos: MODULOS_VALIDOS }),
    ).rejects.toBeInstanceOf(CargoAdminImutavelError);
    expect(admin.modulos).toEqual(DEFAULT_CARGO_MODULOS.admin); // intacto
  });

  it("permite renomear o cargo admin (só os módulos são imutáveis)", async () => {
    const { sut, admin } = makeSut();

    const out = await sut.execute({ empresaId: EMPRESA_ID, id: admin.id, nome: "Administrador" });

    expect(out.nome).toBe("Administrador");
  });

  it("não permite desativar os cargos admin e profissional", async () => {
    const { sut, admin, profissional } = makeSut();

    await expect(
      sut.execute({ empresaId: EMPRESA_ID, id: admin.id, ativo: false }),
    ).rejects.toBeInstanceOf(CargoNaoDesativavelError);
    await expect(
      sut.execute({ empresaId: EMPRESA_ID, id: profissional.id, ativo: false }),
    ).rejects.toBeInstanceOf(CargoNaoDesativavelError);
    expect(admin.ativo).toBe(true);
    expect(profissional.ativo).toBe(true);
  });

  it("permite desativar o cargo gestor (só admin/profissional são protegidos)", async () => {
    const { sut, gestor } = makeSut();

    const out = await sut.execute({ empresaId: EMPRESA_ID, id: gestor.id, ativo: false });

    expect(out.ativo).toBe(false);
  });

  it("rejeita módulos com shape inválido", async () => {
    const { sut, custom } = makeSut();

    await expect(
      sut.execute({
        empresaId: EMPRESA_ID,
        id: custom.id,
        modulos: { board: { ver: "sim", acoes: [], escopo: "todos" } },
      }),
    ).rejects.toBeInstanceOf(ModulosInvalidosError);
    await expect(
      sut.execute({
        empresaId: EMPRESA_ID,
        id: custom.id,
        modulos: { board: { ver: true, acoes: [], escopo: "galaxia" } },
      }),
    ).rejects.toBeInstanceOf(ModulosInvalidosError);
  });

  it("não enxerga cargo de outra empresa (isolamento de tenant)", async () => {
    const { sut, custom } = makeSut();

    await expect(
      sut.execute({ empresaId: "outra-empresa", id: custom.id, nome: "Hacker" }),
    ).rejects.toBeInstanceOf(CargoNaoEncontradoError);
  });
});
