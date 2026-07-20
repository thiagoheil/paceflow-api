import { Module } from "@nestjs/common";
import { PermissionGuard } from "../../../shared/presentation/permissions/permission.guard";
import { AuthModule } from "../../auth/presentation/auth.module";
import {
  MEMBER_TEAMS,
  ORG_LOOKUP,
  UNIDADE_REPOSITORY,
  type MemberTeamsPort,
  type OrgLookupPort,
  type UnidadeRepositoryPort,
} from "../domain/ports";
import {
  CreateOrgUnitUseCase,
  DeleteOrgUnitUseCase,
  ListOrgUnitsUseCase,
  SetUnidadeResponsaveisUseCase,
  UpdateOrgUnitUseCase,
} from "../application/use-cases/org-units.use-cases";
import {
  GetMemberTeamsUseCase,
  GetTimeResponsaveisUseCase,
  SetMemberModalidadeUseCase,
  SetMemberTeamsUseCase,
  SetTimeResponsaveisUseCase,
} from "../application/use-cases/equipes.use-cases";
import {
  MemberTeamsPrismaAdapter,
  OrgPrismaLookup,
  UnidadePrismaRepository,
} from "../infrastructure/persistence/prisma/org.prisma.repositories";
import { OrgUnitsController } from "./http/controllers/org-units.controller";
import { TeamAssignmentsController } from "./http/controllers/team-assignments.controller";

/** Organograma dinâmico + responsáveis + multi-equipe do profissional. */
@Module({
  imports: [AuthModule],
  controllers: [OrgUnitsController, TeamAssignmentsController],
  providers: [
    PermissionGuard,
    // Ports → Adapters
    { provide: UNIDADE_REPOSITORY, useClass: UnidadePrismaRepository },
    { provide: MEMBER_TEAMS, useClass: MemberTeamsPrismaAdapter },
    { provide: ORG_LOOKUP, useClass: OrgPrismaLookup },
    // Use cases
    {
      provide: ListOrgUnitsUseCase,
      inject: [UNIDADE_REPOSITORY],
      useFactory: (unidades: UnidadeRepositoryPort) => new ListOrgUnitsUseCase(unidades),
    },
    {
      provide: CreateOrgUnitUseCase,
      inject: [UNIDADE_REPOSITORY, ORG_LOOKUP],
      useFactory: (unidades: UnidadeRepositoryPort, lookup: OrgLookupPort) =>
        new CreateOrgUnitUseCase(unidades, lookup),
    },
    {
      provide: UpdateOrgUnitUseCase,
      inject: [UNIDADE_REPOSITORY, ORG_LOOKUP],
      useFactory: (unidades: UnidadeRepositoryPort, lookup: OrgLookupPort) =>
        new UpdateOrgUnitUseCase(unidades, lookup),
    },
    {
      provide: DeleteOrgUnitUseCase,
      inject: [UNIDADE_REPOSITORY],
      useFactory: (unidades: UnidadeRepositoryPort) => new DeleteOrgUnitUseCase(unidades),
    },
    {
      provide: SetUnidadeResponsaveisUseCase,
      inject: [UNIDADE_REPOSITORY, ORG_LOOKUP],
      useFactory: (unidades: UnidadeRepositoryPort, lookup: OrgLookupPort) =>
        new SetUnidadeResponsaveisUseCase(unidades, lookup),
    },
    {
      provide: GetMemberTeamsUseCase,
      inject: [MEMBER_TEAMS, ORG_LOOKUP],
      useFactory: (equipes: MemberTeamsPort, lookup: OrgLookupPort) =>
        new GetMemberTeamsUseCase(equipes, lookup),
    },
    {
      provide: SetMemberTeamsUseCase,
      inject: [MEMBER_TEAMS, ORG_LOOKUP],
      useFactory: (equipes: MemberTeamsPort, lookup: OrgLookupPort) =>
        new SetMemberTeamsUseCase(equipes, lookup),
    },
    {
      provide: GetTimeResponsaveisUseCase,
      inject: [MEMBER_TEAMS, ORG_LOOKUP],
      useFactory: (equipes: MemberTeamsPort, lookup: OrgLookupPort) =>
        new GetTimeResponsaveisUseCase(equipes, lookup),
    },
    {
      provide: SetTimeResponsaveisUseCase,
      inject: [MEMBER_TEAMS, ORG_LOOKUP],
      useFactory: (equipes: MemberTeamsPort, lookup: OrgLookupPort) =>
        new SetTimeResponsaveisUseCase(equipes, lookup),
    },
    {
      provide: SetMemberModalidadeUseCase,
      inject: [MEMBER_TEAMS, ORG_LOOKUP],
      useFactory: (equipes: MemberTeamsPort, lookup: OrgLookupPort) =>
        new SetMemberModalidadeUseCase(equipes, lookup),
    },
  ],
})
export class OrgModule {}
