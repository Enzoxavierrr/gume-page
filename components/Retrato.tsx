// Retratos em estêncil: luz de um lado, sombra do outro, só com as cores da marca. São personagens, não pessoas reais.
const PRETO = "var(--preto)", CREME = "var(--creme)", AZUL = "var(--azul)", PETROLEO = "var(--petroleo)";
const FACE = "M130 150C130 84 166 50 220 50C274 50 310 84 310 150V200C310 252 268 306 220 306C172 306 130 252 130 200Z";
const SOMBRA = "M232 40L226 120L236 158L212 218Q211 229 230 230L227 246Q214 250 217 257L227 261Q219 266 222 272Q230 276 226 284Q220 296 230 320H330V40Z";

const PESSOAS = {
  davi: { camisa: CREME, avental: PRETO },
  nando: { camisa: PRETO, avental: AZUL },
  italo: { camisa: PETROLEO, avental: PRETO },
};
export type Pessoa = keyof typeof PESSOAS;

function Cabelo({ de }: { de: Pessoa }) {
  if (de === "davi") return (
    <>
      <path fill={PRETO} d="M121 164L126 96C132 48 170 26 224 26C280 26 314 56 316 104L320 172L300 150L290 104L150 98L138 126Z" />
      <path fill="none" stroke={PRETO} strokeWidth={7} d="M150 174H214V190A32 30 0 0 1 150 190ZM214 181H234" />
      <path fill="none" stroke={CREME} strokeWidth={7} d="M238 174H300V190A31 30 0 0 1 238 190Z" />
    </>
  );
  if (de === "nando") return (
    <>
      <path fill={PRETO} d="M190 24C184 -6 204 -22 226 -22C250 -22 266 -4 258 24Z" />
      <path fill={PRETO} d="M122 176C110 92 152 14 222 14C292 14 332 92 320 178L300 160C298 104 266 82 224 74C176 86 144 108 138 146Z" />
      <path fill={PRETO} d="M228 234C206 222 178 232 158 264C188 266 212 260 228 248Z" />
      <path fill={CREME} d="M228 234C250 222 276 232 294 262C266 264 244 258 228 248Z" />
    </>
  );
  return (
    <>
      <path fill={PRETO} d="M122 174C106 96 128 20 214 12C292 4 338 66 320 176L300 160C302 108 290 92 270 84C226 96 176 84 150 98C140 112 138 126 138 150Z" />
      <path fill="none" stroke={CREME} strokeWidth={4} d="M150 82C176 44 226 32 270 44M160 90C186 62 226 50 262 58" />
      <path fill={PRETO} d="M127 188L144 208C158 238 196 226 226 233H314V212C312 290 274 350 220 352C166 350 127 290 127 212Z" />
      <path fill={CREME} d="M194 254Q214 248 228 252V262H206Z" />
    </>
  );
}

/** O painel é a ponta de uma lâmina, com a inclinação da marca. A pessoa fica na frente dele. */
export function Retrato({ de, painel }: { de: Pessoa; painel: string }) {
  const { camisa, avental } = PESSOAS[de], face = `face-${de}`;
  return (
    <svg className="retrato" viewBox="0 -34 440 594" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <g className="chapa">
        <path fill={painel} d="M-900 -147L1340 724V3000H-900Z" transform="translate(0 -14)" />
        <path className="fio-chapa" d="M-900 -161L1340 710" pathLength={1} />
      </g>
      <clipPath id={`corte-${de}`}><path d="M-200 -300H640V560H-200Z" /></clipPath>
      <g clipPath={`url(#corte-${de})`}><g className="busto"><g className="gesto">
        <path fill={CREME} d="M174 250H266V350L220 392L174 350Z" />
        <path fill={PRETO} d="M174 262C190 296 214 312 232 312L226 392H266V240Z" />
        <path fill={camisa} d="M-4 600V482C2 424 52 396 118 380L174 340L220 392L266 340L322 380C388 396 438 424 444 482V600Z" />
        {de === "davi" && <path fill="none" stroke={PRETO} strokeWidth={6} d="M174 344L220 394L266 344" />}
        <path fill="none" stroke={avental} strokeWidth={16} d="M126 560L142 374M314 560L298 374" />
        <path fill={avental} d="M124 470H316L328 600H112Z" />
        <path fill={CREME} d="M136 164C112 156 106 178 112 200C116 220 126 232 138 226Z" />
        <path fill={PRETO} d="M290 166L306 162C328 156 334 178 328 200C324 220 316 232 308 234L290 246Z" />
        <clipPath id={face}><path d={FACE} /></clipPath>
        <path fill={CREME} d={FACE} />
        <path clipPath={`url(#${face})`} fill={PRETO} d={SOMBRA} />
        <path fill={PRETO} d="M150 158L208 150L212 162L152 168Z" />
        <path fill="none" stroke={PRETO} strokeWidth={7} strokeLinecap="round" d="M162 187Q183 201 204 189" />
        <path fill="none" stroke={CREME} strokeWidth={7} strokeLinecap="round" d="M248 189Q269 201 288 187" />
        <Cabelo de={de} />
      </g></g></g>
    </svg>
  );
}
