import { UseCase } from "../../../../shared/domain/use-case";
import { SessaoInvalidaError, MembroInativoError } from "../../domain/errors/auth.errors";
import type {
  EmpresaRepositoryPort,
  MemberRepositoryPort,
  RolePermissionsPort,
} from "../../domain/ports";
import { SessionUserOutput } from "../dtos/session-user.output";
import { buildSessionUser } from "./build-session-user";

export interface GetSessionInput {
  userId: string;
  empresaId: string;
  memberId: string;
}

/** Boot do app / refresh: reconstrói o SessionUser a partir do token. */
export class GetSessionUseCase implements UseCase<GetSessionInput, SessionUserOutput> {
  constructor(
    private readonly members: MemberRepositoryPort,
    private readonly empresas: EmpresaRepositoryPort,
    private readonly rolePermissions: RolePermissionsPort,
  ) {}

  async execute(input: GetSessionInput): Promise<SessionUserOutput> {
    const member = await this.members.findById(input.empresaId, input.memberId);
    if (!member || member.userId !== input.userId) throw new SessaoInvalidaError();
    if (!member.podeAutenticar) throw new MembroInativoError();

    const empresa = await this.empresas.findById(input.empresaId);
    if (!empresa) throw new SessaoInvalidaError();

    const vinculos = (await this.members.findByUserId(input.userId)).filter(
      (m) => m.podeAutenticar,
    );
    const empresasResumo = await Promise.all(
      vinculos.map(async (v) => {
        const e = await this.empresas.findById(v.empresaId);
        return { id: v.empresaId, nome: e?.nome ?? "—" };
      }),
    );

    return buildSessionUser({
      member,
      empresa,
      empresas: empresasResumo,
      rolePermissions: this.rolePermissions,
    });
  }
}
