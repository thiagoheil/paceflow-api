import { randomUUID } from "node:crypto";
import { UseCase } from "../../../../shared/domain/use-case";
import { Contato } from "../../domain/entities/organizacao.entity";
import { OrganizacaoNaoEncontradaError } from "../../domain/errors/organizations.errors";
import type { OrganizacaoRepositoryPort } from "../../domain/ports";
import { ContatoInput } from "../dtos/contato.input";
import { OrganizationOutput, toOrganizationOutput } from "../dtos/organization.output";

export interface UpdateOrganizationInput {
  empresaId: string;
  id: string;
  razaoSocial?: string;
  nomeFantasia?: string;
  cnpj?: string;
  endereco?: string;
  observacoes?: string;
  /** Quando enviado, SUBSTITUI a lista atual de contatos (REPLACE). */
  contatos?: ContatoInput[];
}

export class UpdateOrganizationUseCase
  implements UseCase<UpdateOrganizationInput, OrganizationOutput>
{
  constructor(private readonly organizacoes: OrganizacaoRepositoryPort) {}

  async execute(input: UpdateOrganizationInput): Promise<OrganizationOutput> {
    const row = await this.organizacoes.findById(input.empresaId, input.id);
    if (!row) throw new OrganizacaoNaoEncontradaError();
    const { organizacao, clientes } = row;

    organizacao.atualizar({
      razaoSocial: input.razaoSocial,
      nomeFantasia: input.nomeFantasia,
      cnpj: input.cnpj,
      endereco: input.endereco,
      observacoes: input.observacoes,
    });

    const replaceContatos = input.contatos !== undefined;
    if (input.contatos !== undefined) {
      organizacao.substituirContatos(
        input.contatos.map((c) =>
          Contato.criar({
            id: randomUUID(),
            nome: c.nome,
            cargo: c.cargo,
            email: c.email,
            telefone: c.telefone,
          }),
        ),
      );
    }

    await this.organizacoes.update(organizacao, { replaceContatos });
    return toOrganizationOutput(organizacao, clientes);
  }
}
