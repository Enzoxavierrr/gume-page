"use client";

import { useEffect, useRef } from "react";
import { fase, guiaPelaRolagem, suave } from "@/lib/rolagem";
import "./origem.css";

// em alturas de tela, a partir do momento em que a cena prende
const PORTA = [0.12, 0.95] as const, LUZ = [0.62, 1.05] as const, TEXTO = [0.72, 1.02] as const;
// navalha aberta, na grade do logo
const NAVALHA = {
  lamina: "M260 124.5L238.5 132.1L209.3 128.9L159.9 119.2L139.3 110.8L6.3 87.3L-0.1 93.8L6.3 130.3L14 136.4L140.1 158.6L150.5 152.8L156 140.4L213.1 150.5L244.8 146.6L264.5 133.8Z",
  cabo: "M209.7 113.4L214.2 116.8L218.8 120.2L223.2 123.7L227.7 127.2L232.2 130.8L236.6 134.4L241 137.9L245.4 141.6L249.7 145.2L254.1 148.9L258.4 152.6L262.7 156.3L266.9 160.1L271.2 163.9L275.4 167.7L279.6 171.5L283.8 175.4L287.9 179.3L292.1 183.2L296.2 187.1L300.2 191.1L304.3 195.1L308.3 199.1L312.3 203.2L316.3 207.2L320.2 211.3L324.2 215.4L328.1 219.6L331.9 223.7L335.8 227.9L339.6 232.1L343.4 236.3L347.2 240.6L350.9 244.9L354.6 249.2L358.3 253.5L362 257.9L365.6 262.2L369.2 266.6L372.8 271.1L376.4 275.5L379.9 280L383.4 284.4L386.9 288.9L390.3 293.5L393.7 298L397.1 302.6L400.5 307.2C416.2 328.8 383.8 352.3 368.1 330.7L368.1 330.7L364.9 326.3L361.7 321.9L358.4 317.6L355.1 313.3L351.8 308.9L348.4 304.7L345.1 300.4L341.7 296.1L338.2 291.9L334.8 287.7L331.3 283.5L327.8 279.4L324.3 275.2L320.7 271.1L317.1 267L313.6 263L309.9 258.9L306.3 254.9L302.6 250.9L298.9 246.9L295.1 242.9L291.4 239L287.6 235.1L283.8 231.2L280 227.3L276.1 223.5L272.3 219.7L268.4 215.9L264.4 212.1L260.5 208.4L256.5 204.7L252.5 201L248.5 197.3L244.5 193.7L240.4 190L236.3 186.4L232.2 182.9L228.1 179.3L224 175.8L219.8 172.3L215.6 168.9L211.4 165.4L207.2 162L202.9 158.6L198.6 155.3L194.3 151.9L190 148.6L185.7 145.3C164.3 129.3 188.3 97.3 209.7 113.4Z",
};

/** A porta da garagem sobe com a rolagem e mostra onde tudo começou: uma cadeira, um espelho e uma navalha. */
export function Origem() {
  const raiz = useRef<HTMLElement>(null);

  useEffect(() => {
    const secao = raiz.current!, acha = <T extends Element>(s: string) => secao.querySelector<T>(s)!;
    const palco = acha<HTMLElement>(".garagem"), porta = acha<HTMLElement>(".porta"), placa = acha<HTMLElement>(".porta h2"), luz = acha<SVGGElement>(".luz"), conta = acha<HTMLElement>(".conta");
    const pouco = matchMedia("(prefers-reduced-motion: reduce)");
    let comeco = 0, antes = NaN, altura = 1, topo = 72, saiPlaca = 0, saiConta = 0;
    const mede = () => {
      altura = palco.offsetHeight || 1;
      topo = parseFloat(getComputedStyle(secao).scrollPaddingTop) || 72;
      comeco = (secao.getBoundingClientRect().top + scrollY) / altura;
      // os textos somem antes de passar por baixo do topo fixo
      saiPlaca = (placa.offsetTop - topo) / altura / 1.04;
      saiConta = secao.offsetHeight / altura - 1 + (conta.offsetTop - topo) / altura;
      antes = NaN;
    };
    const desenha = (T: number) => {
      const t = pouco.matches ? 9 : Math.min(2.6, Math.max(-0.1, T - comeco));
      if (t === antes) return;
      antes = t;
      const sobe = pouco.matches ? 0 : suave(fase(t, PORTA[0], PORTA[1]));
      porta.style.transform = `translateY(${(-sobe * 104).toFixed(3)}%)`;
      placa.style.opacity = (1 - fase(sobe, saiPlaca - 0.2, saiPlaca)).toFixed(3);
      luz.style.opacity = fase(t, LUZ[0], LUZ[1]).toFixed(3);
      const k = fase(t, TEXTO[0], TEXTO[1]);
      conta.style.opacity = (pouco.matches ? 1 : k * (1 - fase(t, saiConta - 0.12, saiConta))).toFixed(3);
      conta.style.transform = `translateY(${((1 - suave(k)) * 28).toFixed(2)}px)`;
      const tom = pouco.matches || sobe * 1.04 > 0.97 - (topo * 0.5) / altura ? "escuro" : "claro"; // o topo fixo acompanha o que está atrás dele
      if (secao.dataset.tom !== tom) secao.dataset.tom = tom;
    };
    mede();
    const guia = guiaPelaRolagem({ cena: desenha, passagens: [[comeco + PORTA[0], comeco + PORTA[1], 0.6]] });
    const vigia = new ResizeObserver(() => { mede(); guia.refaz(); });
    vigia.observe(document.body);
    return () => { guia.para(); vigia.disconnect(); };
  }, []);

  return (
    <section ref={raiz} className="origem no-escuro" data-tom="claro" aria-labelledby="titulo-origem">
      <span id="origem" className="chegada" tabIndex={-1} />
      <div className="garagem">
        <div className="tampa" aria-hidden="true" />
        <svg className="sala" viewBox="0 60 900 780" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
          <path fill="var(--noite)" d="M-3000 760H4000V1400H-3000Z" />
          <g className="luz">
            <path fill="var(--petroleo)" d="M462 176H578L850 780H190Z" />
            <ellipse fill="var(--azul)" cx="520" cy="780" rx="330" ry="34" />
          </g>
          <path stroke="var(--creme)" strokeWidth={5} d="M520 -1500V120" />
          <path fill="var(--creme)" d="M500 112H540L548 136C586 142 604 160 608 180H432C436 160 454 142 492 136Z" />
          <g className="espelho">
            <circle cx="150" cy="330" r="118" fill="var(--areia)" /><circle cx="150" cy="330" r="102" fill="var(--azul)" />
            <clipPath id="vidro"><circle cx="150" cy="330" r="102" /></clipPath>
            <g clipPath="url(#vidro)" fill="var(--creme)"><path d="M14 300L284 405V445L14 340Z" /><path d="M14 270L284 375V385L14 280Z" /></g>
          </g>
          <g transform="translate(20 470) scale(.72)"><path fill="var(--azul)" d={NAVALHA.lamina} /><path fill="var(--creme)" d={NAVALHA.cabo} /><circle cx={211.18} cy={139.69} r={6} /></g>
          <path fill="var(--areia)" d="M478 640H562V742H478Z" /><path d="M528 640H562V742H528Z" />
          <path fill="var(--areia)" d="M400 742H640L664 780H376Z" /><path d="M548 742H640L664 780H566Z" />
          <path fill="var(--areia)" d="M372 610L330 742H272V760H346L396 622Z" />
          <path fill="var(--creme)" d="M366 566H640C662 566 668 640 640 640H384C352 640 346 566 366 566Z" /><path fill="var(--azul)" d="M366 566H640C654 566 660 590 658 606H352C350 586 354 566 366 566Z" />
          <path fill="var(--azul)" d="M594 570L640 318C646 292 700 296 698 326L672 600C668 640 600 640 594 570Z" /><path d="M650 600L682 302C692 304 700 314 699 326L673 600C671 622 652 634 636 632Z" />
          <path fill="var(--areia)" d="M664 288H678L676 312H660Z" />
          <path fill="var(--creme)" d="M642 236C646 214 708 218 706 242L700 282C696 300 638 296 640 276Z" /><path d="M686 221C700 225 708 234 707 242L701 282C699 292 688 295 675 295Z" />
          <path fill="var(--creme)" d="M416 470H624V496H444V566H416Z" /><path fill="var(--azul)" d="M408 456H600V474H408Z" />
        </svg>
        <div className="conta">
          <p>Uma cadeira, um espelho e a navalha que era do avô do Davi.</p>
          <p>Nando trouxe a tesoura. Ítalo, a segunda cadeira. O nome veio da navalha: gume é o lado que corta.</p>
        </div>
        <div className="porta no-claro"><h2 id="titulo-origem">A Gume nasceu em uma garagem.</h2></div>
      </div>
    </section>
  );
}
