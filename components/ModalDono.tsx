"use client";

import Link from "next/link";
import { useEffect, type RefObject } from "react";

const solta = () => document.documentElement.classList.remove("parada");

/** Pergunta antes de trocar de lado: do site do cliente para a agenda do dono. */
export function ModalDono({ ref }: { ref: RefObject<HTMLDialogElement | null> }) {
  useEffect(() => { const d = ref.current; return () => { d?.close(); solta(); }; }, [ref]);
  // o Next guarda esta página escondida ao trocar de rota: um modal aberto aqui travaria os cliques da outra
  const fecha = () => ref.current?.close();
  return (
    <dialog ref={ref} className="modal entrada no-claro" aria-labelledby="titulo-dono" onClose={solta} onClick={(e) => { if (e.target === e.currentTarget) fecha(); }}>
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="7" r="5" /><path d="M2 22.5a10 8.5 0 0 1 20 0Z" /></svg>
      <h2 id="titulo-dono">Visualizar como o dono da barbearia</h2>
      <p>Veja a agenda do dia, com os três barbeiros lado a lado. Os clientes são de exemplo.</p>
      <div>
        <button type="button" className="acao vazada" onClick={fecha}>Cancelar</button>
        <Link href="/dono" className="acao" onClick={fecha}>Abrir a agenda</Link>
      </div>
    </dialog>
  );
}
