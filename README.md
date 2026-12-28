# Gume

Site de uma barbearia que não existe, com agendamento e a agenda do dono. A barra do G é uma navalha, e é ela que corta a página inteira.

**[Ver no ar](https://gume-page.vercel.app)** · [Visão do dono](https://gume-page.vercel.app/dono)

![A luz da lâmina corta a primeira tela, a palavra Gume troca de cor e o pente vai do quatro ao zero](docs/capa.webp)

Projeto de portfólio. A barbearia, os barbeiros, os clientes e os preços são inventados.

## A ideia

Gume é o lado da lâmina que corta. O logo nasce daí: a barra do G é uma navalha inclinada em 21,25°. A mesma inclinação está na luz da abertura, na troca entre as seções, no menu e na confirmação.

| Cena | O que acontece |
| --- | --- |
| **Carregamento** | O G se desenha, a lâmina entra e o corte abre a tela em duas metades. |
| **Abertura** | A luz desce com o scroll e corta a palavra do escuro para o claro. |
| **Do quatro ao zero** | O pente passa, os fios encurtam, e o degradê fica pronto do 4 ao zero. |
| **A garagem** | O portão sobe e a luz acende na primeira cadeira. É de onde a Gume veio. |
| **Os barbeiros** | Davi, Nando e Ítalo. Quem escolhe um já chega à agenda com ele marcado. |
| **A agenda** | Serviço, barbeiro, dia e hora, no formato que todo mundo conhece. |

<p align="center">
  <img src="docs/degrade.webp" width="49%" alt="Pente azul passando por um cabelo desenhado fio a fio, com o número 3 e a medida 10 mm">
  <img src="docs/origem.webp" width="49%" alt="Cadeira de barbeiro sob a luz de uma luminária, com um espelho e uma navalha aberta">
  <img src="docs/barbeiros.webp" width="49%" alt="Retratos dos três barbeiros, metade na luz e metade na sombra">
  <img src="docs/agenda.webp" width="49%" alt="Agenda com serviços, calendário e horários livres">
</p>

## Os dois lados do balcão

O cliente marca com nome e WhatsApp, sem criar conta. O ícone de pessoa no topo troca de lado e abre a visão do dono, com o dia dos três barbeiros.

| O dono pode | O que muda |
| --- | --- |
| **Acompanhar** | Vê quem está na cadeira, quem já foi e quem acabou de marcar pelo site. |
| **Concluir** | O atendimento fica marcado como feito, e dá para reabrir. |
| **Remarcar** | Só aparecem os horários em que o serviço cabe, com qualquer barbeiro. |
| **Cancelar** | O horário volta a ficar livre para o cliente na mesma hora. |

Toda ação pode ser desfeita.

<p align="center">
  <img src="docs/confirmado.webp" width="49%" alt="Tela preta com um check verde e a frase Corte e barba confirmados">
  <img src="docs/dono.webp" width="49%" alt="Agenda do dono com três colunas, uma por barbeiro, e uma linha na hora atual">
</p>

<p align="center">
  <img src="docs/celular-inicio.webp" width="24%" alt="Primeira tela no celular">
  <img src="docs/celular-agenda.webp" width="24%" alt="Agenda do cliente no celular">
  <img src="docs/celular-dono.webp" width="24%" alt="Agenda do dono no celular, um barbeiro por vez">
  <img src="docs/celular-ficha.webp" width="24%" alt="Ficha de um horário no celular, com concluir, remarcar e cancelar">
</p>

**Para testar:** marque um horário no site, clique no ícone de pessoa e procure o seu nome na agenda do dono.

É uma demonstração sem servidor. O que você marca fica só na memória da página e some ao recarregar.

## Como rodar

Precisa do Node.js 20.9 ou mais novo.

```bash
npm install
npm run dev
```

O site abre em `http://localhost:3000`, e a agenda do dono em `/dono`.

| Comando | Para que serve |
| --- | --- |
| `npm run dev` | Abre o site e recarrega a cada mudança. |
| `npm run build` | Gera a versão final. |
| `npm start` | Abre a versão final. Rode o `build` antes. |
| `npm run lint` | Procura erros no código. |

## Tecnologias

- **Next.js** e **React**, com **TypeScript**. Nenhuma outra biblioteca vai para o navegador.
- **WebGL** puro para a luz da lâmina e para o cabelo, desenhado fio a fio, com shaders próprios.
- **Canvas 2D** como reserva do cabelo, quando não há WebGL.
- **SVG** para o logo, os retratos e a garagem.
- **CSS** puro, com as cores da marca em variáveis.

A primeira visita baixa cerca de 200 KB. Quem prefere menos movimento recebe uma versão sem as animações, e sem WebGL a página continua completa. Dá para usar tudo pelo teclado.

## Estrutura

```
app/
  page.tsx            o site, com as cenas em ordem
  dono/page.tsx       a visão do dono
  globals.css         cores, botões e modal
components/           cada cena com o seu estilo ao lado
  Abertura            a luz e o corte da palavra
  Degrade             o pente e os fios
  Agendamento         a agenda do cliente
  Dono, Ficha         a agenda do dono e as ações de cada horário
lib/
  agenda.ts           serviços, horários e regras: um lugar só para os dois lados
  lamina.ts           a luz em WebGL
  cabelo.ts           o desenho dos fios
  rolagem.js          liga as cenas ao scroll
marca/                o logo em SVG, nas três cores
```

Para ligar um banco de dados, o ponto de partida é o `lib/agenda.ts`: as telas só conhecem as funções dele.

## Créditos

Letra: [Familjen Grotesk](https://fonts.google.com/specimen/Familjen+Grotesk), licença SIL Open Font.

Feito por [Enzo Xavier](https://github.com/Enzoxavierrr), na [Vetryn Labs](https://vetrynlabs.com.br).
