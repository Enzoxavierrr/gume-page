// O cabelo do degradê: alguns milhares de fios, cada um uma fita curva, desenhados de uma vez pela placa de vídeo.
// Tudo depende só da rolagem: o mesmo ponto da página dá sempre o mesmo corte.

/** Comprimento de cada pente, em mm: 4, 3, 2, 1 e máquina no zero. */
export const MEDIDAS = [13, 10, 6, 3, 0.7];
/** Onde cada pente começa, de 0 (alto do campo) a 1 (pé do campo), medido na inclinação da lâmina. */
export const DIVISAS = [0, 0.3, 0.44, 0.58, 0.74];
const PONTA = 0.3; // mm no pé do campo, depois de esfumado
const RASTRO = 8;  // pontos por onde a mão passou

export type Campo = { x: number; y: number; w: number; h: number; mm: number; fio: number; passo: number; angulo: number; beira: "esquerda" | "cima" };
export type Corte = {
  cresce: number;    // 0 pele, 1 cabelo inteiro
  varre: number[];   // até onde cada um dos quatro cortes já desceu; -1 se não começou
  esfuma: number;    // até onde o acabamento já subiu; 2 se não começou
  mao: Float32Array; // x, y, vx, vy de cada ponto do rastro
};

export const alcance = (c: Campo) => c.h + c.w * Math.tan(c.angulo);

function acaso(semente: number) {
  let s = semente;
  return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Raízes em grade embaralhada, do pé para o alto, para o fio de cima cobrir o de baixo. x, y e quatro sorteios. */
function planta(c: Campo) {
  const r = acaso(458), fios: number[] = [], sobra = c.mm * 13;
  for (let y = c.y + c.h + c.passo; y > c.y - (c.beira === "cima" ? 0 : sobra); y -= c.passo) {
    for (let x = c.x; x < c.x + c.w + sobra * 0.6; x += c.passo) {
      const px = x + r() * c.passo, py = y + r() * c.passo;
      // a linha do cabelo é irregular e rareia, em vez de acabar em régua
      const dentro = c.beira === "cima" ? py - c.y - 14 * Math.sin(px * 0.021) - 8 * Math.sin(px * 0.057) : px - c.x - c.passo * (3.6 * Math.sin(py * 0.0083 + 1) + 1.6 * Math.sin(py * 0.027));
      const sorte = r();
      if (dentro < 0 || Math.pow(dentro / (c.passo * (c.beira === "cima" ? 9 : 26)), 1.5) < sorte) { r(); r(); r(); r(); continue; }
      fios.push(px, py, r(), r(), r(), r());
    }
  }
  return new Float32Array(fios);
}

const VERTICE = `#version 300 es
precision highp float;
in vec2 v; in vec2 raiz; in vec4 ac;
uniform vec2 tela; uniform vec4 campo; uniform float mm, fio, angulo, cresce, esfuma, caindo;
uniform float medida[6], divisa[6], varre[4];
uniform vec4 mao[${RASTRO}];
out vec3 cor;

void main(){
  float inclina = tan(angulo), total = campo.w + campo.z * inclina;
  float u = (raiz.y - campo.y - (raiz.x - campo.x) * inclina + campo.z * inclina) / total;

  float degrau = medida[0], antes = degrau, queda = -1.;
  for (int k = 0; k < 4; k++) if (u > divisa[k + 1] && u < varre[k]) { antes = degrau; degrau = medida[k + 1]; queda = (varre[k] - u) * total; }
  float liso = medida[5];
  for (int k = 0; k < 5; k++) if (u >= divisa[k] && u < divisa[k + 1]) liso = mix(medida[k], medida[k + 1], (u - divisa[k]) / (divisa[k + 1] - divisa[k]));
  float L = mix(degrau, min(degrau, liso), smoothstep(esfuma - .01, esfuma + .05, u + (ac.x - .5) * .03));

  // nasce do pé para o alto; o alto só cresce quando a seção encosta no topo da tela, senão apareceria cortado reto
  float nasce = smoothstep(0., 1., clamp(cresce * 3. - (1. - clamp((raiz.y - campo.y) / campo.w, 0., 1.)) * 2., 0., 1.));
  float compr = L * mm * nasce * (.9 + .2 * ac.y);
  float grosso = fio * (.75 + .5 * ac.z) * smoothstep(0., .08, nasce);

  float rumo = angulo + (ac.x - .5) * .34 + .16 * sin(raiz.x * .006 + raiz.y * .004) + .1 * sin(raiz.y * .013 - raiz.x * .009);
  vec2 desce = vec2(-sin(rumo), cos(rumo));

  // acabado o degradê, o pé rareia até a pele, para a cena seguinte começar sem emenda
  float pe = smoothstep(1., .78, (raiz.y - campo.y) / campo.w);
  grosso *= mix(1., smoothstep(ac.w - .15, ac.w + .15, pe * 1.3 - .15), 1. - smoothstep(-.05, .5, esfuma));

  vec2 leva = vec2(0.);
  for (int i = 0; i < ${RASTRO}; i++) { vec2 d = raiz + desce * compr * .5 - mao[i].xy; leva += mao[i].zw * exp(-dot(d, d) / (90. * 90.)); }
  leva *= 1.5 / max(1.5, length(leva));

  vec2 p, lado;
  if (caindo > .5) {
    float corre = 300., some = 1. - queda / corre;
    float pedaco = (antes - degrau) * mm * (.5 + .5 * ac.y);
    if (queda < 0. || queda > corre || ac.w > .3) { gl_Position = vec4(2., 2., 0., 1.); return; }
    float giro = rumo + (ac.x - .5) * queda * .022;
    vec2 eixo = vec2(-sin(giro), cos(giro));
    vec2 meio = raiz + desce * (degrau * mm + pedaco * .5) + vec2((ac.z - .5) * queda * .5, queda * .3 + queda * queda * .0022 * ac.y);
    p = meio + eixo * (v.x - .5) * pedaco; lado = vec2(eixo.y, -eixo.x);
    grosso *= smoothstep(0., .35, some);
  } else {
    vec2 vai = normalize(desce + leva * .9), perp = vec2(vai.y, -vai.x);
    float curva = ((ac.w - .5) * .28 + .1) * v.x * v.x - dot(leva, perp) * .25 * v.x * (1. - v.x);
    p = raiz + (vai * v.x + perp * curva) * compr;
    lado = perp; grosso *= 1. - .55 * v.x;
  }
  p += lado * v.y * grosso * .5;
  gl_Position = vec4(p.x / tela.x * 2. - 1., 1. - p.y / tela.y * 2., 0., 1.);

  // preto, com alguns fios petróleo e um reflexo azul onde a luz da abertura bateria
  float luz = exp(-pow((u - .16 - .03 * sin(raiz.x * .012)) / .07, 2.)) * sin(3.1416 * v.x) * step(.45, ac.z);
  cor = mix(vec3(0.), vec3(.039, .263, .294), step(.86, ac.y) * .7);
  cor = mix(cor, vec3(.086, .576, .647), (luz * .7 + min(1., length(leva)) * .35 * step(.6, ac.z)) * smoothstep(3., 9., L));
}`;
const FRAGMENTO = `#version 300 es
precision mediump float; in vec3 cor; out vec4 sai; void main(){ sai = vec4(cor, 1.); }`;

const GOMOS = 6;

export function criaCabelo(tela: HTMLCanvasElement) {
  const gl = tela.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "high-performance" });
  return (gl && comPlaca(tela, gl)) || semPlaca(tela);
}

function comPlaca(tela: HTMLCanvasElement, gl: WebGL2RenderingContext) {
  const prog = gl.createProgram()!;
  for (const [tipo, codigo] of [[gl.VERTEX_SHADER, VERTICE], [gl.FRAGMENT_SHADER, FRAGMENTO]] as const) {
    const s = gl.createShader(tipo)!;
    gl.shaderSource(s, codigo); gl.compileShader(s); gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(prog)); return null; }
  gl.useProgram(prog);
  const u = (n: string) => gl.getUniformLocation(prog, n), onde = { tela: u("tela"), campo: u("campo"), mm: u("mm"), fio: u("fio"), angulo: u("angulo"), cresce: u("cresce"), esfuma: u("esfuma"), caindo: u("caindo"), varre: u("varre"), mao: u("mao") };
  gl.uniform1fv(u("medida"), [...MEDIDAS, PONTA]);
  gl.uniform1fv(u("divisa"), [...DIVISAS, 1]);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(Array.from({ length: GOMOS + 1 }, (_, i) => [i / GOMOS, -1, i / GOMOS, 1]).flat()), gl.STATIC_DRAW);
  const v = gl.getAttribLocation(prog, "v");
  gl.enableVertexAttribArray(v); gl.vertexAttribPointer(v, 2, gl.FLOAT, false, 0, 0);
  const raizes = gl.createBuffer(), raiz = gl.getAttribLocation(prog, "raiz"), ac = gl.getAttribLocation(prog, "ac");
  gl.bindBuffer(gl.ARRAY_BUFFER, raizes);
  for (const [a, n, salto] of [[raiz, 2, 0], [ac, 4, 8]]) { gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, n, gl.FLOAT, false, 24, salto); gl.vertexAttribDivisor(a, 1); }

  let fios = 0;
  return {
    mede(c: Campo) {
      const w = tela.clientWidth, h = tela.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2);
      tela.width = Math.round(w * dpr); tela.height = Math.round(h * dpr);
      gl.viewport(0, 0, tela.width, tela.height);
      const p = planta(c); fios = p.length / 6;
      gl.bufferData(gl.ARRAY_BUFFER, p, gl.STATIC_DRAW);
      gl.uniform2f(onde.tela, w, h); gl.uniform4f(onde.campo, c.x, c.y, c.w, c.h);
      gl.uniform1f(onde.mm, c.mm); gl.uniform1f(onde.fio, c.fio); gl.uniform1f(onde.angulo, c.angulo);
    },
    desenha(q: Corte) {
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(onde.cresce, q.cresce); gl.uniform1f(onde.esfuma, q.esfuma);
      gl.uniform1fv(onde.varre, q.varre); gl.uniform4fv(onde.mao, q.mao);
      gl.uniform1f(onde.caindo, 0); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, GOMOS * 2 + 2, fios);
      if (q.varre.some((s) => s > 0 && s < 1.3)) { gl.uniform1f(onde.caindo, 1); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, GOMOS * 2 + 2, fios); }
    },
  };
}

/** Sem placa de vídeo: os mesmos fios e o mesmo corte em 2D, sem os pedaços caindo nem a mão. */
function semPlaca(tela: HTMLCanvasElement) {
  const x = tela.getContext("2d");
  let fios = new Float32Array(), c: Campo | null = null;
  return {
    mede(campo: Campo) {
      c = campo; fios = planta(c);
      tela.width = tela.clientWidth; tela.height = tela.clientHeight;
    },
    desenha(q: Corte) {
      if (!x || !c) return;
      const t = Math.tan(c.angulo), total = alcance(c), m = [...MEDIDAS, PONTA], d = [...DIVISAS, 1];
      x.clearRect(0, 0, tela.width, tela.height); x.lineWidth = c.fio; x.beginPath();
      for (let i = 0; i < fios.length; i += 6) {
        const px = fios[i], py = fios[i + 1], u = (py - c.y - (px - c.x) * t + c.w * t) / total;
        let L = m[0];
        for (let k = 0; k < 4; k++) if (u > d[k + 1] && u < q.varre[k]) L = m[k + 1];
        if (u > q.esfuma) { const k = d.findIndex((a, j) => u >= a && u < (d[j + 1] ?? 9)); L = Math.min(L, k < 0 || k > 4 ? (u < 0 ? m[0] : PONTA) : m[k] + (m[k + 1] - m[k]) * ((u - d[k]) / (d[k + 1] - d[k]))); }
        const n = Math.min(1, Math.max(0, q.cresce * 3 - (1 - Math.min(1, Math.max(0, (py - c.y) / c.h))) * 2)), l = L * c.mm * n * (0.9 + 0.2 * fios[i + 3]), r = c.angulo + (fios[i + 2] - 0.5) * 0.34;
        if (n > 0.02) { x.moveTo(px, py); x.lineTo(px - Math.sin(r) * l, py + Math.cos(r) * l); }
      }
      x.stroke();
    },
  };
}

/** O rastro da mão: cada ponto empurra os fios em volta e perde a força em cerca de um segundo. */
export function criaMao() {
  const dados = new Float32Array(RASTRO * 4), pontos: { x: number; y: number; vx: number; vy: number; t: number }[] = [];
  let ult: { x: number; y: number } | null = null;
  return {
    dados,
    passa(x: number, y: number, agora: number) {
      if (ult) {
        const dx = x - ult.x, dy = y - ult.y, d = Math.hypot(dx, dy);
        if (d < 22) return;
        const f = Math.min(1, d / 40) / d;
        pontos.push({ x, y, vx: dx * f, vy: dy * f, t: agora });
        if (pontos.length > RASTRO) pontos.shift();
      }
      ult = { x, y };
    },
    solta() { ult = null; },
    /** Atualiza as forças e diz se ainda há algo se mexendo. */
    vive(agora: number) {
      dados.fill(0);
      while (pontos.length && agora - pontos[0].t > 1800) pontos.shift();
      pontos.forEach((p, i) => { const s = (agora - p.t) / 1000, f = Math.min(1, s / 0.12) * Math.exp(-s * 2.6) * 1.3; dados.set([p.x, p.y, p.vx * f, p.vy * f], i * 4); });
      return pontos.length > 0;
    },
  };
}
