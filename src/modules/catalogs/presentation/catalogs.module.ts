import { Module } from "@nestjs/common";
import { PermissionGuard } from "../../../shared/presentation/permissions/permission.guard";
import { AuthModule } from "../../auth/presentation/auth.module";
import {
  CATALOG_LOOKUP,
  LABEL_CATALOG_REPOSITORY,
  TEMPLATE_REPOSITORY,
  type CatalogLookupPort,
  type LabelCatalogRepositoryPort,
  type TemplateRepositoryPort,
} from "../domain/ports";
import {
  CreateLabelUseCase,
  DeleteLabelUseCase,
  ListLabelsUseCase,
  UpdateLabelUseCase,
} from "../application/use-cases/labels.use-cases";
import {
  CreateTemplateUseCase,
  DeleteTemplateUseCase,
  ListTemplatesUseCase,
  UpdateTemplateUseCase,
} from "../application/use-cases/templates.use-cases";
import {
  CatalogPrismaLookup,
  LabelCatalogPrismaRepository,
  TemplatePrismaRepository,
} from "../infrastructure/persistence/prisma/catalogs.prisma.repositories";
import { LabelsController } from "./http/controllers/labels.controller";
import { TemplatesController } from "./http/controllers/templates.controller";

/** Cadastros de Labels (board/cliente) e Templates de card (empresa). */
@Module({
  imports: [AuthModule],
  controllers: [LabelsController, TemplatesController],
  providers: [
    PermissionGuard,
    // Ports → Adapters
    { provide: LABEL_CATALOG_REPOSITORY, useClass: LabelCatalogPrismaRepository },
    { provide: TEMPLATE_REPOSITORY, useClass: TemplatePrismaRepository },
    { provide: CATALOG_LOOKUP, useClass: CatalogPrismaLookup },
    // Use cases
    {
      provide: ListLabelsUseCase,
      inject: [LABEL_CATALOG_REPOSITORY],
      useFactory: (labels: LabelCatalogRepositoryPort) => new ListLabelsUseCase(labels),
    },
    {
      provide: CreateLabelUseCase,
      inject: [LABEL_CATALOG_REPOSITORY, CATALOG_LOOKUP],
      useFactory: (labels: LabelCatalogRepositoryPort, lookup: CatalogLookupPort) =>
        new CreateLabelUseCase(labels, lookup),
    },
    {
      provide: UpdateLabelUseCase,
      inject: [LABEL_CATALOG_REPOSITORY],
      useFactory: (labels: LabelCatalogRepositoryPort) => new UpdateLabelUseCase(labels),
    },
    {
      provide: DeleteLabelUseCase,
      inject: [LABEL_CATALOG_REPOSITORY],
      useFactory: (labels: LabelCatalogRepositoryPort) => new DeleteLabelUseCase(labels),
    },
    {
      provide: ListTemplatesUseCase,
      inject: [TEMPLATE_REPOSITORY],
      useFactory: (templates: TemplateRepositoryPort) => new ListTemplatesUseCase(templates),
    },
    {
      provide: CreateTemplateUseCase,
      inject: [TEMPLATE_REPOSITORY, CATALOG_LOOKUP],
      useFactory: (templates: TemplateRepositoryPort, lookup: CatalogLookupPort) =>
        new CreateTemplateUseCase(templates, lookup),
    },
    {
      provide: UpdateTemplateUseCase,
      inject: [TEMPLATE_REPOSITORY, CATALOG_LOOKUP],
      useFactory: (templates: TemplateRepositoryPort, lookup: CatalogLookupPort) =>
        new UpdateTemplateUseCase(templates, lookup),
    },
    {
      provide: DeleteTemplateUseCase,
      inject: [TEMPLATE_REPOSITORY],
      useFactory: (templates: TemplateRepositoryPort) => new DeleteTemplateUseCase(templates),
    },
  ],
})
export class CatalogsModule {}
