// Re-export do RBAC transversal (mesmo padrão do módulo auth): o domínio do
// módulo importa daqui, sem conhecer o caminho do shared em cada arquivo.
export * from "../../../../shared/domain/permissions";
