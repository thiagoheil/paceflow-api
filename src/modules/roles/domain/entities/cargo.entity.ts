import { ValidationError } from "../../../../shared/domain/domain-error";
import { CargoModulos, isCargoProfissional } from "../services/permissions";
import {
  CargoAdminImutavelError,
  CargoNaoDesativavelError,
  CargoProtegidoError,
} from "../errors/roles.errors";

/**
 * Cargo configurável da empresa. Entidade pura — as regras de proteção dos
 * cargos de sistema vivem AQUI, não no controller nem no repositório.
 */
export class Cargo {
  constructor(
    readonly id: string,
    readonly empresaId: string,
    /** "admin" | "gestor" | "profissional" para cargos de sistema; undefined para custom */
    readonly chave: string | undefined,
    public nome: string,
    public modulos: CargoModulos,
    readonly sistema: boolean,
    public ativo: boolean,
    readonly removivel: boolean,
  ) {}

  /** Cargo custom nasce sem chave, fora do sistema, ativo e removível. */
  static criar(params: {
    id: string;
    empresaId: string;
    nome: string;
    modulos: CargoModulos;
  }): Cargo {
    const nome = params.nome.trim();
    if (!nome) throw new ValidationError("Informe o nome do cargo.", "NOME_OBRIGATORIO");
    return new Cargo(params.id, params.empresaId, undefined, nome, params.modulos, false, true, true);
  }

  /**
   * Atualização com as invariantes de sistema:
   *  - os MÓDULOS do perfil "admin" são imutáveis (o nome pode mudar);
   *  - "admin" e "profissional" não podem ser desativados (são o teto e o
   *    fallback de realocação da empresa, respectivamente).
   */
  atualizar(params: { nome?: string; modulos?: CargoModulos; ativo?: boolean }): void {
    if (params.modulos !== undefined && this.chave === "admin") {
      throw new CargoAdminImutavelError();
    }
    if (
      params.ativo === false &&
      this.chave &&
      (this.chave === "admin" || isCargoProfissional(this.chave))
    ) {
      throw new CargoNaoDesativavelError(this.chave);
    }
    if (params.nome !== undefined) {
      const nome = params.nome.trim();
      if (!nome) throw new ValidationError("Informe o nome do cargo.", "NOME_OBRIGATORIO");
      this.nome = nome;
    }
    if (params.modulos !== undefined) this.modulos = params.modulos;
    if (params.ativo !== undefined) this.ativo = params.ativo;
  }

  /** Cargos de sistema (ou marcados como não removíveis) não podem ser excluídos. */
  validarExclusao(): void {
    if (this.sistema || !this.removivel) throw new CargoProtegidoError(this.nome);
  }
}
