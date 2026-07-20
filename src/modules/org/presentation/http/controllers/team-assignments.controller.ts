import { Body, Controller, Get, Param, Patch, Put, UseGuards } from "@nestjs/common";
import { PermissionGuard } from "../../../../../shared/presentation/permissions/permission.guard";
import { RequirePermission } from "../../../../../shared/presentation/permissions/require-permission.decorator";
import { JwtAuthGuard } from "../../../../auth/presentation/http/guards/jwt-auth.guard";
import { CurrentSession } from "../../../../auth/presentation/http/decorators/current-session.decorator";
import type { SessionTokenPayload } from "../../../../auth/domain/ports";
import {
  GetMemberTeamsUseCase,
  GetTimeResponsaveisUseCase,
  SetMemberModalidadeUseCase,
  SetMemberTeamsUseCase,
  SetTimeResponsaveisUseCase,
} from "../../../application/use-cases/equipes.use-cases";
import { SetMemberTeamsDto, SetModalidadeDto, SetResponsaveisDto } from "../dtos/org.dtos";

/** Multi-equipe do profissional + responsáveis do time + modalidade. */
@Controller()
@UseGuards(JwtAuthGuard, PermissionGuard)
export class TeamAssignmentsController {
  constructor(
    private readonly getTeams: GetMemberTeamsUseCase,
    private readonly setTeams: SetMemberTeamsUseCase,
    private readonly getResponsaveis: GetTimeResponsaveisUseCase,
    private readonly setResponsaveis: SetTimeResponsaveisUseCase,
    private readonly setModalidade: SetMemberModalidadeUseCase,
  ) {}

  @Get("members/:memberId/teams")
  @RequirePermission("equipe.ver")
  memberTeams(@CurrentSession() session: SessionTokenPayload, @Param("memberId") memberId: string) {
    return this.getTeams.execute({ empresaId: session.empresaId, memberId });
  }

  @Put("members/:memberId/teams")
  @RequirePermission("equipe.editar")
  setMemberTeams(
    @CurrentSession() session: SessionTokenPayload,
    @Param("memberId") memberId: string,
    @Body() dto: SetMemberTeamsDto,
  ) {
    return this.setTeams.execute({
      empresaId: session.empresaId,
      memberId,
      principalTimeId: dto.principalTimeId ?? null,
      adicionaisTimeIds: dto.adicionaisTimeIds ?? [],
    });
  }

  @Get("teams/:timeId/responsibles")
  @RequirePermission("equipe.ver")
  teamResponsibles(@CurrentSession() session: SessionTokenPayload, @Param("timeId") timeId: string) {
    return this.getResponsaveis.execute({ empresaId: session.empresaId, timeId });
  }

  @Put("teams/:timeId/responsibles")
  @RequirePermission("equipe.editar")
  setTeamResponsibles(
    @CurrentSession() session: SessionTokenPayload,
    @Param("timeId") timeId: string,
    @Body() dto: SetResponsaveisDto,
  ) {
    return this.setResponsaveis.execute({
      empresaId: session.empresaId,
      timeId,
      memberIds: dto.memberIds,
    });
  }

  @Patch("members/:memberId/modality")
  @RequirePermission("equipe.editar")
  modality(
    @CurrentSession() session: SessionTokenPayload,
    @Param("memberId") memberId: string,
    @Body() dto: SetModalidadeDto,
  ) {
    return this.setModalidade.execute({
      empresaId: session.empresaId,
      memberId,
      modalidade: dto.modalidade ?? null,
    });
  }
}
