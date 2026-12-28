"use client";

import { Assinatura } from "./Marca";
import { FUNCIONA } from "@/lib/agenda";
import { LUGARES } from "@/lib/lugares";
import { vaiPara } from "@/lib/vaiPara";
import "./rodape.css";

// símbolo oficial da Vetryn Labs, em uma cor só
const VETRYN = [
  "M105.15 16.15C115.49 5.81 127.11 5.81 137.45 16.15L185.16 63.86C195.49 74.19 195.49 85.82 185.16 96.16L137.45 143.86C127.11 154.2 115.49 154.2 105.15 143.86L57.44 96.16C47.11 85.82 47.11 74.19 57.44 63.86Z",
  "M0 88.17C0 71.7 6.55 68.99 18.2 80.63L115.92 178.35C119.36 181.8 123.24 181.8 126.68 178.35L224.4 80.63C236.05 68.99 242.6 71.7 242.6 88.17L242.6 130.29C242.6 133.11 241.48 135.82 239.48 137.82L134.22 243.08C125.95 251.35 116.65 251.35 108.38 243.08L3.12 137.82C1.12 135.82 0 133.11 0 130.29Z",
];

export function Rodape() {
  return (
    <footer className="rodape no-escuro" data-tom="escuro" data-cunha>
      <div className="cunha" aria-hidden="true" />
      <div className="fecho" aria-hidden="true"><Assinatura /><Assinatura /></div>
      <div className="pe">
        <p>{FUNCIONA}</p>
        <nav aria-label="Rodapé">
          {LUGARES.map(([id, nome]) => <a key={id} href={`#${id}`} onClick={(e) => { e.preventDefault(); vaiPara(id); }}>{nome}</a>)}
        </nav>
      </div>
      <div className="assina">
        <a className="credito" href="https://vetrynlabs.com.br" target="_blank" rel="noopener">
          Site feito pela <svg viewBox="-2 5 247 247" fill="currentColor" aria-hidden="true">{VETRYN.map((d) => <path key={d} fillRule="evenodd" d={d} />)}</svg><b>Vetryn Labs</b>
        </a>
        <p>Barbearia fictícia, criada para portfólio.</p>
      </div>
    </footer>
  );
}
