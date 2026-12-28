"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { FUNCIONA } from "@/lib/agenda";
import { LUGARES } from "@/lib/lugares";
import { vaiPara } from "@/lib/vaiPara";
import { ModalDono } from "./ModalDono";
import "./topo.css";

const RAMPA = 42 / 108; // inclinação da marca, a mesma do corte entre as seções

/** Na primeira tela, os atalhos por extenso. Depois dela, três listras. O botão de agendar fica sempre no canto. */
export function Topo() {
  const raiz = useRef<HTMLElement>(null), botao = useRef<HTMLButtonElement>(null), modal = useRef<HTMLDialogElement>(null);
  const [desceu, setDesceu] = useState(false), [aberto, setAberto] = useState(false), [aqui, setAqui] = useState<string>("inicio");

  // cada peça do topo usa a cor da seção que está embaixo dela. Na abertura, quem cuida disso é o próprio corte
  useEffect(() => {
    const pecas = [...raiz.current!.querySelectorAll<HTMLElement>("[data-tinta]")], secoes = [...document.querySelectorAll<HTMLElement>("[data-tom]")];
    let pedido = 0;
    const pinta = () => {
      pedido = 0;
      setDesceu(scrollY > innerHeight * 0.6);
      const caixas = secoes.map((s) => s.getBoundingClientRect().top);
      for (const p of pecas) {
        const r = p.getBoundingClientRect(), x = p.classList.contains("ja") ? r.left : r.left + r.width / 2, y = r.top + r.height / 2;
        const i = secoes.findLastIndex((s, k) => caixas[k] + ("cunha" in s.dataset ? x * RAMPA : 0) <= y), tom = secoes[Math.max(0, i)].dataset.tom;
        p.classList.toggle("no-azul", tom === "azul");
        p.classList.toggle("no-cabelo", tom === "cabelo");
        if (tom !== "corte") p.classList.toggle("no-claro", tom === "claro" || tom === "cabelo");
      }
    };
    const pede = () => { pedido ||= requestAnimationFrame(pinta); };
    pinta();
    const vigia = new MutationObserver(pede);
    secoes.forEach((s) => vigia.observe(s, { attributeFilter: ["data-tom"] }));
    addEventListener("scroll", pede, { passive: true }); addEventListener("resize", pede);
    return () => { cancelAnimationFrame(pedido); vigia.disconnect(); removeEventListener("scroll", pede); removeEventListener("resize", pede); };
  }, []);

  // com o menu aberto, a página fica parada atrás dele
  useEffect(() => {
    if (!aberto) return;
    const resto = [...document.querySelectorAll<HTMLElement>("main, footer")], html = document.documentElement;
    const tecla = (e: KeyboardEvent) => { if (e.key === "Escape") { setAberto(false); botao.current?.focus(); } };
    resto.forEach((r) => (r.inert = true));
    html.classList.add("parada");
    addEventListener("keydown", tecla);
    return () => { resto.forEach((r) => (r.inert = false)); html.classList.remove("parada"); removeEventListener("keydown", tecla); };
  }, [aberto]);

  const alterna = () => {
    setAqui(LUGARES.findLast(([id]) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < innerHeight * 0.5)?.[0] ?? "inicio");
    setAberto(!aberto);
  };
  const leva = (id: string) => (e: MouseEvent) => { e.preventDefault(); vaiPara(id, () => setAberto(false)); };

  return (
    <header ref={raiz} className={`topo${desceu ? " desceu" : ""}${aberto ? " aberto" : ""}`}>
      <div className="barra">
        <a className="simbolo" href="#inicio" aria-label="Gume, voltar ao início" data-tinta onClick={leva("inicio")}>
          <svg viewBox="24 24 208 208" fill="currentColor" aria-hidden="true"><path d="M201.54 54.46A104 104 0 1 0 230.06 108L80 108L188.1 150A64 64 0 1 1 173.25 82.75Z" /></svg>
        </a>
        <nav className="atalhos" aria-label="Atalhos">
          {LUGARES.slice(1).map(([id, nome]) => <a key={id} href={`#${id}`} data-tinta onClick={leva(id)}>{nome}</a>)}
        </nav>
        <button ref={botao} type="button" className="listras" data-tinta aria-expanded={aberto} aria-controls="menu" aria-label={aberto ? "Fechar o menu" : "Abrir o menu"} onClick={alterna}><i /><i /><i /></button>
        <button type="button" className="pessoa" data-tinta aria-haspopup="dialog" aria-label="Área do dono" onClick={() => { setAberto(false); document.documentElement.classList.add("parada"); modal.current?.showModal(); }}>
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="7" r="5" /><path d="M2 22.5a10 8.5 0 0 1 20 0Z" /></svg>
        </button>
        <a className="ja" href="#agendar" data-tinta onClick={leva("agendar")}>Agendar<span> horário</span></a>
      </div>
      <nav id="menu" className="menu no-escuro" aria-label="Menu" inert={!aberto}>
        <ul>
          {LUGARES.map(([id, nome]) => <li key={id}><a href={`#${id}`} aria-current={aqui === id ? "location" : undefined} onClick={leva(id)}>{nome}</a></li>)}
        </ul>
        <p>{FUNCIONA}</p>
      </nav>
      <ModalDono ref={modal} />
    </header>
  );
}
