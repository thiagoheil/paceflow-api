import { randomUUID } from "node:crypto";
import { UseCase } from "../../../../shared/domain/use-case";
import { Contato, Organizacao } from "../../domain/entities/organizacao.entity";
import type { OrganizacaoRepositoryPort } from "../../domain/ports";
import { ContatoInput } from "../dtos/contato.input";
import { OrganizationOutput, toOrganizationOutput } from "../dtos/organization.output";

export interface CreateOrganizationInput {
  empresaId: string;
  razaoSocial: string;
  nomeFantasia?: string;
  cnpj?: string;
  endereco?: string;
  observacoes?: string;
  contatos: ContatoInput[];
}

export class CreateOrganizationUseCase
  implements UseCase<CreateOrganizationInput, OrganizationOutput>
{
  constructor(
    private readonly organizacoes: OrganizacaoRepositoryPort,
    private readonly now: () => Date = () => new Date(),
  ) {}

  async execute(input: CreateOrganizationInput): Promise<OrganizationOutput> {
    const contatos = input.contatos.map((c) =>
      Contato.criar({
        id: randomUUID(),
        nome: c.nome,
        cargo: c.cargo,
        email: c.email,
        telefone: c.telefone,
      }),
    );
    const organizacao = Organizacao.criar({
      id: randomUUID(),
      empresaId: input.empresaId,
      razaoSocial: input.razaoSocial,
      nomeFantasia: input.nomeFantasia,
      cnpj: input.cnpj,
      endereco: input.endereco,
      observacoes: input.observacoes,
      contatos,
      agora: this.now(),
    });
    await this.organizacoes.create(organizacao);
    return toOrganizationOutput(organizacao, 0);
  }
}
