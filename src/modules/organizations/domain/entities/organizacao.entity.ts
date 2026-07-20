import {
  ContatoSemNomeError,
  RazaoSocialObrigatoriaError,
} from "../errors/organizations.errors";

/** Contato de uma organização — parte do agregado, sem vida própria. */
export class Contato {
  constructor(
    readonly id: string,
    public nome: string,
    public cargo: string | undefined,
    public email: string | undefined,
    public telefone: string | undefined,
  ) {}

  static criar(params: {
    id: string;
    nome: string;
    cargo?: string;
    email?: string;
    telefone?: string;
  }): Contato {
    const nome = params.nome.trim();
    if (!nome) throw new ContatoSemNomeError();
    return new Contato(
      params.id,
      nome,
      params.cargo?.trim() || undefined,
      params.email?.trim() || undefined,
      params.telefone?.trim() || undefined,
    );
  }
}

/**
 * Cadastro formal do cliente (razão social/CNPJ/contatos) — a UI chama de
 * "Organização". Entidade pura; os contatos são substituídos como um todo
 * (estratégia REPLACE) — a lista enviada é a verdade.
 */
export class Organizacao {
  constructor(
    readonly id: string,
    readonly empresaId: string,
    public razaoSocial: string,
    public nomeFantasia: string | undefined,
    public cnpj: string | undefined,
    public endereco: string | undefined,
    public observacoes: string | undefined,
    public contatos: Contato[],
    readonly criadoEm: Date,
  ) {}

  static criar(params: {
    id: string;
    empresaId: string;
    razaoSocial: string;
    nomeFantasia?: string;
    cnpj?: string;
    endereco?: string;
    observacoes?: string;
    contatos: Contato[];
    agora: Date;
  }): Organizacao {
    const razaoSocial = params.razaoSocial.trim();
    if (!razaoSocial) throw new RazaoSocialObrigatoriaError();
    return new Organizacao(
      params.id,
      params.empresaId,
      razaoSocial,
      params.nomeFantasia?.trim() || undefined,
      params.cnpj?.trim() || undefined,
      params.endereco?.trim() || undefined,
      params.observacoes?.trim() || undefined,
      params.contatos,
      params.agora,
    );
  }

  atualizar(params: {
    razaoSocial?: string;
    nomeFantasia?: string;
    cnpj?: string;
    endereco?: string;
    observacoes?: string;
  }): void {
    if (params.razaoSocial !== undefined) {
      const razaoSocial = params.razaoSocial.trim();
      if (!razaoSocial) throw new RazaoSocialObrigatoriaError();
      this.razaoSocial = razaoSocial;
    }
    if (params.nomeFantasia !== undefined) {
      this.nomeFantasia = params.nomeFantasia.trim() || undefined;
    }
    if (params.cnpj !== undefined) this.cnpj = params.cnpj.trim() || undefined;
    if (params.endereco !== undefined) this.endereco = params.endereco.trim() || undefined;
    if (params.observacoes !== undefined) {
      this.observacoes = params.observacoes.trim() || undefined;
    }
  }

  /** REPLACE: a lista enviada substitui integralmente os contatos atuais. */
  substituirContatos(contatos: Contato[]): void {
    this.contatos = contatos;
  }
}
