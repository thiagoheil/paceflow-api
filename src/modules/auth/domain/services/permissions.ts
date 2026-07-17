// Movido para o shared: o RBAC é transversal a todos os módulos.
// Mantido como re-export para não quebrar os imports do módulo auth.
export * from "../../../../shared/domain/permissions";
