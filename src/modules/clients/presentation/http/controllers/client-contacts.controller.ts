import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from "@nestjs/common";
import { PermissionGuard } from "../../../../../shared/presentation/permissions/permission.guard";
import { RequirePermission } from "../../../../../shared/presentation/permissions/require-permission.decorator";
import { JwtAuthGuard } from "../../../../auth/presentation/http/guards/jwt-auth.guard";
import { CurrentSession } from "../../../../auth/presentation/http/decorators/current-session.decorator";
import type { SessionTokenPayload } from "../../../../auth/domain/ports";
import {
  CreateClientAddressUseCase,
  CreateClientContactUseCase,
  DeleteClientAddressUseCase,
  DeleteClientContactUseCase,
  ListClientAddressesUseCase,
  ListClientContactsUseCase,
  UpdateClientAddressUseCase,
  UpdateClientContactUseCase,
} from "../../../application/use-cases/contacts-addresses.use-cases";
import {
  CreateContatoDto,
  CreateEnderecoDto,
  UpdateContatoDto,
  UpdateEnderecoDto,
} from "../dtos/clients.dtos";

/** Contatos e endereços do Cadastro de Clientes (ex-Organizações). */
@Controller("clients/:clienteId")
@UseGuards(JwtAuthGuard, PermissionGuard)
export class ClientContactsController {
  constructor(
    private readonly listContacts: ListClientContactsUseCase,
    private readonly createContact: CreateClientContactUseCase,
    private readonly updateContact: UpdateClientContactUseCase,
    private readonly deleteContact: DeleteClientContactUseCase,
    private readonly listAddresses: ListClientAddressesUseCase,
    private readonly createAddress: CreateClientAddressUseCase,
    private readonly updateAddress: UpdateClientAddressUseCase,
    private readonly deleteAddress: DeleteClientAddressUseCase,
  ) {}

  // ------------------------------ Contatos ----------------------------------

  @Get("contacts")
  @RequirePermission("clientes.ver")
  contacts(@CurrentSession() session: SessionTokenPayload, @Param("clienteId") clienteId: string) {
    return this.listContacts.execute({ empresaId: session.empresaId, clienteId });
  }

  @Post("contacts")
  @RequirePermission("clientes.editar")
  addContact(
    @CurrentSession() session: SessionTokenPayload,
    @Param("clienteId") clienteId: string,
    @Body() dto: CreateContatoDto,
  ) {
    return this.createContact.execute({ empresaId: session.empresaId, clienteId, ...dto });
  }

  @Patch("contacts/:id")
  @RequirePermission("clientes.editar")
  editContact(
    @CurrentSession() session: SessionTokenPayload,
    @Param("clienteId") clienteId: string,
    @Param("id") id: string,
    @Body() dto: UpdateContatoDto,
  ) {
    return this.updateContact.execute({ empresaId: session.empresaId, clienteId, id, ...dto });
  }

  @Delete("contacts/:id")
  @RequirePermission("clientes.editar")
  removeContact(
    @CurrentSession() session: SessionTokenPayload,
    @Param("clienteId") clienteId: string,
    @Param("id") id: string,
  ) {
    return this.deleteContact.execute({ empresaId: session.empresaId, clienteId, id });
  }

  // ------------------------------ Endereços ----------------------------------

  @Get("addresses")
  @RequirePermission("clientes.ver")
  addresses(@CurrentSession() session: SessionTokenPayload, @Param("clienteId") clienteId: string) {
    return this.listAddresses.execute({ empresaId: session.empresaId, clienteId });
  }

  @Post("addresses")
  @RequirePermission("clientes.editar")
  addAddress(
    @CurrentSession() session: SessionTokenPayload,
    @Param("clienteId") clienteId: string,
    @Body() dto: CreateEnderecoDto,
  ) {
    return this.createAddress.execute({ empresaId: session.empresaId, clienteId, ...dto });
  }

  @Patch("addresses/:id")
  @RequirePermission("clientes.editar")
  editAddress(
    @CurrentSession() session: SessionTokenPayload,
    @Param("clienteId") clienteId: string,
    @Param("id") id: string,
    @Body() dto: UpdateEnderecoDto,
  ) {
    return this.updateAddress.execute({ empresaId: session.empresaId, clienteId, id, ...dto });
  }

  @Delete("addresses/:id")
  @RequirePermission("clientes.editar")
  removeAddress(
    @CurrentSession() session: SessionTokenPayload,
    @Param("clienteId") clienteId: string,
    @Param("id") id: string,
  ) {
    return this.deleteAddress.execute({ empresaId: session.empresaId, clienteId, id });
  }
}
