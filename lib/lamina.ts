// A lâmina de luz: um plano só, desenhado pela placa de vídeo. As cores saem todas da paleta.
export type Quadro = {
  x0: number; y0: number; angulo: number; // ponto por onde o fio passa, em px, e inclinação em radianos
  escala: number;                         // 1 = tela de 1600 px
  corte: number;                          // 0 em repouso, 1 com a tela toda raspada
  abre: number;                           // 0 fechada, 1 aberta
  brilho: number; forca: number;          // posição do reflexo ao longo do fio, em px, e intensidade
};

const VERTICE = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;
const FRAGMENTO = `
precision highp float;
uniform vec2 tela; uniform float dpr;
uniform vec3 fio; uniform float escala, corte, abre; uniform vec2 brilho;

const vec3 PRETO = vec3(0.);
const vec3 FUNDO = vec3(.012, .078, .090);
const vec3 PETROLEO = vec3(.039, .263, .294);
const vec3 AZUL = vec3(.086, .576, .647);
const vec3 AREIA = vec3(.847, .847, .753);
const vec3 CREME = vec3(.941, .941, .847);
const vec3 BRANCO = vec3(1.);

float acaso(vec2 v){ vec3 q = fract(vec3(v.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec3 passa(vec3 a, vec3 b, float de, float ate, float d){ return mix(a, b, clamp((d - de) / (ate - de), 0., 1.)); }

void main(){
  vec2 v = vec2(gl_FragCoord.x, tela.y * dpr - gl_FragCoord.y) / dpr - fio.xy;
  float s = sin(fio.z), c = cos(fio.z), d = (v.x * s - v.y * c) / escala, ao = v.x * c + v.y * s;
  float comprimento = length(tela), frente = abre * comprimento * 1.5 - comprimento * .12;
  float aceso = smoothstep(frente, frente - comprimento * .42, ao);
  float b = brilho.y * exp(-pow((ao - brilho.x) / (240. * escala), 2.));

  // sombra: do fio para o preto, passando pelo azul da marca
  float e = d / (max(aceso, .02) * (1. + .3 * b));
  vec3 sombra = passa(PRETO, FUNDO, -330., -190., e);
  sombra = passa(sombra, PETROLEO, -190., -105., e);
  sombra = passa(sombra, AZUL, -105., -45., e);
  sombra = passa(sombra, AREIA, -45., -9., e);
  sombra = passa(sombra, BRANCO, -9., 0., e) * smoothstep(0., .08, aceso);

  // luz: do fio para o azul. Conforme corta, o creme se estica até tomar a tela
  float f = d / (1. + 9. * corte * corte);
  vec3 luz = passa(BRANCO, CREME, 32. + 26. * b, 90. + 50. * b, f);
  luz = passa(luz, AREIA, 90. + 50. * b, 200., f);
  luz = passa(luz, AZUL, 200., 430., f);
  luz = passa(luz, PETROLEO, 430., 660., f);
  luz = mix(luz, CREME, smoothstep(.62, 1., corte) * smoothstep(20., 160., d));
  luz *= aceso;

  vec3 cor = d < 0. ? sombra : luz;
  vec2 g = floor(gl_FragCoord.xy / max(1., dpr * .75));
  float grao = acaso(g) + acaso(g + 71.7) + acaso(g + 193.1) - 1.5;
  cor += grao * (.004 + .075 * clamp(dot(cor, vec3(.333)) * 1.8, 0., 1.)) * (1. - smoothstep(.7, 1., corte));
  gl_FragColor = vec4(cor, 1.);
}`;

export function criaLamina(tela: HTMLCanvasElement) {
  const gl = tela.getContext("webgl", { alpha: false, antialias: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const monta = (tipo: number, codigo: string) => {
    const s = gl.createShader(tipo)!;
    gl.shaderSource(s, codigo);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, monta(gl.VERTEX_SHADER, VERTICE));
  gl.attachShader(prog, monta(gl.FRAGMENT_SHADER, FRAGMENTO));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(p);
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  const u = (n: string) => gl.getUniformLocation(prog, n);
  const onde = { tela: u("tela"), dpr: u("dpr"), fio: u("fio"), escala: u("escala"), corte: u("corte"), abre: u("abre"), brilho: u("brilho") };
  let w = 0, h = 0, dpr = 1;
  return {
    mede() {
      w = tela.clientWidth; h = tela.clientHeight; dpr = Math.min(devicePixelRatio || 1, 2);
      tela.width = Math.round(w * dpr); tela.height = Math.round(h * dpr);
      gl.viewport(0, 0, tela.width, tela.height);
    },
    desenha(q: Quadro) {
      gl.uniform2f(onde.tela, w, h);
      gl.uniform1f(onde.dpr, dpr);
      gl.uniform3f(onde.fio, q.x0, q.y0, q.angulo);
      gl.uniform1f(onde.escala, q.escala);
      gl.uniform1f(onde.corte, q.corte);
      gl.uniform1f(onde.abre, q.abre);
      gl.uniform2f(onde.brilho, q.brilho, q.forca);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
