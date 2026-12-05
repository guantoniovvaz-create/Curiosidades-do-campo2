# V09 — Minhoca cortada ao meio não vira duas — ROTEIRO PRONTO (molde curto com loop)

Status: **roteiro pronto para produzir** (escrito em 05/12/2026 no molde do episódio 03-joaninha). A rotina usa este
roteiro em vez de escrever outro: confere os fatos de novo, gera as vozes e segue os passos 4–10 do `CLAUDE.md`.
Se a voz montada ficar fora de 30–42 s, ajuste só o necessário. 11 falas, 132 palavras.

## Fatos e fontes
- Na maioria das minhocas, cortar ao meio NÃO produz duas minhocas: a metade da frente pode sobreviver e refazer a
  cauda se o corte foi atrás do clitelo (o anel mais grosso), porque o cérebro e os órgãos principais ficam entre a
  cabeça e o clitelo; a metade de trás não cria cabeça e morre. Earthworm Society of Britain (FAQ):
  https://www.earthwormsoc.org.uk/FAQchop ; Live Science: https://www.livescience.com/38371-two-worms-worm-cut-in-half.html
- Há exceções em algumas espécies (ex.: *Perionyx excavatus*) — por isso o roteiro diz "na maioria das minhocas".
- Minhocas afofam e adubam a terra (túneis e húmus) — Embrapa (conferir texto da Embrapa sobre minhocas e solo).

## Falas (lines.tsv)
00 N: Se você cortar uma minhoca ao meio, não vai ganhar duas.
01 N: O Seu Zé capinava a horta quando a enxada pegou uma minhoca bem no meio.
02 Z: Melhor ainda! Agora são duas trabalhando pra mim!
03 N: O Doutor Gustavo se abaixou pra olhar.
04 G: Não é assim, Seu Zé. Só uma metade tem chance.
05 N: A cabeça e os órgãos principais ficam na frente, antes do anel grosso, o clitelo.
06 Z: Então a da frente vira minhoca nova!
07 N: Ainda não. Só se o corte foi atrás do anel. Já a metade do rabo, na maioria das minhocas, morre.
08 G: Veja só: é igual um carro cortado ao meio. A frente tem motor e volante; a traseira só tem o porta-malas.
09 N: E minhoca a menos é menos terra fofa e adubada.
10 N: Desde então, o Zé capina devagar. Porque lembra…

Loop: a última fala termina em "Porque lembra…" e o último plano volta ao enquadramento do 1º quadro — o vídeo
recomeça no gancho, que completa a frase.

## Plaquinhas (TAGS)
- "NÃO VIRA DUAS" (amarela) — fala 04
- "CLITELO" (amarela) — fala 05
- "RABO NÃO SOBREVIVE" (vermelha) — fala 07
- "MINHOCA = TERRA FOFA" (amarela) — fala 09

## Palavras-chave amarelas (KEYWORDS)
minhoca, meio, duas, metade, clitelo, rabo, cabeça, motor, terra

## Cenário e planos
horta com canteiros, enxada, terra escura com corte do subsolo (raízes, pedras, túneis de minhoca); macro da minhoca com o clitelo bem visível; raio-X da minhoca mostrando 'motor' (cérebro/coração) na frente; comparação com carrinho de brinquedo cortado (desenho 2D simples, sem marca).
Zoom só nos closes de emoção do Zé/Gustavo (regra de zoom do `ESTILO_2D.md`).

## Capa
- Desenhe o assunto em 2D (o mesmo do vídeo) e registre-o em `src/capa/subjects.ts` com a chave usada abaixo.
- `npx remotion still src/index.ts Capa out/capa_art.png --props='{"subject":"minhoca","who":"ze","expr":"grin","bg":"roxo","flip":true}' ...`
- `python3 scripts/thumb.py --img out/capa_art.png --art --text "NÃO VIRA|DUAS" --tag "VOCÊ SABIA?" --out out/thumb.jpg`

## Post
- Título: "NÃO VIRA DUAS #shorts ..." (2–4 palavras + no máximo 5 hashtags, regras do passo 8 do `CLAUDE.md`).
