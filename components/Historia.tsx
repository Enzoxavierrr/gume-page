"use client";

import { useEffect, useRef } from "react";
import { Retrato, type Pessoa } from "./Retrato";
import { fase, guiaPelaRolagem } from "@/lib/rolagem";
import { agendaCom } from "@/lib/vaiPara";
import "./historia.css";

const TRIO: { id: Pessoa; nome: string; frase: string; painel: string }[] = [
  { id: "davi", nome: "Davi", frase: "Ouve primeiro. Só depois liga a máquina.", painel: "var(--petroleo)" },
  { id: "nando", nome: "Nando", frase: "Na tesoura, tira pouco e olha muito.", painel: "var(--areia)" },
  { id: "italo", nome: "Ítalo", frase: "Fecha na navalha, sem pressa nenhuma.", painel: "var(--creme)" },
];
// em alturas de tela, a partir do momento em que a cena prende
const SOBE = [[-0.45, 0.12], [0.12, 0.6], [0.6, 1.08]] as const;
const pousa = (k: number) => 1 - Math.pow(1 - k, 3);

export function Historia() {
  const raiz = useRef<HTMLElement>(null);

  useEffect(() => {
    const secao = raiz.current!, trilho = secao.querySelector<HTMLElement>(".trilho")!, banca = secao.querySelector<HTMLElement>(".banca")!;
    const cartoes = [...secao.querySelectorAll<HTMLElement>(".trio li")].map((li) => ({
      li, chapa: li.querySelector<SVGGElement>(".chapa")!, busto: li.querySelector<SVGGElement>(".busto")!, fio: li.querySelector<SVGPathElement>(".fio-chapa")!, fala: li.querySelector<HTMLElement>(".fala")!,
    }));
    const largo = matchMedia("(min-width: 901px) and (min-aspect-ratio: 1/1)"), pouco = matchMedia("(prefers-reduced-motion: reduce)");
    const feito = [-1, -1, -1];
    let comeco = 0, topos: number[] = [], alto = 1;

    const mede = () => {
      alto = banca.offsetHeight && largo.matches ? banca.offsetHeight : innerHeight;
      comeco = (trilho.getBoundingClientRect().top + scrollY) / alto;
      topos = cartoes.map((c) => (c.li.getBoundingClientRect().top + scrollY) / alto);
    };
    // a chapa sobe, a pessoa aparece por trás do corte de baixo e o fio acende da esquerda para a direita
    const desenha = (T: number) => cartoes.forEach((c, i) => {
      const p = pouco.matches ? 1 : largo.matches ? fase(T - comeco, SOBE[i][0], SOBE[i][1]) : fase(T - topos[i], -0.92, -0.3);
      if (p === feito[i]) return;
      feito[i] = p;
      const chapa = 1 - pousa(fase(p, 0, 0.7)), busto = 1 - pousa(fase(p, 0.18, 0.9));
      c.chapa.setAttribute("transform", `translate(0 ${(chapa * 1000).toFixed(2)})`);
      c.busto.setAttribute("transform", `translate(0 ${(busto * 640).toFixed(2)})`);
      c.fio.style.strokeDashoffset = (1 - fase(p, 0.55, 1)).toFixed(3);
      c.fala.style.opacity = fase(p, 0.5, 0.8).toFixed(3);
    });

    mede();
    const guia = guiaPelaRolagem({ cena: desenha });
    const vigia = new ResizeObserver(() => { mede(); feito.fill(-1); guia.refaz(); });
    vigia.observe(document.body);
    return () => { guia.para(); vigia.disconnect(); };
  }, []);

  return (
    <section ref={raiz} className="historia no-azul" data-tom="azul" data-cunha aria-labelledby="titulo-historia">
      <div className="cunha" aria-hidden="true" />
      <div className="trilho">
        <span id="barbeiros" className="chegada" tabIndex={-1} />
        <div className="tampa" aria-hidden="true" />
        <div className="banca">
          <div className="conto">
            <h2 id="titulo-historia">Gume não vem de fábrica.</h2>
            <p>O fio da navalha se faz na pedra, com mão e paciência. O barbeiro também. Aqui, três se afiaram juntos.</p>
          </div>
          <ul className="trio">
            {TRIO.map((b) => (
              <li key={b.id} className={b.id}>
                <Retrato de={b.id} painel={b.painel} />
                <div className="fala">
                  <h3>{b.nome}</h3>
                  <p>{b.frase}</p>
                  <a href="#agendar" onClick={(e) => { e.preventDefault(); agendaCom(b.id); }}>Agendar com o {b.nome}</a>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
