import { Module } from "@nestjs/common";
import { PermissionGuard } from "../../../shared/presentation/permissions/permission.guard";
import { AuthModule } from "../../auth/presentation/auth.module";
import {
  CAMPO_PERSONALIZADO_REPOSITORY,
  PESSOA_REPOSITORY,
  RECURSO_REPOSITORY,
  type CampoPersonalizadoRepositoryPort,
  type PessoaRepositoryPort,
  type RecursoRepositoryPort,
} from "../domain/ports";
import {
  CreatePessoaUseCase,
  DeletePessoaUseCase,
  GetPessoaUseCase,
  ListPessoasUseCase,
  UpdatePessoaUseCase,
} from "../application/use-cases/pessoas.use-cases";
import {
  CreateCampoUseCase,
  DeleteCampoUseCase,
  ListCamposUseCase,
  UpdateCampoUseCase,
} from "../application/use-cases/campos.use-cases";
import {
  CreateRecursoUseCase,
  DeleteRecursoUseCase,
  ListRecursosUseCase,
  UpdateRecursoUseCase,
} from "../application/use-cases/recursos.use-cases";
import {
  CampoPersonalizadoPrismaRepository,
  PessoaPrismaRepository,
  RecursoPrismaRepository,
} from "../infrastructure/persistence/prisma/people.prisma.repositories";
import { PeopleController } from "./http/controllers/people.controller";
import { CustomFieldsController } from "./http/controllers/custom-fields.controller";
import { ResourcesController } from "./http/controllers/resources.controller";

/**
 * Módulo de Cadastros de pessoas: Pessoa (com campos dinâmicos), definições
 * de campos e Recursos. Composição no padrão dos demais módulos.
 */
@Module({
  imports: [AuthModule],
  controllers: [PeopleController, CustomFieldsController, ResourcesController],
  providers: [
    PermissionGuard,
    // Ports → Adapters
    { provide: PESSOA_REPOSITORY, useClass: PessoaPrismaRepository },
    { provide: CAMPO_PERSONALIZADO_REPOSITORY, useClass: CampoPersonalizadoPrismaRepository },
    { provide: RECURSO_REPOSITORY, useClass: RecursoPrismaRepository },
    // Use cases
    {
      provide: ListPessoasUseCase,
      inject: [PESSOA_REPOSITORY],
      useFactory: (pessoas: PessoaRepositoryPort) => new ListPessoasUseCase(pessoas),
    },
    {
      provide: GetPessoaUseCase,
      inject: [PESSOA_REPOSITORY],
      useFactory: (pessoas: PessoaRepositoryPort) => new GetPessoaUseCase(pessoas),
    },
    {
      provide: CreatePessoaUseCase,
      inject: [PESSOA_REPOSITORY, CAMPO_PERSONALIZADO_REPOSITORY],
      useFactory: (pessoas: PessoaRepositoryPort, campos: CampoPersonalizadoRepositoryPort) =>
        new CreatePessoaUseCase(pessoas, campos),
    },
    {
      provide: UpdatePessoaUseCase,
      inject: [PESSOA_REPOSITORY, CAMPO_PERSONALIZADO_REPOSITORY],
      useFactory: (pessoas: PessoaRepositoryPort, campos: CampoPersonalizadoRepositoryPort) =>
        new UpdatePessoaUseCase(pessoas, campos),
    },
    {
      provide: DeletePessoaUseCase,
      inject: [PESSOA_REPOSITORY],
      useFactory: (pessoas: PessoaRepositoryPort) => new DeletePessoaUseCase(pessoas),
    },
    {
      provide: ListCamposUseCase,
      inject: [CAMPO_PERSONALIZADO_REPOSITORY],
      useFactory: (campos: CampoPersonalizadoRepositoryPort) => new ListCamposUseCase(campos),
    },
    {
      provide: CreateCampoUseCase,
      inject: [CAMPO_PERSONALIZADO_REPOSITORY],
      useFactory: (campos: CampoPersonalizadoRepositoryPort) => new CreateCampoUseCase(campos),
    },
    {
      provide: UpdateCampoUseCase,
      inject: [CAMPO_PERSONALIZADO_REPOSITORY],
      useFactory: (campos: CampoPersonalizadoRepositoryPort) => new UpdateCampoUseCase(campos),
    },
    {
      provide: DeleteCampoUseCase,
      inject: [CAMPO_PERSONALIZADO_REPOSITORY],
      useFactory: (campos: CampoPersonalizadoRepositoryPort) => new DeleteCampoUseCase(campos),
    },
    {
      provide: ListRecursosUseCase,
      inject: [RECURSO_REPOSITORY],
      useFactory: (recursos: RecursoRepositoryPort) => new ListRecursosUseCase(recursos),
    },
    {
      provide: CreateRecursoUseCase,
      inject: [RECURSO_REPOSITORY, PESSOA_REPOSITORY],
      useFactory: (recursos: RecursoRepositoryPort, pessoas: PessoaRepositoryPort) =>
        new CreateRecursoUseCase(recursos, pessoas),
    },
    {
      provide: UpdateRecursoUseCase,
      inject: [RECURSO_REPOSITORY],
      useFactory: (recursos: RecursoRepositoryPort) => new UpdateRecursoUseCase(recursos),
    },
    {
      provide: DeleteRecursoUseCase,
      inject: [RECURSO_REPOSITORY],
      useFactory: (recursos: RecursoRepositoryPort) => new DeleteRecursoUseCase(recursos),
    },
  ],
})
export class PeopleModule {}
