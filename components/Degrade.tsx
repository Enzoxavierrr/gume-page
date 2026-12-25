"use client";

import { useEffect, useRef } from "react";
import { DIVISAS, alcance, criaCabelo, criaMao, type Campo } from "@/lib/cabelo";
import { clamp, fase, guiaPelaRolagem, mix, suave } from "@/lib/rolagem";
import "./degrade.css";

const DA_MARCA = Math.atan2(42, 108); // a inclinação da barra do G
const PENTES = [["4", "13 mm"], ["3", "10 mm"], ["2", "6 mm"], ["1", "3 mm"], ["0", "sem pente"]];

// roteiro em alturas de tela, a partir do momento em que a cena prende
const CRESCE = [-0.8, 0.08] as const;
const CORTES = [0.15, 0.72, 1.29, 1.86].map((a) => [a, a + 0.52] as const);
const ESFUMA = [2.48, 3.02] as const;
const CHEGA = 0.26; // parte de cada corte em que a ferramenta entra pelo lado

export function Degrade() {
  const raiz = useRef<HTMLElement>(null);

  useEffect(() => {
    const secao = raiz.current!, acha = <T extends Element>(s: string) => secao.querySelector<T>(s)!;
    const palco = acha<HTMLElement>(".mesa"), tela = acha<HTMLCanvasElement>("canvas"), numero = acha<HTMLElement>(".numero");
    const numeros = [...numero.children] as HTMLElement[], pente = acha<SVGGElement>(".pente"), dentes = acha<SVGPathElement>(".dentes"), marca = acha<SVGTextElement>(".pente text"), fio = acha<SVGGElement>(".fio-zero"), aco = acha<SVGPathElement>(".aco"), gume = acha<SVGPathElement>(".gume");
    const cabelo = criaCabelo(tela), mao = criaMao(), pouco = matchMedia("(prefers-reduced-motion: reduce)");
    secao.classList.add("guiada");

    let campo: Campo = { x: 0, y: 0, w: 1, h: 1, mm: 1, fio: 1, passo: 9, angulo: DA_MARCA, beira: "esquerda" };
    let t = -1, comeco = 0, caixa = { w: 1, h: 1 }, escala = 1, pedido = 0;

    const mede = () => {
      const w = palco.clientWidth, h = palco.clientHeight, emPe = w < h * 0.8;
      escala = emPe ? 0.6 : clamp(h / 900, 0.6, 1.5);
      const x = emPe ? 0 : w * 0.4, y = emPe ? h * 0.47 : 0;
      campo = { x, y, w: w - x, h: h - y, mm: (emPe ? 7.4 : 11.5 * escala), fio: emPe ? 1.7 : 2.3 * escala, passo: emPe ? 6.4 : 9.4 * escala, angulo: DA_MARCA, beira: emPe ? "cima" : "esquerda" };
      caixa = { w: numero.clientWidth, h: numero.clientHeight };
      cabelo.mede(campo);

      // pente e lâmina têm o comprimento do campo; a ponta esquerda fica à vista
      const L = campo.w / Math.cos(DA_MARCA) / escala + 160, passo = 17;
      let d = `M14 -112H${L}V0`;
      for (let a = L; a > 40; a -= passo) d += `H${(a - 7).toFixed(1)}V-50A5 5 0 0 0 ${(a - passo).toFixed(1)} -50V0`;
      dentes.setAttribute("d", d + "H12Q4 0 3 -10L0 -98Q0 -112 14 -112Z");
      aco.setAttribute("d", `M0 0H${L}V-${(L * 0.09).toFixed(1)}Z`);
      gume.setAttribute("d", `M0 0H${L}`);
    };

    // põe a ferramenta com o fio na altura `u` do campo, afastada `lado` px ao longo da própria inclinação
    const poe = (el: SVGGElement, u: number, lado: number, vira = 1) => {
      const c = Math.cos(DA_MARCA), s = Math.sin(DA_MARCA), x = campo.x - 46 * escala, y = campo.y + u * alcance(campo) - campo.w * Math.tan(DA_MARCA) - 46 * escala * Math.tan(DA_MARCA);
      el.setAttribute("transform", `translate(${(x + c * lado).toFixed(2)} ${(y + s * lado).toFixed(2)}) rotate(${(DA_MARCA * 180 / Math.PI).toFixed(3)}) scale(${escala.toFixed(4)} ${(escala * vira).toFixed(4)})`);
    };

    const desenha = () => {
      const fora = campo.w * 1.35 + 80, varre = [-1, -1, -1, -1], passou = [1, 0, 0, 0, 0];
      let comPente = -1, u = 0, lado = 0;
      CORTES.forEach(([a, b], k) => {
        const p = fase(t, a, b);
        if (p <= 0) return;
        const chega = fase(p, 0, CHEGA), desce = fase(p, CHEGA, 1), onde = mix(DIVISAS[k + 1], 1.38, desce);
        varre[k] = desce > 0 ? onde : -1;
        passou[k + 1] = fase(desce, 0.06, 0.66);
        if (p < 1) { comPente = k; u = onde; lado = fora * Math.pow(1 - chega, 2.2); }
      });
      const e = fase(t, ESFUMA[0], ESFUMA[1]), sobe = fase(e, 0, 0.78), limpa = mix(1.06, -0.05, sobe);
      const some = suave(fase(e, 0.55, 1));

      cabelo.desenha({ cresce: fase(t, CRESCE[0], CRESCE[1]), varre, esfuma: e > 0 ? limpa : 2, mao: mao.dados });

      pente.style.display = comPente >= 0 && comPente < 3 ? "" : "none";
      if (comPente >= 0 && comPente < 3) { poe(pente, u, lado); marca.textContent = PENTES[comPente + 1][0]; }
      fio.style.display = comPente === 3 || (e > 0 && e < 1) ? "" : "none";
      if (comPente === 3) poe(fio, u, lado);
      else if (e > 0 && e < 1) poe(fio, limpa, fora * some, -1);

      // o número é cortado pela mesma lâmina: acima do fio já é o pente novo
      const c = Math.cos(DA_MARCA), s = Math.sin(DA_MARCA), alto = -caixa.w * s - 20, baixo = caixa.h * c + 20;
      const linha = (k: number) => mix(alto, baixo, k);
      numeros.forEach((n, i) => {
        const p = passou[i], prox = passou[i + 1] ?? 0, visivel = p > 0 && prox < 1;
        n.style.visibility = visivel ? "visible" : "hidden";
        if (!visivel) return;
        const cima = prox > 0 ? linha(prox) + 3 : -9000, pe = p < 1 ? linha(p) - 3 : 9000, g = 9000, d = Math.sin(Math.PI * p) * caixa.w * 0.07 * (p < 1 ? 1 : 0);
        n.style.clipPath = p >= 1 && prox <= 0 ? "none" : `polygon(${[[-g, cima], [g, cima], [g, pe], [-g, pe]].map(([a, q]) => `${(c * a - s * q).toFixed(1)}px ${(s * a + c * q).toFixed(1)}px`).join(",")})`;
        n.style.transform = d ? `translate(${(c * d).toFixed(2)}px, ${(s * d).toFixed(2)}px)` : "none";
      });
      secao.classList.toggle("sem-marca", t >= ESFUMA[0] + 0.12);
    };

    const perto = () => t > -1.05 && t < 5;
    const quadro = (agora: number) => {
      pedido = 0;
      const segue = mao.vive(agora);
      desenha();
      if (segue) pedido = requestAnimationFrame(quadro);
    };
    const acorda = () => { pedido ||= requestAnimationFrame(quadro); };

    mede();
    const vh = () => palco.offsetHeight || 1;
    comeco = secao.offsetTop / vh();
    const guia = guiaPelaRolagem({
      cena: (T: number) => {
        const novo = pouco.matches ? ESFUMA[1] : T - comeco, antes = perto();
        t = novo;
        if (perto() || antes) desenha();
      },
      passagens: [[comeco + CRESCE[0], comeco + ESFUMA[1], 0.6]],
    });

    const mexe = (e: PointerEvent) => {
      if (pouco.matches || !perto()) return;
      const r = palco.getBoundingClientRect();
      mao.passa(e.clientX - r.left, e.clientY - r.top, performance.now()); acorda();
    };
    const solta = () => mao.solta();
    const vigia = new ResizeObserver(() => { mede(); comeco = secao.offsetTop / vh(); guia.refaz(); desenha(); });
    vigia.observe(palco); vigia.observe(numero);
    palco.addEventListener("pointermove", mexe, { passive: true });
    palco.addEventListener("pointerleave", solta); palco.addEventListener("pointercancel", solta);
    return () => {
      guia.para(); vigia.disconnect(); cancelAnimationFrame(pedido);
      palco.removeEventListener("pointermove", mexe);
      palco.removeEventListener("pointerleave", solta); palco.removeEventListener("pointercancel", solta);
    };
  }, []);

  return (
    <section ref={raiz} id="degrade" data-tom="cabelo" tabIndex={-1} className="degrade no-claro" aria-labelledby="titulo-degrade">
      <div className="mesa">
        <canvas aria-hidden="true" />
        <svg className="ferramenta" aria-hidden="true">
          <g className="pente" style={{ display: "none" }}><path className="dentes" /><text x="34" y="-68">3</text></g>
          <g className="fio-zero" style={{ display: "none" }}><path className="aco" /><path className="gume" /></g>
        </svg>
        <div className="dizeres">
          <h2 id="titulo-degrade">Do quatro ao zero.</h2>
          <p>Cada pente deixa um degrau. O bom degradê some com ele.</p>
        </div>
        <div className="numero" aria-hidden="true">
          {PENTES.map(([n, mm]) => <div key={n}><b>{n}</b><span>{mm}</span></div>)}
        </div>
      </div>
    </section>
  );
}
