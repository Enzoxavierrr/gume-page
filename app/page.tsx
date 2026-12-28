import { Abertura } from "@/components/Abertura";
import { Agendamento } from "@/components/Agendamento";
import { Degrade } from "@/components/Degrade";
import { Historia } from "@/components/Historia";
import { Origem } from "@/components/Origem";
import { Rodape } from "@/components/Rodape";
import { Topo } from "@/components/Topo";

export default function Pagina() {
  return (
    <>
      <Topo />
      <main>
        <Abertura />
        <Degrade />
        <Origem />
        <Historia />
        <Agendamento />
      </main>
      <Rodape />
    </>
  );
}
