import type { ReactNode } from "react";
import { porExtenso, type DiaDoDono } from "@/lib/agenda";

type Dados = { dias: DiaDoDono[]; escolhido?: number; volta: boolean; avanca: boolean; fechado?: (d: DiaDoDono) => boolean; aoAndar: (n: number) => void; aoEscolher: (dia: number) => void; children?: ReactNode };

/** Segunda a sábado em uma fileira, com setas para trocar de semana. */
export function Semana({ dias, escolhido, volta, avanca, fechado, aoAndar, aoEscolher, children }: Dados) {
  return (
    <div className="dono-semana" role="group" aria-label="Dias da semana">
      {children}
      <button type="button" className="seta" aria-label="Semana anterior" disabled={!volta} onClick={() => aoAndar(-1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></button>
      {dias.map((d) => (
        <button key={d.chave} type="button" className={d.hoje ? "marca-hoje" : undefined} disabled={fechado?.(d)} aria-pressed={d.chave === escolhido} aria-label={`${porExtenso(d.data)}${d.hoje ? ", hoje" : ""}`} onClick={() => aoEscolher(d.chave)}>
          <span>{d.data.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", "")}</span><b>{d.data.getDate()}</b>
        </button>
      ))}
      <button type="button" className="seta" aria-label="Próxima semana" disabled={!avanca} onClick={() => aoAndar(1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg></button>
    </div>
  );
}
