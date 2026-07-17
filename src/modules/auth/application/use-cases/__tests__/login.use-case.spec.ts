import { LoginUseCase } from "../login.use-case";
import { SignUpCompanyUseCase } from "../sign-up-company.use-case";
import {
  CredenciaisInvalidasError,
  MembroInativoError,
} from "../../../domain/errors/auth.errors";
import { makeFakes } from "./fakes";

const SIGNUP = {
  empresaNome: "Agência Aurora",
  ownerNome: "Marina Prado",
  email: "marina@aurora.com",
  senha: "senha-forte-123",
  appUrl: "http://localhost:5173",
};

function makeSut() {
  const fakes = makeFakes();
  const signup = new SignUpCompanyUseCase(
    fakes.users,
    fakes.empresas,
    fakes.hasher,
    fakes.tokens,
    fakes.roles,
    fakes.mailer,
  );
  const sut = new LoginUseCase(
    fakes.users,
    fakes.members,
    fakes.empresas,
    fakes.hasher,
    fakes.tokens,
    fakes.roles,
  );
  return { sut, signup, ...fakes };
}

describe("LoginUseCase", () => {
  it("autentica com e-mail e senha e devolve a sessão da empresa", async () => {
    const { sut, signup } = makeSut();
    await signup.execute(SIGNUP);

    const result = await sut.execute({ email: "MARINA@aurora.com", senha: SIGNUP.senha });

    expect(result.user.email).toBe("marina@aurora.com"); // e-mail normalizado
    expect(result.user.role).toBe("admin");
    expect(result.user.empresa.nome).toBe("Agência Aurora");
    expect(result.user.empresas).toHaveLength(1);
    expect(result.token).toContain(result.user.id);
  });

  it("lista todas as empresas do usuário e ativa a escolhida", async () => {
    const { sut, signup } = makeSut();
    await signup.execute(SIGNUP);
    const segunda = await signup.execute({ ...SIGNUP, empresaNome: "Aurora Filial" });

    const result = await sut.execute({
      email: SIGNUP.email,
      senha: SIGNUP.senha,
      empresaId: segunda.user.empresa.id,
    });

    expect(result.user.empresa.nome).toBe("Aurora Filial");
    expect(result.user.empresas.map((e) => e.nome).sort()).toEqual([
      "Agência Aurora",
      "Aurora Filial",
    ]);
  });

  it("rejeita senha incorreta e e-mail desconhecido com o MESMO erro (sem vazar qual falhou)", async () => {
    const { sut, signup } = makeSut();
    await signup.execute(SIGNUP);

    await expect(
      sut.execute({ email: SIGNUP.email, senha: "errada-12345" }),
    ).rejects.toBeInstanceOf(CredenciaisInvalidasError);
    await expect(
      sut.execute({ email: "ninguem@aurora.com", senha: SIGNUP.senha }),
    ).rejects.toBeInstanceOf(CredenciaisInvalidasError);
  });

  it("rejeita membro inativo", async () => {
    const { sut, signup, members } = makeSut();
    await signup.execute(SIGNUP);
    members.members[0].ativo = false;

    await expect(sut.execute({ email: SIGNUP.email, senha: SIGNUP.senha })).rejects.toBeInstanceOf(
      MembroInativoError,
    );
  });
});
