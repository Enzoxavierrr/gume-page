// Encanamento de página guiada pela rolagem, sem dependências e sem aparência.
// Saiu das páginas do Audi e do portfólio, onde curou piscada e travada na rolagem rápida.
//
//   import { guiaPelaRolagem, letraGigante, pausaSemUso, escolheNitidez, fase, suave, mix } from './rolagem.js';
//
// T é a rolagem em alturas de tela: 0 no topo, 2.5 depois de duas telas e meia.

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a, b, k) => a + (b - a) * k;
// quanto do trecho [a, b] já passou, de 0 a 1
export const fase = (t, a, b) => clamp((t - a) / (b - a));
export const suave = (k) => k * k * (3 - 2 * k);

/**
 * Chama `cena(T, { calma, reduzido })` sempre que a cena precisa mudar.
 *
 * Na rolagem brusca as cenas passariam em dois ou três quadros e a tela piscaria. Aqui a página rola na velocidade da pessoa
 * e só a cena tem velocidade máxima. Onde nada se move ela corre, então o atraso quase não aparece.
 * Um salto de verdade (tecla End, link do menu) vai direto.
 *
 * cenas      [{ nome, de, ate, sempre }]  liga a classe `c-nome` no <body> entre `de` e `ate`. Com pressa ela não entra, a não ser com `sempre: true`.
 *                                         Elementos com data-cena="nome" ficam `inert` fora da cena, para o Tab não cair em controle invisível.
 * passagens  [[de, ate, freio]]           trechos em que algo se move. Sem a lista, o limite vale na página toda. `freio` menor que 1 segura mais.
 * ritmo      alturas de tela por segundo dentro das passagens
 * salto      distância, em telas, que conta como salto
 * paradas    [T, T, ...]                  com movimento reduzido, a cena só assume estes momentos, sem câmera voando
 */
export function guiaPelaRolagem({ cena, cenas = [], passagens = null, ritmo = 3.2, salto = 1.2, paradas = null }) {
  const corpo = document.body, pouco = matchMedia('(prefers-reduced-motion: reduce)'), bordas = (passagens ?? []).flatMap(([a, b]) => [a, b]);
  // 100lvh não muda quando a barra do navegador do celular some, então a cena não dá um pulo
  const regua = Object.assign(document.createElement('i'), { ariaHidden: 'true' }); regua.style.cssText = 'position:fixed;top:0;left:0;width:0;height:100vh;height:100lvh;visibility:hidden;pointer-events:none'; corpo.append(regua);
  const controles = [...document.querySelectorAll('[data-cena]')];
  let vh = 1, T = 0, meta = 0, calma = true, pedido = 0, antes = 0, corte = 0;
  const mede = () => { vh = regua.offsetHeight || innerHeight; };
  const onde = () => Math.max(0, scrollY) / vh;
  const noMomento = (t) => (pouco.matches && paradas?.length ? paradas.reduce((m, p) => (Math.abs(p - t) < Math.abs(m - t) ? p : m)) : t);

  function mostra() {
    const t = noMomento(T), ativas = new Set();
    for (const c of cenas) { const ligada = t >= c.de && t < c.ate && (calma || c.sempre); if (ligada) ativas.add(c.nome); }
    for (const nome of new Set(cenas.map((c) => c.nome))) corpo.classList.toggle('c-' + nome, ativas.has(nome));
    for (const el of controles) el.inert = !ativas.has(el.dataset.cena);
    cena?.(t, { calma, reduzido: pouco.matches });
  }

  function anda(dt) {
    const s = Math.sign(meta - T), v = ritmo * clamp(Math.abs(meta - T) / 4, 1, 1.7);
    for (let resta = dt, i = 0; i < 4 && resta > 1e-6 && T !== meta; i++) {
      const passa = passagens?.find(([a, b]) => (s > 0 ? T >= a && T < b : T > a && T <= b));
      const frente = bordas.filter((b) => (b - T) * s > 0), fim = frente.length ? (s > 0 ? Math.min(...frente) : Math.max(...frente)) : meta;
      const ate = s > 0 ? Math.min(meta, fim) : Math.max(meta, fim), vel = !passagens || passa ? v * (passa?.[2] ?? 1) : v * 3, falta = Math.abs(ate - T);
      if (vel * resta >= falta) { T = ate; resta -= falta / vel; } else { T += s * vel * resta; resta = 0; }
    }
  }

  function quadro(agora) {
    pedido = 0; const dt = Math.min(0.05, antes ? (agora - antes) / 1000 : 1 / 60); antes = agora;
    const novo = onde(), pulou = Math.abs(novo - meta) > salto; meta = novo;
    if (pulou) { // corte seco: o texto da cena que ficou para trás some junto com ela
      corpo.style.setProperty('--some', '0s'); clearTimeout(corte); corte = setTimeout(() => corpo.style.removeProperty('--some'), 150);
    }
    if (pulou || pouco.matches) T = meta; else anda(dt);
    calma = Math.abs(meta - T) < (calma ? 1.6 : 0.7); // entra com folga e sai com folga, para o texto não ficar piscando no limite
    mostra(); if (T !== meta) acorda(); else antes = 0; // parado, o laço dorme
  }
  const acorda = () => { pedido ||= requestAnimationFrame(quadro); };
  const refaz = () => { mede(); T = meta = onde(); calma = true; mostra(); };

  addEventListener('scroll', acorda, { passive: true }); addEventListener('resize', refaz); pouco.addEventListener('change', refaz); refaz();
  return { get T() { return noMomento(T); }, get vh() { return vh; }, refaz, para() { cancelAnimationFrame(pedido); removeEventListener('scroll', acorda); removeEventListener('resize', refaz); pouco.removeEventListener('change', refaz); regua.remove(); } };
}

/**
 * Ajusta o tamanho da letra para o texto ocupar uma fração da largura do espaço, medindo o texto de verdade.
 * Serve para uma linha ou para palavras empilhadas (cada uma em um elemento de bloco). `altura` é o limite em pixels ou uma função.
 */
export function letraGigante(el, { largura = 0.94, altura = Infinity, espaco = el.parentElement } = {}) {
  function ajusta() {
    const copia = el.cloneNode(true); copia.removeAttribute('id'); copia.setAttribute('aria-hidden', 'true');
    copia.style.cssText += ';position:absolute;visibility:hidden;width:max-content;max-width:none;white-space:nowrap;transform:none;transition:none;animation:none;pointer-events:none';
    el.after(copia); let px = 100; const e = getComputedStyle(espaco), cabe = espaco.clientWidth - parseFloat(e.paddingLeft) - parseFloat(e.paddingRight), teto = typeof altura === 'function' ? altura() : altura;
    // duas voltas: em fonte com tamanho óptico, a largura não cresce na mesma proporção da letra
    for (let i = 0; i < 2; i++) { copia.style.fontSize = px + 'px'; px *= Math.min((cabe * largura) / copia.offsetWidth, teto / copia.offsetHeight); }
    copia.remove(); el.style.fontSize = px.toFixed(2) + 'px';
  }
  let w = 0; const vigia = new ResizeObserver(() => { if (espaco.clientWidth !== w) { w = espaco.clientWidth; ajusta(); } });
  vigia.observe(espaco); document.fonts.ready.then(ajusta);
  return { ajusta, para: () => vigia.disconnect() };
}

/**
 * Desliga o que desenha (canvas, Spline, vídeo) fora da tela, com a aba escondida e durante a rolagem rápida.
 * Congela no quadro atual e volta quando a página acalma. Em uma cena que é a própria página, use guiaPelaRolagem, não isto.
 */
export function pausaSemUso(el, { liga, desliga, rapido = 0.9, volta = 140 }) {
  let visivel = false, correndo = false, ligado = null, y = scrollY, t = performance.now(), calma = 0;
  const decide = () => { const sim = visivel && !document.hidden && !correndo; if (sim !== ligado) { ligado = sim; sim ? liga() : desliga(); } };
  const rola = () => {
    const agora = performance.now(), vel = Math.abs(scrollY - y) / Math.max(1, agora - t); y = scrollY; t = agora; // px por ms
    if (vel > rapido) correndo = true; if (!correndo) return; decide(); clearTimeout(calma); calma = setTimeout(() => { correndo = false; decide(); }, volta);
  };
  const vigia = new IntersectionObserver(([e]) => { visivel = e.isIntersecting; decide(); }, { rootMargin: '10%' });
  vigia.observe(el); addEventListener('scroll', rola, { passive: true }); document.addEventListener('visibilitychange', decide);
  return () => { vigia.disconnect(); removeEventListener('scroll', rola); document.removeEventListener('visibilitychange', decide); };
}

/**
 * Mede a placa de vídeo com a cortina ainda fechada e devolve a nitidez (pixel ratio) que ela aguenta com folga.
 * Escolha antes de abrir e não mude depois: trocar de qualidade à vista parece defeito.
 *
 * pesadas  lista de funções, cada uma desenha uma das cenas mais pesadas na nitidez cheia
 * gl       o contexto WebGL, para esperar a placa terminar de verdade
 */
export async function escolheNitidez({ pesadas, gl, maxima = 2, folga = 8, limite = 14 }) {
  const cheia = Math.min(devicePixelRatio || 1, maxima), ponto = new Uint8Array(4), solta = () => new Promise((r) => setTimeout(r)); let custo = 0;
  const desenha = (f) => { const t = performance.now(); f(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, ponto); return performance.now() - t; };
  for (const f of pesadas) {
    let melhor = 1e3; // em fatias curtas, para a abertura não engasgar. A placa parada anda devagar: ela esquenta e vale o melhor tempo
    for (let i = 0; i < 3; i++) { const fim = performance.now() + 30; do melhor = Math.min(melhor, desenha(f)); while (performance.now() < fim); await solta(); }
    custo = Math.max(custo, melhor);
  }
  const em = (d) => 1 + Math.max(0, custo - 1) * (d / cheia) ** 2; // o tempo cresce com o número de pixels
  let d = [cheia, 1.75, 1.5, 1.25, 1].filter((n) => n <= cheia).find((n) => em(n) <= folga) ?? 1;
  if (d < 1.5 && cheia >= 1.5 && em(1.5) <= limite) d = 1.5; // abaixo de 1,5 a perda aparece
  return { nitidez: d, custo, sobra: em(d) <= limite }; // sem sobra, corte reflexo e sombra
}
