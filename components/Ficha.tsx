"use client";

import { useEffect, useRef, useState } from "react";
import { BARBEIROS, HORAS, SERVICOS, chaveDe, dataDe, nomeDoMes, porExtenso, quemPode, relogio, semanaDe, type Compromisso } from "@/lib/agenda";
import { Semana } from "./Semana";

const ADIANTE = 8; // semanas
type Dados = { c: Compromisso; agora: Date; salto: number; aoMudar: (novo: Compromisso, frase: string, salto?: number) => void; aoFechar: () => void };

/** Um horário aberto pelo dono: os dados, e o que dá para fazer com ele. */
export function Ficha({ c, agora, salto: saltoDaTela, aoMudar, aoFechar }: Dados) {
  const caixa = useRef<HTMLDialogElement>(null), titulo = useRef<HTMLHeadingElement>(null);
  const [remarca, setRemarca] = useState(false), [salto, setSalto] = useState(Math.max(0, saltoDaTela));
  const [novo, setNovo] = useState<{ barbeiro: string; dia: number; hora: number | null }>({ barbeiro: c.barbeiro, dia: Math.max(c.dia, chaveDe(agora)), hora: null });

  useEffect(() => { const d = caixa.current!; d.showModal(); return () => d.close(); }, []);
  useEffect(() => { titulo.current?.focus({ preventScroll: true }); caixa.current!.scrollTop = 0; }, [remarca]);

  const hoje = chaveDe(agora), minuto = agora.getHours() * 60 + agora.getMinutes();
  const servico = SERVICOS.find((s) => s.id === c.servico)!, fim = c.hora + servico.minutos;
  const nomeDe = (id: string) => BARBEIROS.find((b) => b.id === id)!.nome;
  const passou = c.dia < hoje || (c.dia === hoje && fim <= minuto), naCadeira = c.dia === hoje && c.hora <= minuto && !passou, feito = c.situacao === "concluido";
  const quando = c.dia === hoje ? "Hoje" : porExtenso(dataDe(c.dia));
  const fecha = () => caixa.current?.close();
  const muda = (parte: Partial<Compromisso>, frase: string, vai?: number) => { fecha(); aoMudar({ ...c, ...parte }, frase, vai); };

  const semana = semanaDe(agora, salto), dia = semana.find((d) => d.chave === novo.dia && d.chave >= hoje) ?? semana.find((d) => d.chave >= hoje);
  const livres = dia ? HORAS.filter((h) => !(dia.chave === c.dia && novo.barbeiro === c.barbeiro && h === c.hora) && quemPode({ barbeiro: novo.barbeiro, minutos: servico.minutos, dia, hora: h, agora, menos: c.id })) : [];
  const hora = novo.hora !== null && livres.includes(novo.hora) ? novo.hora : null;

  return (
    <dialog ref={caixa} className="modal ficha no-claro" aria-labelledby="titulo-ficha" onClose={aoFechar} onClick={(e) => { if (e.target === e.currentTarget) fecha(); }}>
      <button type="button" className="fechar" aria-label="Fechar" onClick={fecha}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg></button>
      {!remarca ? (
        <>
          <p className={`situacao${feito ? " feito" : naCadeira ? " agora" : ""}`}>{feito ? "Concluído" : naCadeira ? "Na cadeira" : passou ? "Já passou" : c.novo ? "Marcado agora" : "Marcado"}</p>
          <h2 id="titulo-ficha" ref={titulo} tabIndex={-1}>{c.cliente}</h2>
          <dl>
            <div><dt>Quando</dt><dd>{quando}, {relogio(c.hora)} às {relogio(fim)}</dd></div>
            <div><dt>Serviço</dt><dd>{servico.nome}, {servico.minutos} min</dd></div>
            <div><dt>Barbeiro</dt><dd>{nomeDe(c.barbeiro)}</dd></div>
            <div><dt>Valor</dt><dd>R$ {servico.preco}</dd></div>
          </dl>
          <div className="ficha-acoes">
            {feito ? <button type="button" className="acao vazada" onClick={() => muda({ situacao: "marcado" }, `${c.cliente} voltou para marcado.`)}>Reabrir</button> : (
              <>
                {c.dia <= hoje && <button type="button" className="acao inteira" onClick={() => muda({ situacao: "concluido" }, `Atendimento de ${c.cliente} concluído.`)}>Concluir</button>}
                <button type="button" className="acao vazada" onClick={() => setRemarca(true)}>Remarcar</button>
                <button type="button" className="acao vazada" onClick={() => muda({ situacao: "cancelado" }, `Horário de ${c.cliente} cancelado.`)}>Cancelar horário</button>
              </>
            )}
          </div>
        </>
      ) : (
        <form onSubmit={(e) => {
          e.preventDefault();
          if (hora === null || !dia) return;
          muda({ barbeiro: novo.barbeiro, dia: dia.chave, hora }, `${c.cliente} remarcado: ${dia.hoje ? "hoje" : porExtenso(dia.data)} às ${relogio(hora)}, com o ${nomeDe(novo.barbeiro)}.`, salto);
        }}>
          <h2 id="titulo-ficha" ref={titulo} tabIndex={-1}>Remarcar {c.cliente}</h2>
          <p className="de-onde">{servico.nome}, {servico.minutos} min. Estava {quando.toLowerCase()} às {relogio(c.hora)}, com o {nomeDe(c.barbeiro)}.</p>
          <div className="trinca" role="group" aria-label="Barbeiro">
            {BARBEIROS.map((b) => <button key={b.id} type="button" aria-pressed={b.id === novo.barbeiro} onClick={() => setNovo({ ...novo, barbeiro: b.id })}>{b.nome}</button>)}
          </div>
          <Semana dias={semana} escolhido={dia?.chave} volta={salto > 0} avanca={salto < ADIANTE} fechado={(d) => d.chave < hoje} aoAndar={(n) => setSalto(salto + n)} aoEscolher={(d) => setNovo({ ...novo, dia: d })}>
            <p>{nomeDoMes((dia ?? semana[0]).data)}</p>
          </Semana>
          <div className="vagas" role="group" aria-label="Horários livres">
            {livres.map((h) => <button key={h} type="button" aria-pressed={h === hora} onClick={() => setNovo({ ...novo, hora: h })}>{relogio(h)}</button>)}
            {!livres.length && <p>Nenhum horário livre nesse dia.</p>}
          </div>
          <div className="ficha-acoes">
            <button type="button" className="acao vazada" onClick={() => setRemarca(false)}>Voltar</button>
            <button type="submit" className="acao" disabled={hora === null}>{hora === null ? "Escolha a hora" : `Remarcar para ${relogio(hora)}`}</button>
          </div>
        </form>
      )}
    </dialog>
  );
}
