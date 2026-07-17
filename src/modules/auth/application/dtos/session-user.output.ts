/**
 * Output de aplicação (não confundir com DTO HTTP): usuário da sessão com
 * permissões resolvidas pelo servidor — o cliente usa só para gating de UI.
 */
export interface EmpresaResumo {
  id: string;
  nome: string;
}

export interface SessionUserOutput {
  id: string; // member id na empresa ativa
  nome: string;
  email: string;
  role: string; // chave/id do cargo
  permissions: string[];
  scopeProprio: string[];
  empresa: EmpresaResumo;
  /** Todas as empresas às quais a identidade pertence (para trocar de empresa) */
  empresas: EmpresaResumo[];
}

export interface AuthResultOutput {
  user: SessionUserOutput;
  token: string;
}
