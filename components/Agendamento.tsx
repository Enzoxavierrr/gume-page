"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { BARBEIROS, HORAS, SERVICOS, TANTO_FAZ, diasDoMes, marca, mesesAdiante, nomeDoMes, porExtenso, quemPode, relogio, type Dia } from "@/lib/agenda";
import { useAgora, useMudancas } from "@/lib/agora";
import { aoEscolherBarbeiro } from "@/lib/vaiPara";
import { Confirma } from "./Confirma";
import "./agendamento.css";

const SEMANA = [["D", "domingo"], ["S", "segunda"], ["T", "terça"], ["Q", "quarta"], ["Q", "quinta"], ["S", "sexta"], ["S", "sábado"]];
const TURNOS = [["Manhã", 0, 12 * 60], ["Tarde", 12 * 60, 18 * 60], ["Noite", 18 * 60, 24 * 60]] as const;

type Pedido = { vez: number; pronto: string; frase: string[]; resumo: string; reserva: { barbeiro: string; dia: number; hora: number; servico: string } }; // fica como estava no clique, mesmo que o relógio ande
type Escolha = { servico: string; barbeiro: string; dia: Dia | null; hora: number | null };

export function Agendamento() {
  const agora = useAgora();
  useMudancas();
  const [e, setE] = useState<Escolha>({ servico: "corte", barbeiro: TANTO_FAZ, dia: null, hora: null });
  const [salto, setSalto] = useState<number | null>(null);
  const [aviso, setAviso] = useState("");
  const [marcado, setMarcado] = useState(false), [pedido, setPedido] = useState<Pedido | null>(null);
  const raiz = useRef<HTMLElement>(null), horas = useRef<HTMLFieldSetElement>(null), botao = useRef<HTMLButtonElement>(null);

  const primeiro = agora && [...diasDoMes(agora, 0), ...diasDoMes(agora, 1)].find((d) => d.aberto), dia = e.dia ?? primeiro ?? null;
  const mes = salto ?? (agora && primeiro ? primeiro.data.getMonth() === agora.getMonth() ? 0 : 1 : 0), dias = agora ? diasDoMes(agora, mes) : [];
  const servico = SERVICOS.find((s) => s.id === e.servico)!;
  const pode = (q: Escolha, hora: number) => {
    const d = q.dia ?? dia;
    return agora && d ? quemPode({ barbeiro: q.barbeiro, minutos: SERVICOS.find((s) => s.id === q.servico)!.minutos, dia: d, hora, agora }) : null;
  };
  const quem = e.hora === null ? null : pode(e, e.hora), hora = quem ? e.hora : null;
  const nome = quem?.nome ?? BARBEIROS.find((b) => b.id === e.barbeiro)?.nome;

  const muda = (parte: Partial<Escolha>) => {
    const novo = { ...e, ...parte }, perdeu = novo.hora !== null && !pode(novo, novo.hora);
    setAviso(perdeu ? `${relogio(novo.hora!)} não está livre para essa escolha. Escolha outro horário.` : "");
    setE(perdeu ? { ...novo, hora: null } : novo);
  };
  const chegou = useEffectEvent((id: string) => { setMarcado(false); muda({ barbeiro: id }); });
  useEffect(() => aoEscolherBarbeiro((id) => chegou(id)), []);
  const confirma = () => {
    if (hora !== null) {
      // a folha preta ocupa a tela inteira: encosta a seção na janela antes de fechar
      const r = raiz.current!.getBoundingClientRect(), sobra = r.top > 0 ? r.top : Math.min(0, r.bottom - innerHeight);
      if (sobra) scrollBy({ top: sobra, behavior: "smooth" });
      const quando = dia!.hoje ? "hoje" : porExtenso(dia!.data), curto = dia!.hoje ? "hoje" : dia!.data.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
      setPedido({ vez: (pedido?.vez ?? 0) + 1, pronto: servico.pronto, frase: [servico.nome, `com o ${nome}`, `${curto} às ${relogio(hora)}`], resumo: `Com o ${nome}, ${quando} às ${relogio(hora)}`, reserva: { barbeiro: quem!.id, dia: dia!.chave, hora, servico: servico.id } });
      return setMarcado(true);
    }
    setAviso("Escolha um horário para continuar.");
    horas.current?.querySelector<HTMLInputElement>("input:not(:disabled)")?.focus();
  };
  const volta = () => { setMarcado(false); requestAnimationFrame(() => botao.current?.focus({ preventScroll: true })); };
  return (
    <section ref={raiz} id="agendar" className="agendar no-claro" data-tom={marcado ? "escuro" : "claro"} aria-labelledby="titulo-agendar" tabIndex={-1}>
      <div className="tampa" aria-hidden="true" />
      <form className="folha" inert={marcado} onSubmit={(ev) => { ev.preventDefault(); confirma(); }}>
        <h2 id="titulo-agendar">Agende seu horário</h2>

        <div className="quem">
          <fieldset>
            <legend>Serviço</legend>
            {SERVICOS.map((s) => (
              <label key={s.id} className="opcao">
                <input type="radio" name="servico" checked={e.servico === s.id} onChange={() => muda({ servico: s.id })} />
                <b>{s.nome}</b><span>{s.minutos} min</span><span className="preco">R$ {s.preco}</span>
              </label>
            ))}
          </fieldset>
          <fieldset className="barbeiros">
            <legend>Barbeiro</legend>
            {[{ id: TANTO_FAZ, nome: "Qualquer um" }, ...BARBEIROS].map((b) => (
              <label key={b.id} className="botao">
                <input type="radio" name="barbeiro" checked={e.barbeiro === b.id} onChange={() => muda({ barbeiro: b.id })} />{b.nome}
              </label>
            ))}
          </fieldset>
        </div>

        <div className="calendario" role="group" aria-labelledby="mes">
          <div className="mes">
            <h3 id="mes" aria-live="polite">{agora ? nomeDoMes(new Date(agora.getFullYear(), agora.getMonth() + mes, 1)) : "Dia"}</h3>
            <button type="button" aria-label="Mês anterior" disabled={mes <= 0} onClick={() => setSalto(mes - 1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></button>
            <button type="button" aria-label="Próximo mês" disabled={!agora || mes >= mesesAdiante(agora)} onClick={() => setSalto(mes + 1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg></button>
          </div>
          <div className="grade">
            {SEMANA.map(([letra, n]) => <span key={n} className="semana" title={n} aria-hidden="true">{letra}</span>)}
            {dias.map((d, i) => (
              <button key={d.chave} type="button" className={d.hoje ? "hoje" : undefined} style={i === 0 ? { gridColumnStart: d.data.getDay() + 1 } : undefined}
                disabled={!d.aberto} aria-pressed={dia?.chave === d.chave} aria-label={`${porExtenso(d.data)}${d.hoje ? ", hoje" : ""}`} onClick={() => muda({ dia: d })}>{d.data.getDate()}</button>
            ))}
          </div>
        </div>

        <fieldset className="horas" ref={horas}>
          <legend>{dia ? `Horários de ${dia.hoje ? "hoje" : porExtenso(dia.data)}` : "Horários"}</legend>
          {TURNOS.map(([turno, de, ate]) => (
            <div key={turno} role="group" aria-label={turno}>
              <p>{turno}</p>
              <div className="lista">
                {HORAS.filter((h) => h >= de && h < ate).map((h) => (
                  <label key={h} className="botao">
                    <input type="radio" name="hora" disabled={!pode(e, h)} checked={hora === h} onChange={() => muda({ hora: h })} />{relogio(h)}
                  </label>
                ))}
              </div>
            </div>
          ))}
        </fieldset>

        <div className="fecha">
          <p role="status">
            <b>{servico.nome}{nome ? ` com o ${nome}` : ""}, R$ {servico.preco}</b>
            <span>{dia ? `${dia.hoje ? "Hoje" : porExtenso(dia.data)}${hora === null ? "" : ` às ${relogio(hora)}`}` : ""}</span>
          </p>
          <p className="aviso" role="alert">{aviso}</p>
          <button ref={botao} type="submit" className="acao">Agendar horário</button>
        </div>
        <p className="exemplo">Demonstração: a barbearia é fictícia, e os preços, nomes e horários são de exemplo.</p>
      </form>

      <div className={`feito no-escuro${marcado ? " aberto" : ""}`} inert={!marcado}>
        {pedido && (
          <Confirma key={pedido.vez} pronto={pedido.pronto} frase={pedido.frase} resumo={pedido.resumo} aoVoltar={volta} aoConfirmar={(cliente) => marca({ ...pedido.reserva, cliente })} aoTerminar={() => { volta(); setE({ ...e, hora: null }); }} />
        )}
      </div>
    </section>
  );
}
