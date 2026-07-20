import { Cargo } from "../../../domain/entities/cargo.entity";
import { DeleteRoleUseCase } from "../delete-role.use-case";
import {
  CargoNaoEncontradoError,
  CargoProtegidoError,
} from "../../../domain/errors/roles.errors";
import { DEFAULT_CARGO_MODULOS } from "../../../domain/services/permissions";
import { EMPRESA_ID, FakeCargoRepository, seedCargos } from "./fakes";

function makeSut() {
  const cargos = new FakeCargoRepository();
  const seed = seedCargos(cargos);
  const sut = new DeleteRoleUseCase(cargos);
  return { sut, cargos, ...seed };
}

describe("DeleteRoleUseCase", () => {
  it("bloqueia a exclusão de cargos de sistema", async () => {
    const { sut, cargos, admin, gestor, profissional } = makeSut();

    for (const cargo of [admin, gestor, profissional]) {
      await expect(
        sut.execute({ empresaId: EMPRESA_ID, id: cargo.id }),
      ).rejects.toBeInstanceOf(CargoProtegidoError);
    }
    expect(cargos.cargos).toHaveLength(4); // nada foi excluído
  });

  it("bloqueia a exclusão de cargo marcado como não removível", async () => {
    const { sut, cargos } = makeSut();
    cargos.cargos.push(
      new Cargo(
        "cargo-travado",
        EMPRESA_ID,
        undefined,
        "Travado",
        DEFAULT_CARGO_MODULOS.profissional,
        false,
        true,
        false, // removivel=false
      ),
    );

    await expect(
      sut.execute({ empresaId: EMPRESA_ID, id: "cargo-travado" }),
    ).rejects.toBeInstanceOf(CargoProtegidoError);
  });

  it("exclui cargo custom e realoca os membros para o cargo profissional", async () => {
    const { sut, cargos, custom, profissional, admin } = makeSut();
    cargos.membros.push(
      { id: "m1", empresaId: EMPRESA_ID, cargoId: custom.id },
      { id: "m2", empresaId: EMPRESA_ID, cargoId: custom.id },
      { id: "m3", empresaId: EMPRESA_ID, cargoId: admin.id }, // não deve ser tocado
    );

    const out = await sut.execute({ empresaId: EMPRESA_ID, id: custom.id });

    expect(out).toEqual({ ok: true, realocadosParaCargoId: profissional.id });
    expect(cargos.cargos.find((c) => c.id === custom.id)).toBeUndefined();
    expect(cargos.membros.find((m) => m.id === "m1")?.cargoId).toBe(profissional.id);
    expect(cargos.membros.find((m) => m.id === "m2")?.cargoId).toBe(profissional.id);
    expect(cargos.membros.find((m) => m.id === "m3")?.cargoId).toBe(admin.id);
  });

  it("rejeita cargo inexistente (ou de outra empresa)", async () => {
    const { sut, custom } = makeSut();

    await expect(
      sut.execute({ empresaId: EMPRESA_ID, id: "nao-existe" }),
    ).rejects.toBeInstanceOf(CargoNaoEncontradoError);
    await expect(
      sut.execute({ empresaId: "outra-empresa", id: custom.id }),
    ).rejects.toBeInstanceOf(CargoNaoEncontradoError);
  });
});
