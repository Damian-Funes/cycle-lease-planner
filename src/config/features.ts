import { useAuth } from "@/hooks/useAuth";

/**
 * Módulo de aluguel SmartCycle (calculadora 10 anos / tabela `propostas`).
 * Visível só para admin; para os demais papéis continua oculto.
 */
export function useSmartcycleAtivo(): boolean {
  const { isAdmin } = useAuth();
  return isAdmin;
}
