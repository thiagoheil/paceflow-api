// ============================================================================
// Ports (contratos) do módulo organizations — implementados na infraestrutura.
// ============================================================================
import { Organizacao } from "../entities/organizacao.entity";

export interface OrganizacaoComClientes {
  organizacao: Organizacao;
  /** Contagem de clientes vinculados (Cliente.organizacaoId). */
  clientes: number;
}

export interface OrganizacaoRepositoryPort {
  listByEmpresa(empresaId: string): Promise<OrganizacaoComClientes[]>;
  findById(empresaId: string, id: string): Promise<OrganizacaoComClientes | null>;
  create(organizacao: Organizacao): Promise<void>;
  /**
   * Atualiza os campos da organização; quando `replaceContatos` é true,
   * deleta os contatos atuais e recria a lista da entidade — em UMA transação.
   */
  update(organizacao: Organizacao, opts: { replaceContatos: boolean }): Promise<void>;
  /**
   * Desvincula os clientes (organizacaoId=null) e exclui a organização
   * — em UMA transação.
   */
  deleteUnlinkingClientes(empresaId: string, id: string): Promise<void>;
}
export const ORGANIZACAO_REPOSITORY = Symbol("ORGANIZACAO_REPOSITORY");
