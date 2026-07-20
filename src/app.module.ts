import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { PrismaModule } from "./shared/infrastructure/prisma/prisma.module";
import { SharedModule } from "./shared/shared.module";
import { AuthModule } from "./modules/auth/presentation/auth.module";
import { ClientsModule } from "./modules/clients/presentation/clients.module";
import { RolesModule } from "./modules/roles/presentation/roles.module";
import { PeopleModule } from "./modules/people/presentation/people.module";
import { OrgModule } from "./modules/org/presentation/org.module";
import { CatalogsModule } from "./modules/catalogs/presentation/catalogs.module";
import { BoardsModule } from "./modules/boards/presentation/boards.module";
import { SessionsModule } from "./modules/sessions/presentation/sessions.module";
import { ReportsModule } from "./modules/reports/presentation/reports.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    SharedModule,
    AuthModule,
    ClientsModule,
    RolesModule,
    PeopleModule,
    OrgModule,
    CatalogsModule,
    BoardsModule,
    SessionsModule,
    ReportsModule,
  ],
})
export class AppModule {}
