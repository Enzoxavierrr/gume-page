import { flushSync } from "react-dom";

/** Leva a uma parte da página em um corte só: a tela nova entra pela inclinação da lâmina, em vez de atravessar a página inteira. */
export function vaiPara(id: string, antes?: () => void) {
  const destino = document.getElementById(id);
  if (!destino) return;
  const vai = () => {
    if (antes) flushSync(antes);
    destino.scrollIntoView({ behavior: "instant" }); // sem âncora no endereço, para a recarga voltar ao topo
    destino.focus({ preventScroll: true });
  };
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return vai();
  document.documentElement.classList.add("corta-tela");
  document.startViewTransition(vai).finished.finally(() => document.documentElement.classList.remove("corta-tela"));
}

const ESCOLHE = "gume:barbeiro";
/** Quem clica em um barbeiro chega à agenda com ele já marcado. */
export function agendaCom(id: string) { dispatchEvent(new CustomEvent(ESCOLHE, { detail: id })); vaiPara("agendar"); }
export function aoEscolherBarbeiro(f: (id: string) => void) {
  const ouve = (e: Event) => f((e as CustomEvent<string>).detail);
  addEventListener(ESCOLHE, ouve);
  return () => removeEventListener(ESCOLHE, ouve);
}
