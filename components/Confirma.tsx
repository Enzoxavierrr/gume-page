"use client";

import { useEffect, useRef, useState } from "react";

const ESPERA = 1500; // tempo do anel. Quando houver envio de verdade, a resposta dele toma este lugar

const soNumeros = (v: string) => v.replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, "").slice(0, 11);
function comoTelefone(v: string) {
  const d = soNumeros(v), corte = d.length > 10 ? 7 : 6;
  if (d.length < 3) return d;
  return `(${d.slice(0, 2)}) ${d.slice(2, corte)}${d.length > corte ? `-${d.slice(corte)}` : ""}`;
}

type Dados = { frase: string[]; pronto: string; resumo: string; aoVoltar: () => void; aoConfirmar: (nome: string) => void; aoTerminar: () => void };

/** Depois do horário: nome e WhatsApp, um anel de espera e o check verde. Nada sai do navegador nem fica guardado. */
export function Confirma({ frase, pronto, resumo, aoVoltar, aoConfirmar, aoTerminar }: Dados) {
  const [etapa, setEtapa] = useState<"dados" | "enviando" | "feito">("dados");
  const [nome, setNome] = useState(""), [fone, setFone] = useState(""), [erros, setErros] = useState({ nome: "", fone: "" });
  const titulo = useRef<HTMLParagraphElement>(null), final = useRef<HTMLParagraphElement>(null), campoNome = useRef<HTMLInputElement>(null), campoFone = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // só dá para focar depois que a folha preta fica visível: tenta a cada quadro, por meio segundo
    let r = 0, vezes = 0;
    const tenta = () => { titulo.current?.focus({ preventScroll: true }); if (document.activeElement !== titulo.current && vezes++ < 30) r = requestAnimationFrame(tenta); };
    r = requestAnimationFrame(tenta);
    return () => cancelAnimationFrame(r);
  }, []);
  useEffect(() => {
    if (etapa === "dados") return;
    final.current?.focus({ preventScroll: true });
    if (etapa === "feito") return;
    const r = setTimeout(() => setEtapa("feito"), ESPERA);
    return () => clearTimeout(r);
  }, [etapa]);

  const confirma = () => {
    const novo = { nome: nome.trim().length < 2 ? "Escreva seu nome." : "", fone: soNumeros(fone).length < 10 ? "Escreva o WhatsApp com DDD." : "" };
    setErros(novo);
    if (novo.nome) campoNome.current?.focus();
    else if (novo.fone) campoFone.current?.focus();
    else { aoConfirmar(nome.trim()); setEtapa("enviando"); }
  };

  if (etapa === "dados") return (
    <form className="feito-dentro" noValidate onSubmit={(ev) => { ev.preventDefault(); confirma(); }}>
      <p ref={titulo} tabIndex={-1} className="frase">{frase.map((f) => <span key={f}>{f} </span>)}</p>
      <div className="contato">
        <div className="campo">
          <label htmlFor="nome-cliente">Nome</label>
          <input ref={campoNome} id="nome-cliente" type="text" autoComplete="name" maxLength={60} value={nome} aria-invalid={!!erros.nome} aria-describedby="erro-nome"
            onChange={(ev) => { setNome(ev.target.value); setErros({ ...erros, nome: "" }); }} />
          <p id="erro-nome" role="alert">{erros.nome}</p>
        </div>
        <div className="campo">
          <label htmlFor="fone-cliente">WhatsApp</label>
          <input ref={campoFone} id="fone-cliente" type="tel" inputMode="tel" autoComplete="tel-national" placeholder="(00) 00000-0000" value={fone} aria-invalid={!!erros.fone} aria-describedby="erro-fone"
            onChange={(ev) => { setFone(comoTelefone(ev.target.value)); setErros({ ...erros, fone: "" }); }} />
          <p id="erro-fone" role="alert">{erros.fone}</p>
        </div>
        <div className="escolhas">
          <button type="button" className="acao vazada" onClick={aoVoltar}>Voltar à agenda</button>
          <button type="submit" className="acao">Confirmar</button>
        </div>
      </div>
    </form>
  );

  const feito = etapa === "feito", primeiro = nome.trim().split(/\s+/)[0];
  return (
    <div className="feito-dentro resultado">
      <svg className={`anel${feito ? " verde" : ""}`} viewBox="0 0 200 200" aria-hidden="true">
        <circle className="trilha" cx="100" cy="100" r="90" />
        <circle className="volta" cx="100" cy="100" r="90" pathLength={1} style={{ animationDuration: `${ESPERA}ms` }} />
        <path className="check" d="M60 103L89 132L142 74" pathLength={1} />
      </svg>
      <div className="desfecho">
        <p ref={final} tabIndex={-1} className="frase" role="status">{feito ? `${pronto}.` : "Confirmando…"}</p>
        <p className="resumo">{feito ? `${resumo}. Até lá, ${primeiro}!` : resumo}</p>
      </div>
      <div className="feito-pe" inert={!feito} style={{ opacity: feito ? 1 : 0 }}>
        <p>Demonstração: nada foi salvo nem enviado.</p>
        <button type="button" className="acao" onClick={aoTerminar}>Marcar outro</button>
      </div>
    </div>
  );
}
