"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import { BARBEIROS, HORAS, SERVICOS, agendaDoDia, grava, porExtenso, relogio, semanaDe, type Compromisso } from "@/lib/agenda";
import { useAgora, useMudancas } from "@/lib/agora";
import { Ficha } from "./Ficha";
import { Retrato } from "./Retrato";
import { Semana } from "./Semana";
import "./dono.css";

const LIMITE = 8; // semanas para trás e para a frente
const INICIO = HORAS[0], FIM = HORAS[HORAS.length - 1] + 30;
const PAINEL = { davi: "var(--petroleo)", nando: "var(--areia)", italo: "var(--azul)" };
const lugar = (hora: number, minutos = 0) => ({ "--de": (hora - INICIO) / 30, "--dura": minutos / 30 }) as CSSProperties;
const conta = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

/** O outro lado do balcão: o dia inteiro, uma coluna por barbeiro. */
export function Dono() {
  const agora = useAgora();
  useMudancas();
  const [salto, setSalto] = useState(0), [escolhido, setEscolhido] = useState<number | null>(null), [barbeiro, setBarbeiro] = useState<string>(BARBEIROS[0].id);
  const [aberto, setAberto] = useState<Compromisso | null>(null), [recado, setRecado] = useState<{ frase: string; antes: Compromisso; salto: number } | null>(null);
  const quadro = useRef<HTMLDivElement>(null);

  const semana = agora ? semanaDe(agora, salto) : [];
  const dia = semana.find((d) => d.chave === escolhido) ?? semana.find((d) => d.hoje) ?? semana[0];
  const minuto = agora && dia?.hoje ? agora.getHours() * 60 + agora.getMinutes() : null; // só o dia de hoje tem um "agora"
  const passou = (fim: number) => !!agora && !!dia && (minuto === null ? dia.data < agora : fim <= minuto);
  const colunas = dia ? agendaDoDia(dia.chave) : BARBEIROS.map((b) => ({ ...b, almoco: 0, horarios: [], livres: [] }));
  const marcados = colunas.flatMap((c) => c.horarios).length;
  const livres = colunas.flatMap((c) => c.livres).filter((h) => !passou(h + 30)).length;

  // hoje abre na hora atual, com um pouco do que acabou de passar. Os outros dias abrem de manhã
  const chave = dia?.chave;
  useEffect(() => {
    const q = quadro.current!, linha = q.querySelector<HTMLElement>(".ponteiro");
    q.scrollTop = linha ? linha.offsetTop - q.clientHeight * 0.35 : 0;
  }, [chave]);

  // depois de mudar um horário, a tela vai até onde ele ficou. Cancelado, o foco cai no Desfazer
  const vaiAte = (c: Compromisso, semana: number) => {
    flushSync(() => { setBarbeiro(c.barbeiro); setSalto(semana); setEscolhido(c.dia); });
    const alvo = document.getElementById(c.id);
    const r = alvo?.getBoundingClientRect(), q = quadro.current!.getBoundingClientRect();
    if (r && (r.top < Math.max(q.top, 0) + 80 || r.bottom > Math.min(q.bottom, innerHeight))) alvo!.scrollIntoView({ block: "center" }); // só rola se ele não estiver à vista
    (alvo ?? document.getElementById("desfazer"))?.focus({ preventScroll: true });
  };
  const muda = (novo: Compromisso, frase: string, semana = salto) => {
    const antes = aberto!;
    flushSync(() => { grava(novo); setRecado({ frase, antes, salto }); });
    vaiAte({ ...novo, dia: novo.situacao === "cancelado" ? antes.dia : novo.dia }, semana);
  };
  const desfaz = () => { const { antes, salto: semana } = recado!; flushSync(() => { grava(antes); setRecado(null); }); vaiAte(antes, semana); };
  const anda = (n: number) => { setSalto(salto + n); setEscolhido(null); };
  return (
    <main className="dono no-claro">
      <header className="dono-topo">
        <Link href="/" aria-label="Gume, ir para o site"><svg viewBox="24 24 208 208" fill="currentColor" aria-hidden="true"><path d="M201.54 54.46A104 104 0 1 0 230.06 108L80 108L188.1 150A64 64 0 1 1 173.25 82.75Z" /></svg></Link>
        <p>Visão do dono</p>
        <Link href="/" className="acao">Voltar ao site</Link>
      </header>

      <div className="dono-dia">
        <div>
          <h1 aria-live="polite">{dia ? porExtenso(dia.data).replace("-feira", "") : "Agenda"}</h1>
          <p>{dia ? `${conta(marcados, "marcado", "marcados")}, ${conta(livres, "horário livre", "horários livres")}` : "Abrindo a agenda"}</p>
        </div>
        <Semana dias={semana} escolhido={chave} volta={salto > -LIMITE} avanca={salto < LIMITE} aoAndar={anda} aoEscolher={setEscolhido}>
          <button type="button" className="hoje" disabled={!dia || (salto === 0 && (dia.hoje || !semana.some((d) => d.hoje)))} onClick={() => { setSalto(0); setEscolhido(null); }}>Hoje</button>
        </Semana>
      </div>

      <div className="dono-abas" role="group" aria-label="Barbeiro">
        {BARBEIROS.map((b) => <button key={b.id} type="button" aria-pressed={b.id === barbeiro} onClick={() => setBarbeiro(b.id)}>{b.nome}</button>)}
      </div>

      <div ref={quadro} className="quadro" role="region" aria-label="Agenda do dia" tabIndex={0}>
        <div className="reguas" aria-hidden="true">
          <i />
          {HORAS.filter((h) => h % 60 === 0 && !(minuto !== null && minuto > h - 6 && minuto < h + 22)).map((h) => <span key={h} style={lugar(h)}>{relogio(h)}</span>)}
        </div>
        {colunas.map((c) => (
          <section key={c.id} className={`coluna${c.id === barbeiro ? " a-vista" : ""}`} aria-labelledby={`coluna-${c.id}`}>
            <h2 id={`coluna-${c.id}`}><i className="rosto" style={{ background: PAINEL[c.id] }}><Retrato de={c.id} painel={PAINEL[c.id]} /></i>{c.nome}</h2>
            <ol>
              {dia && <li className="almoco" style={lugar(c.almoco, 60)}><div><b>Almoço</b><time>{relogio(c.almoco)}</time></div></li>}
              {c.horarios.map(({ c: h, minutos }) => {
                const fim = h.hora + minutos, feito = h.situacao === "concluido", agoraMesmo = !feito && minuto !== null && h.hora <= minuto && fim > minuto;
                return (
                  <li key={h.id} className={feito || passou(fim) ? "passou" : agoraMesmo ? "agora" : h.novo ? "novo" : ""} style={lugar(h.hora, minutos)}>
                    <button type="button" id={h.id} aria-haspopup="dialog" onClick={() => setAberto(h)}>
                      <b>{h.cliente}</b>
                      <time>{relogio(h.hora)}<span className="sr"> às {relogio(fim)}</span></time>
                      <span>{SERVICOS.find((s) => s.id === h.servico)!.nome}{feito ? ", concluído" : agoraMesmo ? ", na cadeira" : h.novo ? ", marcado agora" : ""}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
        {minuto !== null && minuto >= INICIO && minuto < FIM && <p className="ponteiro" style={lugar(minuto)}><span className="sr">Agora são </span><b>{relogio(minuto)}</b></p>}
      </div>

      <div className="recado no-escuro" role="status">
        {recado && (
          <div>
            <p>{recado.frase}</p>
            <button type="button" id="desfazer" onClick={desfaz}>Desfazer</button>
            <button type="button" aria-label="Fechar aviso" onClick={() => setRecado(null)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg></button>
          </div>
        )}
      </div>
      <p className="dono-pe">Demonstração: clientes inventados, e nada fica salvo.</p>
      {aberto && agora && <Ficha key={aberto.id} c={aberto} agora={agora} salto={salto} aoMudar={muda} aoFechar={() => setAberto(null)} />}
    </main>
  );
}
