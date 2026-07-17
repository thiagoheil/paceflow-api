/** Contrato base de caso de uso: recebe input, devolve output. Sem HTTP aqui. */
export interface UseCase<Input, Output> {
  execute(input: Input): Promise<Output>;
}
