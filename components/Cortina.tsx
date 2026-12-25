// O G em duas peças: o arco é o cabo, a barra é a lâmina. Juntas, dão o traçado oficial.
const CABO = "M187.4 68.6A84 84 0 1 0 206.42 158.1"; // a linha do meio do arco, para ele se desenhar em um traço
const LAMINA = "M230.06 108L80 108L188.14 149.89L225.73 163.57A104 104 0 0 0 230.06 108Z";

const Letra = () => (
  <svg viewBox="24 24 208 208">
    <path className="cabo" d={CABO} pathLength={1} />
    <path className="lamina" d={LAMINA} />
  </svg>
);

/** Carregamento: o G se desenha, a lâmina sai dele e o corte segue pela tela, que se abre em duas metades. */
export function Cortina() {
  return (
    <div className="cortina" aria-hidden="true">
      <div className="metade cima"><Letra /></div>
      <div className="metade baixo"><Letra /></div>
      <i className="corte" />
    </div>
  );
}
