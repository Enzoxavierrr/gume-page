// Agenda de exemplo. Nada aqui é salvo nem enviado: quando o back-end existir, só este arquivo muda de fonte.

export const SERVICOS = [
  { id: "corte", nome: "Corte", pronto: "Corte confirmado", minutos: 30, preco: 60 },
  { id: "barba", nome: "Barba", pronto: "Barba confirmada", minutos: 30, preco: 45 },
  { id: "completo", nome: "Corte e barba", pronto: "Corte e barba confirmados", minutos: 60, preco: 95 },
  { id: "pezinho", nome: "Pezinho", pronto: "Pezinho confirmado", minutos: 30, preco: 25 },
] as const;

export const BARBEIROS = [
  { id: "davi", nome: "Davi" },
  { id: "nando", nome: "Nando" },
  { id: "italo", nome: "Ítalo" },
] as const;

export const TANTO_FAZ = "qualquer";
const ABRE = 9 * 60, FECHA = 20 * 60, PASSO = 30;

export const FUNCIONA = `Segunda a sábado, das ${ABRE / 60}h às ${FECHA / 60}h`;

/** Início de cada meia hora do dia, em minutos. */
export const HORAS = Array.from({ length: (FECHA - ABRE) / PASSO }, (_, i) => ABRE + i * PASSO);
export const relogio = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

export type Dia = { chave: number; data: Date; hoje: boolean; aberto: boolean };
const ADIANTE = 60; // até quantos dias para a frente dá para marcar

export const nomeDoMes = (d: Date) => d.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
export const porExtenso = (d: Date) => d.toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });

/** Os dias de um mês, com `salto` meses a partir do atual. Domingo não abre, e hoje fecha quando o expediente acaba. */
export function diasDoMes(agora: Date, salto: number): Dia[] {
  const ano = agora.getFullYear(), mes = agora.getMonth() + salto, hoje = new Date(ano, agora.getMonth(), agora.getDate());
  const limite = new Date(ano, agora.getMonth(), agora.getDate() + ADIANTE), acabou = agora.getHours() * 60 + agora.getMinutes() >= FECHA - PASSO;
  return Array.from({ length: new Date(ano, mes + 1, 0).getDate() }, (_, i) => {
    const data = new Date(ano, mes, i + 1), eHoje = data.getTime() === hoje.getTime();
    return { chave: chaveDe(data), data, hoje: eHoje, aberto: data.getDay() !== 0 && data >= hoje && data <= limite && !(eHoje && acabou) };
  });
}
/** Quantos meses o calendário deixa avançar. */
export const mesesAdiante = (agora: Date) => { const f = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + ADIANTE); return (f.getFullYear() - agora.getFullYear()) * 12 + f.getMonth() - agora.getMonth(); };

export const chaveDe = (d: Date) => d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
export const dataDe = (chave: number) => new Date(Math.floor(chave / 10000), Math.floor(chave / 100) % 100 - 1, chave % 100);

function sorte(a: number, b: number, c: number) {
  let t = Math.imul(a ^ (b * 7919), 2654435761) ^ Math.imul(c + 101, 1597334677);
  t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

const minutosDe = (servico: string) => SERVICOS.find((s) => s.id === servico)!.minutos;
const almocoDe = (barbeiro: number) => 12 * 60 + barbeiro * 30;
const noAlmoco = (barbeiro: number, hora: number) => hora >= almocoDe(barbeiro) && hora < almocoDe(barbeiro) + 60;
const deExemplo = (barbeiro: number, dia: number, hora: number) => hora < FECHA && !noAlmoco(barbeiro, hora) && sorte(dia, barbeiro + 1, hora) < 0.36;

// as pessoas são inventadas
const CLIENTES = ["Rafael M.", "Bruno S.", "Caio F.", "Diego A.", "Lucas P.", "Mateus R.", "Vitor N.", "Igor B.", "João C.", "Pedro L.", "André G.", "Thiago O.", "Felipe D.", "Gustavo H.", "Renan V.", "Samuel T.", "Otávio J.", "Leandro M.", "Murilo S.", "Daniel F.", "Cauê R.", "Hugo P.", "Artur B.", "Marcos A.", "Fábio C.", "Jonas L.", "Wesley G.", "Rodrigo N.", "Alan D.", "Yuri O.", "Emerson V."];
const RAPIDOS = ["corte", "corte", "barba", "pezinho"];

export type Compromisso = { id: string; barbeiro: string; dia: number; hora: number; cliente: string; servico: string; situacao: "marcado" | "concluido" | "cancelado"; novo?: boolean };

/** Os horários de exemplo de um dia: o mesmo dia tem sempre os mesmos. */
const guardados = new Map<number, Compromisso[]>();
function exemplosDe(dia: number) {
  let lista = guardados.get(dia);
  if (lista) return lista;
  let vez = Math.floor(sorte(dia, 9, 9) * CLIENTES.length); // anda de 7 em 7 em uma lista de 31: ninguém se repete no dia
  lista = BARBEIROS.flatMap((b, i) => {
    const dele: Compromisso[] = [];
    for (let h = ABRE; h < FECHA; h += PASSO) {
      if (!deExemplo(i, dia, h)) continue;
      const longo = deExemplo(i, dia, h + PASSO) && sorte(dia + 1, i + 1, h) < 0.7;
      const servico = longo ? "completo" : RAPIDOS[Math.floor(sorte(dia + 2, i + 1, h) * RAPIDOS.length)];
      dele.push({ id: `${dia}-${b.id}-${h}`, barbeiro: b.id, dia, hora: h, cliente: CLIENTES[(vez += 7) % CLIENTES.length], servico, situacao: "marcado" });
      if (longo) h += PASSO;
    }
    return dele;
  });
  guardados.set(dia, lista);
  return lista;
}

// o que mudou nesta visita, pelo cliente ou pelo dono. Fica só na memória da página: recarregou, sumiu
const mudados = new Map<string, Compromisso>();
const ouvintes = new Set<() => void>();
let versao = 0;
export const versaoDaAgenda = () => versao;
export const ouveAgenda = (f: () => void) => { ouvintes.add(f); return () => { ouvintes.delete(f); }; };
/** Grava a nova forma de um horário. Para desfazer, basta gravar a anterior. */
export function grava(c: Compromisso) { mudados.set(c.id, c); versao++; ouvintes.forEach((f) => f()); }
export const marca = (n: Pick<Compromisso, "barbeiro" | "dia" | "hora" | "cliente" | "servico">) => grava({ ...n, id: `novo-${versao}`, situacao: "marcado", novo: true });

const compromissosDe = (dia: number) => [...exemplosDe(dia).filter((c) => !mudados.has(c.id)), ...[...mudados.values()].filter((c) => c.dia === dia && c.situacao !== "cancelado")];
const ocupado = (barbeiro: number, dia: number, hora: number, menos?: string) => noAlmoco(barbeiro, hora)
  || compromissosDe(dia).some((c) => c.id !== menos && c.barbeiro === BARBEIROS[barbeiro].id && hora >= c.hora && hora < c.hora + minutosDe(c.servico));

/** Quem consegue atender nesse horário do começo ao fim do serviço. `menos` é o horário que está sendo remarcado. */
export function quemPode(q: { barbeiro: string; minutos: number; dia: Pick<Dia, "chave" | "hoje">; hora: number; agora: Date; menos?: string }) {
  if (q.hora + q.minutos > FECHA) return null;
  if (q.dia.hoje && q.hora <= q.agora.getHours() * 60 + q.agora.getMinutes()) return null;
  return BARBEIROS.find((b, i) => {
    if (q.barbeiro !== TANTO_FAZ && q.barbeiro !== b.id) return false;
    for (let h = q.hora; h < q.hora + q.minutos; h += PASSO) if (ocupado(i, q.dia.chave, h, q.menos)) return false;
    return true;
  }) ?? null;
}

export type DiaDoDono = { chave: number; data: Date; hoje: boolean };

/** A semana de segunda a sábado, com `salto` semanas a partir da atual. */
export function semanaDe(agora: Date, salto: number): DiaDoDono[] {
  const volta = agora.getDay() === 0 ? -1 : agora.getDay() - 1; // no domingo, já mostra a semana que começa
  return Array.from({ length: 6 }, (_, i) => {
    const data = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() - volta + i + salto * 7);
    return { chave: chaveDe(data), data, hoje: chaveDe(data) === chaveDe(agora) };
  });
}

/** O dia inteiro, uma lista por barbeiro. */
export function agendaDoDia(dia: number) {
  const todos = compromissosDe(dia).sort((x, y) => x.hora - y.hora);
  return BARBEIROS.map((b, i) => ({
    ...b, almoco: almocoDe(i), livres: HORAS.filter((h) => !ocupado(i, dia, h)),
    horarios: todos.filter((c) => c.barbeiro === b.id).map((c) => ({ c, minutos: minutosDe(c.servico) })),
  }));
}
