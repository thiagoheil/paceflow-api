import { SignUpCompanyUseCase } from "../sign-up-company.use-case";
import { EmailEmUsoError, SenhaFracaError } from "../../../domain/errors/auth.errors";
import { ValidationError } from "../../../../../shared/domain/domain-error";
import { makeFakes } from "./fakes";

const INPUT = {
  empresaNome: "Agência Aurora",
  cnpj: "12.345.678/0001-90",
  ownerNome: "Marina Prado",
  email: "marina@aurora.com",
  senha: "senha-forte-123",
  appUrl: "http://localhost:5173",
};

function makeSut() {
  const fakes = makeFakes();
  const sut = new SignUpCompanyUseCase(
    fakes.users,
    fakes.empresas,
    fakes.hasher,
    fakes.tokens,
    fakes.roles,
    fakes.mailer,
    () => new Date("2026-07-16T12:00:00Z"),
  );
  return { sut, ...fakes };
}

describe("SignUpCompanyUseCase", () => {
  it("cria identidade, empresa em trial, cargos padrão e owner admin ativo", async () => {
    const { sut, users, empresas, members, mailer } = makeSut();

    const result = await sut.execute(INPUT);

    // identidade global com senha hasheada (nunca em texto puro)
    expect(users.users).toHaveLength(1);
    expect(users.users[0].senhaHash).toBe("hashed:senha-forte-123");

    // empresa em trial de 14 dias no plano free
    const empresa = empresas.empresas[0];
    expect(empresa.status).toBe("trial");
    expect(empresa.planoId).toBe("free");
    expect(empresa.trialFim).toEqual(new Date("2026-07-30T12:00:00Z"));

    // owner nasce ativo (não passa pelo ciclo de convite) com cargo admin
    const owner = members.members[0];
    expect(owner.status).toBe("ativo");
    expect(empresa.ownerId).toBe(owner.id);
    const cargoAdmin = empresas.cargos.find((c) => c.chave === "admin");
    expect(owner.cargoId).toBe(cargoAdmin?.id);

    // sessão devolvida com permissões resolvidas pelo servidor
    expect(result.token).toContain(owner.id);
    expect(result.user.role).toBe("admin");
    expect(result.user.permissions).toContain("timesheet.faturar");
    expect(result.user.empresa.nome).toBe("Agência Aurora");

    // e-mail de boas-vindas templated
    expect(mailer.sent).toEqual([
      {
        to: "marina@aurora.com",
        template: {
          kind: "welcome",
          params: {
            nome: "Marina Prado",
            empresaNome: "Agência Aurora",
            appUrl: "http://localhost:5173",
          },
        },
      },
    ]);
  });

  it("reusa a identidade existente quando a senha confere (segunda empresa)", async () => {
    const { sut, users } = makeSut();
    await sut.execute(INPUT);

    await sut.execute({ ...INPUT, empresaNome: "Aurora Filial" });

    expect(users.users).toHaveLength(1); // mesma identidade, duas empresas
  });

  it("rejeita quando o e-mail já tem conta e a senha não confere", async () => {
    const { sut } = makeSut();
    await sut.execute(INPUT);

    await expect(
      sut.execute({ ...INPUT, empresaNome: "Outra", senha: "senha-errada-999" }),
    ).rejects.toBeInstanceOf(EmailEmUsoError);
  });

  it("rejeita senha fraca e e-mail inválido", async () => {
    const { sut } = makeSut();
    await expect(sut.execute({ ...INPUT, senha: "curta" })).rejects.toBeInstanceOf(SenhaFracaError);
    await expect(sut.execute({ ...INPUT, email: "sem-arroba" })).rejects.toBeInstanceOf(
      ValidationError,
    );
  });
});
