import { Module } from "@nestjs/common";
import { PermissionGuard } from "../../../shared/presentation/permissions/permission.guard";
import { AuthModule } from "../../auth/presentation/auth.module";
import {
  CLIENTE_CONTATO_REPOSITORY,
  CLIENTE_ENDERECO_REPOSITORY,
  CLIENTE_REPOSITORY,
  ORGANIZACAO_LOOKUP,
  type ClienteContatoRepositoryPort,
  type ClienteEnderecoRepositoryPort,
  type ClienteRepositoryPort,
  type OrganizacaoLookupPort,
} from "../domain/ports";
import { ListClientsUseCase } from "../application/use-cases/list-clients.use-case";
import { GetClientUseCase } from "../application/use-cases/get-client.use-case";
import { CreateClientUseCase } from "../application/use-cases/create-client.use-case";
import { UpdateClientUseCase } from "../application/use-cases/update-client.use-case";
import { CloseClientUseCase } from "../application/use-cases/close-client.use-case";
import { DeleteClientUseCase } from "../application/use-cases/delete-client.use-case";
import {
  CreateClientAddressUseCase,
  CreateClientContactUseCase,
  DeleteClientAddressUseCase,
  DeleteClientContactUseCase,
  ListClientAddressesUseCase,
  ListClientContactsUseCase,
  UpdateClientAddressUseCase,
  UpdateClientContactUseCase,
} from "../application/use-cases/contacts-addresses.use-cases";
import { ClientePrismaRepository } from "../infrastructure/persistence/prisma/cliente.prisma.repository";
import { OrganizacaoPrismaLookup } from "../infrastructure/persistence/prisma/organizacao.prisma.lookup";
import {
  ClienteContatoPrismaRepository,
  ClienteEnderecoPrismaRepository,
} from "../infrastructure/persistence/prisma/contato-endereco.prisma.repositories";
import { ClientsController } from "./http/controllers/clients.controller";
import { ClientContactsController } from "./http/controllers/client-contacts.controller";

/**
 * Composição do módulo: liga cada PORT (Symbol) ao seu ADAPTER concreto e
 * instancia os use cases com as dependências invertidas.
 * AuthModule fornece o JwtAuthGuard (e o TOKEN_SERVICE que ele usa).
 */
@Module({
  imports: [AuthModule],
  controllers: [ClientsController, ClientContactsController],
  providers: [
    PermissionGuard,
    // Ports → Adapters
    { provide: CLIENTE_REPOSITORY, useClass: ClientePrismaRepository },
    { provide: ORGANIZACAO_LOOKUP, useClass: OrganizacaoPrismaLookup },
    { provide: CLIENTE_CONTATO_REPOSITORY, useClass: ClienteContatoPrismaRepository },
    { provide: CLIENTE_ENDERECO_REPOSITORY, useClass: ClienteEnderecoPrismaRepository },
    // Use cases (fábricas com ports injetados)
    {
      provide: ListClientsUseCase,
      inject: [CLIENTE_REPOSITORY],
      useFactory: (clientes: ClienteRepositoryPort) => new ListClientsUseCase(clientes),
    },
    {
      provide: GetClientUseCase,
      inject: [CLIENTE_REPOSITORY, ORGANIZACAO_LOOKUP],
      useFactory: (clientes: ClienteRepositoryPort, organizacoes: OrganizacaoLookupPort) =>
        new GetClientUseCase(clientes, organizacoes),
    },
    {
      provide: CreateClientUseCase,
      inject: [CLIENTE_REPOSITORY, ORGANIZACAO_LOOKUP],
      useFactory: (clientes: ClienteRepositoryPort, organizacoes: OrganizacaoLookupPort) =>
        new CreateClientUseCase(clientes, organizacoes),
    },
    {
      provide: UpdateClientUseCase,
      inject: [CLIENTE_REPOSITORY, ORGANIZACAO_LOOKUP],
      useFactory: (clientes: ClienteRepositoryPort, organizacoes: OrganizacaoLookupPort) =>
        new UpdateClientUseCase(clientes, organizacoes),
    },
    {
      provide: CloseClientUseCase,
      inject: [CLIENTE_REPOSITORY],
      useFactory: (clientes: ClienteRepositoryPort) => new CloseClientUseCase(clientes),
    },
    {
      provide: DeleteClientUseCase,
      inject: [CLIENTE_REPOSITORY],
      useFactory: (clientes: ClienteRepositoryPort) => new DeleteClientUseCase(clientes),
    },
    // Contatos e endereços (unificação Organização→Cadastro de Clientes)
    {
      provide: ListClientContactsUseCase,
      inject: [CLIENTE_REPOSITORY, CLIENTE_CONTATO_REPOSITORY],
      useFactory: (clientes: ClienteRepositoryPort, contatos: ClienteContatoRepositoryPort) =>
        new ListClientContactsUseCase(clientes, contatos),
    },
    {
      provide: CreateClientContactUseCase,
      inject: [CLIENTE_REPOSITORY, CLIENTE_CONTATO_REPOSITORY],
      useFactory: (clientes: ClienteRepositoryPort, contatos: ClienteContatoRepositoryPort) =>
        new CreateClientContactUseCase(clientes, contatos),
    },
    {
      provide: UpdateClientContactUseCase,
      inject: [CLIENTE_CONTATO_REPOSITORY],
      useFactory: (contatos: ClienteContatoRepositoryPort) =>
        new UpdateClientContactUseCase(contatos),
    },
    {
      provide: DeleteClientContactUseCase,
      inject: [CLIENTE_CONTATO_REPOSITORY],
      useFactory: (contatos: ClienteContatoRepositoryPort) =>
        new DeleteClientContactUseCase(contatos),
    },
    {
      provide: ListClientAddressesUseCase,
      inject: [CLIENTE_REPOSITORY, CLIENTE_ENDERECO_REPOSITORY],
      useFactory: (clientes: ClienteRepositoryPort, enderecos: ClienteEnderecoRepositoryPort) =>
        new ListClientAddressesUseCase(clientes, enderecos),
    },
    {
      provide: CreateClientAddressUseCase,
      inject: [CLIENTE_REPOSITORY, CLIENTE_ENDERECO_REPOSITORY],
      useFactory: (clientes: ClienteRepositoryPort, enderecos: ClienteEnderecoRepositoryPort) =>
        new CreateClientAddressUseCase(clientes, enderecos),
    },
    {
      provide: UpdateClientAddressUseCase,
      inject: [CLIENTE_ENDERECO_REPOSITORY],
      useFactory: (enderecos: ClienteEnderecoRepositoryPort) =>
        new UpdateClientAddressUseCase(enderecos),
    },
    {
      provide: DeleteClientAddressUseCase,
      inject: [CLIENTE_ENDERECO_REPOSITORY],
      useFactory: (enderecos: ClienteEnderecoRepositoryPort) =>
        new DeleteClientAddressUseCase(enderecos),
    },
  ],
})
export class ClientsModule {}
