# Série "A FAZENDA DO ZÉ" (12h10, dia sim dia não com o "você sabia") — pedido do dono, 15/12/2026

> **ESTILO NOVO (dono, 21/12/2026) — vale por cima de tudo abaixo:** Todo episódio da série segue o bloco "ESTILO NOVO EM TODOS OS
> VÍDEOS" do `CLAUDE.md` (modelo `src/videos/viralManga3` + `audio_manga3/`): só o narrador "Voz 1", fórmula das
> referências (gancho paradoxal → "Veja bem:" → aposta → 3 escaladas → "Então…" → segundo "Veja bem:" → desfecho na
> última palavra), ~60 s, cenários ricos com luz de cinema, ações certas, sem pergunta gigante/onomatopeia/plaquinha
> escrita na tela (texto só na legenda e em objetos do cenário), sem loop.
> **EM PAUSA desde 28/12/2026: o post das 12h10 acabou (só 2 vídeos por dia).**
> **De 26/12/2026 a 04/01/2027 os episódios seguem o MOLDE CURTO (35–42 s, fim que emenda no começo): `automacao/molde_curto_12h10.md`.**
> Na série: a obra vira a aposta (o Tonho duvida) e as 3 escaladas são os passos reais da construção, feitos com as mãos na obra, na fazenda fixa de `src/videos/fazenda`.

Ideia do dono: uma área fixa da fazenda, já com a casa. A cada episódio a gente constrói alguma coisa para ajudar ou
melhorar a fazenda (galinheiro, lugar para os peixes, divisão de pasto, ordenha…), com o passo a passo ensinando a
construir, e cada construção fica salva para os episódios seguintes.

**Status: EP01 (Galinheiro) APROVADO pelo dono em 15/12/2026 como MODELO DA SÉRIE.**
O EP01 foi feito fora da rotina e está AGENDADO para 16/12/2026 12h10 (TikTok + YouTube, request_id 57414710f6f946c1b1d9bf0d2380edcf). Próximo da série: EP02. **Enquanto o EP01 não estiver
em `automacao/publicados.md` (nem em `list_scheduled`), a rotina faz só "você sabia" no 12h10.** Depois que ele estiver
publicado/agendado, alterne dia sim, dia não: se o último 12h10 foi "você sabia", faça o próximo `[ ]` desta fila.

## Modelo aprovado (copie sempre)
- Animação: `src/videos/fazendaEp01/` (composição `FazendaEp01`: `story.ts` com SEGS/TAGS/CALS/CTA/WHIPS e a linha do
  tempo da obra; `FazendaEp01.tsx`). Copie para `src/videos/fazendaEpNN/` (composição `FazendaEpNN`), registre em
  `src/Root.tsx` e em `tsconfig.json`.
- A fazenda é ÚNICA e fica em `src/videos/fazenda/` (`farm.ts` = terreno, casa do Zé, celeiro, córrego, casa e
  galinheiro do Tonho do outro lado do córrego; `LOT` = onde cada obra fica). NUNCA copie nem mude a fazenda por
  episódio: a obra nova vira um módulo novo ao lado de `coop.ts` (ex.: `tanque.ts`) com progresso 0..1 por etapa
  (`XxxBuild`, `XXX_DONE`, `XXX_NONE`), ganha um lote novo em `LOT` num lugar livre (sem tampar casa, celeiro,
  galinheiro nem o caminho das câmeras) e é desenhada em `FarmWorld.update`. Ao aprovar/publicar o episódio,
  acrescente o id em `PieceId` e em `BUILT` (`src/videos/fazenda/built.ts`) e a linha em "Já construído" abaixo: daí
  pra frente ela aparece pronta em todo episódio.
- Som: `audio_fazenda01/` (gen.py, align.py, assemble.py, caps.py, build.py) → `audio_fazendaNN/`.
- Roteiro: `episodios/fazenda-01-galinheiro/lines.tsv` → `episodios/fazenda-NN-<obra>/` (SCRIPT.md com fatos e fontes + lines.tsv).

## Receita do episódio (a do EP01, 70–80 s, ~20 falas)
**ATUALIZADO 15/12/2026 (REGRAS VIRAIS do CLAUDE.md): do EP02 em diante, 50–60 s e ~14 falas: 4 passos no máximo, abre já no perigo da obra (bicho atacando, chuva, cerca caindo) com a pergunta gigante na tela, um corte a cada 1,5–2 s, sem CTA no meio, fonte só na descrição, fim que emenda no começo.**
1. 0–2 s: vista do alto da fazenda com tudo que já existe + plaquinha "A FAZENDA DO ZÉ / Episódio N: <obra>" e o lote
   novo piscando no chão.
2. Zé anuncia a obra (crash zoom na palavra da obra); Tonho (voz do narrador) debocha; Gustavo explica onde fazer.
3. 5 a 7 PASSOS, cada um com plaquinha "PASSO N: …" + medida e a fonte no subtítulo (Embrapa, Sebrae, universidade);
   a peça aparece/monta na tela no momento falado; bonecos com pose de trabalho (martelo etc.) e som da ferramenta.
4. ~35–40 s: o Tonho faz a dele do jeito errado do outro lado do córrego + CTA engraçado ("@ MARCA ELE" / "SEGUIR").
5. A prova: calendário "NAQUELA NOITE" / "NO OUTRO DIA" — a obra do Zé funciona, a do Tonho dá errado (piada, sem
   rebobinar, sem "o Zé vai errar tudo").
6. Fim: piada do Tonho pedindo ajuda/emprestado ao Zé, câmera subindo sobre a fazenda com a obra nova pronta e a
   plaquinha "QUAL A PRÓXIMA OBRA? / comenta aí". A mesma pergunta no primeiro comentário.
- Câmera: cortes de 1,5–3 s, closes de rosto com crash zoom, chicote nas trocas de lugar; luz pode passar por dia →
  fim de tarde → noite → manhã → dourada.
- Revisar quadros de teste de TODOS os planos (bonecos dentro do quadro, nada tampando a obra) antes do render.
- Capa: capa 3D por IA (variar, ver `automacao/capas.md`), título-pergunta (EP01: "GAMBÁ NÃO|ENTRA?!", `--ypos 0.6`).
- Título do post: 2–4 palavras + no máximo 5 hashtags incluindo `#afazendadoze`.

## Fila (proposta, ordem pode mudar)
- [x] EP01 Galinheiro — APROVADO 15/12/2026 (modelo da série; `src/videos/fazendaEp01`, `audio_fazenda01`)
- [x] EP02 Horta — PUBLICADO 18/12 12h10 (código não salvo no repositório: a peça pronta não existe na fazenda)
- [x] EP03 Tanque de peixe — PUBLICADO 20/12 12h10 (código não salvo no repositório: a peça pronta não existe na fazenda)
- [ ] EP04 Divisão de pasto (piquetes)
- [ ] EP05 Curral e ordenha
- [ ] EP06 Chiqueiro
- [ ] EP07 Pomar

## Já construído na fazenda (cada episódio acrescenta a sua linha)
- casa (sempre)
- galinheiro (EP01) — lote `LOT.galinheiro`, no alto do morrinho
