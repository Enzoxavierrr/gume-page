export function clamp(v: number, a?: number, b?: number): number;
export function mix(a: number, b: number, k: number): number;
export function fase(t: number, a: number, b: number): number;
export function suave(k: number): number;
export function guiaPelaRolagem(o: {
  cena?: (t: number, estado: { calma: boolean; reduzido: boolean }) => void;
  cenas?: { nome: string; de: number; ate: number; sempre?: boolean }[];
  passagens?: [number, number, number?][] | null;
  ritmo?: number;
  salto?: number;
  paradas?: number[] | null;
}): { readonly T: number; readonly vh: number; refaz(): void; para(): void };
