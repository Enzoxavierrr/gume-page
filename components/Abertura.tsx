"use client";

import { useEffect, useRef } from "react";
import { Assinatura } from "./Marca";
import { Cortina } from "./Cortina";
import { criaLamina } from "@/lib/lamina";
import { clamp, fase, guiaPelaRolagem, suave } from "@/lib/rolagem";
import "./abertura.css";

const DA_MARCA = Math.atan2(42, 108); // a inclinação da barra do G
const CORTA = [0.06, 1.25] as const;  // trecho da rolagem, em telas, em que a lâmina atravessa

export function Abertura() {
  const raiz = useRef<HTMLElement>(null);

  useEffect(() => {
    const secao = raiz.current!;
    // a história sempre recomeça do corte
    history.scrollRestoration = "manual";
    scrollTo({ top: 0, behavior: "instant" });
    const acha = <T extends Element>(s: string) => secao.querySelector<T>(s)!;
    const palco = acha<HTMLElement>(".palco"), palavra = acha<HTMLElement>(".palavra");
    const escura = acha<HTMLElement>(".por-cortar"), clara = acha<HTMLElement>(".cortada"), papel = acha<HTMLElement>(".papel");
    const miudos = [...document.querySelectorAll<HTMLElement>("[data-tinta]")]; // inclui as peças do topo fixo, enquanto ele está sobre esta cena
    const lamina = criaLamina(acha<HTMLCanvasElement>("canvas"));
    const pouco = matchMedia("(prefers-reduced-motion: reduce)");
    if (!lamina) secao.classList.add("sem-placa");
    secao.classList.add("carregando");
    const cortina = acha<HTMLElement>(".cortina"), gesto = cortina.getAnimations({ subtree: true }); // o G e o corte

    let w = 1, h = 1, escala = 1, base = { x: 0, y: 0, a: 0 }, percurso = 1;
    let caixa = { x: 0, y: 0, w: 1 }, centros: { x: number; y: number }[] = [];
    let T = 0, meta = 0, atrasada = true, antes = 0, pedido = 0;
    let pronta = false;
    const alvo = { x: 0.62, y: 0.5, dentro: 0 }, mao = { ...alvo };

    const mede = () => {
      w = palco.clientWidth; h = palco.clientHeight;
      const emPe = w < h * 0.8;
      escala = emPe ? 0.62 : clamp(Math.min(w / 1600, h / 820), 0.55, 1.5);
      base = emPe ? { x: w * 0.04, y: 0, a: 0.86 } : { x: w * 0.206, y: h * 0.011, a: DA_MARCA };
      if (emPe) base.a = Math.atan2(h * 0.5, w * 0.96);
      percurso = base.x * Math.sin(base.a) + (h - base.y) * Math.cos(base.a) + 190 * escala;
      const p = palco.getBoundingClientRect(), r = palavra.getBoundingClientRect();
      caixa = { x: r.left - p.left, y: r.top - p.top, w: r.width };
      centros = miudos.map((m) => { const c = m.getBoundingClientRect(); return { x: c.left - p.left + c.width / 2, y: c.top - p.top + c.height / 2 }; });
      lamina?.mede();
    };

    // semiplano a partir do fio, em coordenadas da própria palavra
    const lado = (x0: number, y0: number, a: number, dist: number, sentido: number, ox: number, oy: number) => {
      const s = Math.sin(a), c = Math.cos(a), g = 9000;
      const px = x0 + s * dist - ox, py = y0 - c * dist - oy;
      return `polygon(${[[-g, 0], [g, 0], [g, g * sentido], [-g, g * sentido]].map(([t, n]) => `${(px + c * t + s * n).toFixed(1)}px ${(py + s * t - c * n).toFixed(1)}px`).join(",")})`;
    };

    const desenha = () => {
      const k = fase(T, CORTA[0], CORTA[1]), anda = percurso * (0.35 * k + 0.65 * k * k);
      const solto = 1 - suave(fase(k, 0, 0.35));
      const a = base.a + (mao.y - 0.5) * 0.05 * mao.dentro * solto;
      const x0 = base.x - Math.sin(base.a) * anda, y0 = base.y + Math.cos(base.a) * anda;
      const c = Math.cos(a), s = Math.sin(a);
      lamina?.desenha({ x0, y0, angulo: a, escala, corte: k, abre: 1, brilho: (mao.x * w - x0) * c + (mao.y * h - y0) * s, forca: mao.dentro * solto });

      // a parte cortada escorrega no sentido da lâmina e assenta quando o corte termina
      const desliza = Math.sin(Math.PI * k) * caixa.w * 0.035;
      escura.style.clipPath = lado(x0, y0, a, -3 * escala, -1, caixa.x, caixa.y);
      clara.style.clipPath = lado(x0, y0, a, 30 * escala, 1, caixa.x + c * desliza, caixa.y + s * desliza);
      clara.style.transform = `translate(${(c * desliza).toFixed(2)}px, ${(s * desliza).toFixed(2)}px)`;
      if (!lamina) papel.style.clipPath = lado(x0, y0, a, 0, 1, 0, 0);
      const sozinho = secao.getBoundingClientRect().bottom < 90; // a cena já passou: o topo fixo cuida da própria cor
      miudos.forEach((m, i) => { if (sozinho && !secao.contains(m)) return; const q = centros[i]; m.classList.toggle("no-claro", (q.x - x0) * s - (q.y - y0) * c > 0); });
    };

    const quadro = (agora: number) => {
      pedido = 0;
      const dt = Math.min(0.05, antes ? (agora - antes) / 1000 : 1 / 60);
      antes = agora;
      // rolou durante o carregamento: o corte espera a navalha e depois alcança a página sem pular
      if (atrasada && pronta) { T = Math.min(meta, T + dt * 1.5); atrasada = T < meta; }
      const puxa = 1 - Math.exp(-dt * 7);
      let resta = 0;
      for (const n of ["x", "y", "dentro"] as const) { mao[n] += (alvo[n] - mao[n]) * puxa; resta = Math.max(resta, Math.abs(alvo[n] - mao[n])); }
      desenha();
      if ((pronta && atrasada) || resta > 0.001) acorda(); else antes = 0;
    };
    const acorda = () => { pedido ||= requestAnimationFrame(quadro); };

    mede();
    const guia = guiaPelaRolagem({
      cena: (t: number) => { const fora = T > 2.5 && t > 2.5; meta = t; if (atrasada) return acorda(); T = t; if (!fora) desenha(); }, // fora da tela, não desenha
      passagens: [[CORTA[0], CORTA[1], 0.62]],
      paradas: [0, CORTA[1]],
    });
    // a página já está desenhada atrás das duas metades quando elas se abrem
    const comeca = () => { mede(); desenha(); requestAnimationFrame(() => { secao.classList.remove("carregando"); pronta = true; acorda(); }); };
    let vivo = true;
    Promise.allSettled([document.fonts.ready, ...gesto.map((g) => g.finished)]).then(() => { if (vivo) comeca(); });
    // quem já quer descer não espera: o gesto termina depressa, sem cortar
    const apressa = () => { gesto.forEach((g) => g.updatePlaybackRate(4)); };
    const pedeMais = ["wheel", "touchmove", "keydown"] as const;
    pedeMais.forEach((n) => addEventListener(n, apressa, { passive: true, once: true }));

    const mexe = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || pouco.matches) return;
      alvo.x = e.clientX / w; alvo.y = e.clientY / h; alvo.dentro = 1; acorda();
    };
    const sai = () => { alvo.dentro = 0; acorda(); };
    const vigia = new ResizeObserver(() => { mede(); guia.refaz(); desenha(); });
    vigia.observe(palco); vigia.observe(palavra);
    addEventListener("pointermove", mexe, { passive: true });
    document.documentElement.addEventListener("pointerleave", sai);
    return () => {
      vivo = false;
      pedeMais.forEach((n) => removeEventListener(n, apressa));
      guia.para(); vigia.disconnect(); cancelAnimationFrame(pedido);
      removeEventListener("pointermove", mexe);
      document.documentElement.removeEventListener("pointerleave", sai);
    };
  }, []);

  return (
    <section ref={raiz} id="inicio" data-tom="corte" tabIndex={-1} className="abertura carregando" aria-labelledby="nome">
      <div className="palco">
        <canvas aria-hidden="true" />
        <div className="papel" aria-hidden="true" />
        <h1 id="nome" className="sr">Gume, barbearia</h1>
        <div className="palavra" aria-hidden="true">
          <Assinatura className="por-cortar" />
          <Assinatura className="cortada" />
        </div>
        <noscript><style>{".cortina{display:none}.topo{opacity:1!important;visibility:visible!important}"}</style></noscript>
        <p className="canto" data-tinta>Barbearia</p>
        <div className="chamada">
          <p data-tinta>Corte, barba e navalha.</p>
        </div>
      </div>
      <Cortina />
    </section>
  );
}
