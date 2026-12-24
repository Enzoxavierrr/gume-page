// Traçado oficial, igual ao de marca/. A barra do G e o braço do E são a mesma lâmina.
const G = "M201.54 54.46A104 104 0 1 0 230.06 108L80 108L188.1 150A64 64 0 1 1 173.25 82.75Z";
const U = "M264 24H304V156A36 36 0 0 0 376 156V24H416V156A76 76 0 0 1 264 156Z";
const M = "M448 232V24H492L544 136L596 24H640V232H600V108L556 188H532L488 108V232Z";
const E = "M668 24H800V64H708V108H804L708 150V192H800V232H668Z";

/** Só a tinta, sem margem, para alinhar a letra com o texto. */
export function Assinatura({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="24 24 780 208" fill="currentColor" aria-hidden="true">
      {[G, U, M, E].map((d, i) => <path key={i} d={d} />)}
    </svg>
  );
}
