import { useSyncExternalStore } from "react";
import { ouveAgenda, versaoDaAgenda } from "./agenda";

// o minuto atual, só no navegador: a página pronta do servidor não conhece a hora de quem visita
const assina = (avisa: () => void) => { const r = setInterval(avisa, 15000); return () => clearInterval(r); };
const minuto = () => Math.floor(Date.now() / 60000);

/** A hora de quem visita, ou nulo enquanto a página ainda não acordou no navegador. */
export function useAgora() {
  const m = useSyncExternalStore<number | null>(assina, minuto, () => null);
  return m === null ? null : new Date(m * 60000);
}

/** Redesenha quem usa a agenda quando o cliente marca ou o dono muda alguma coisa. */
export const useMudancas = () => useSyncExternalStore(ouveAgenda, versaoDaAgenda, () => 0);
