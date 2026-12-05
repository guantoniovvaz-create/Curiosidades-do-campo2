# V08 — Porco não é sujo: a lama é o ar-condicionado dele — ROTEIRO PRONTO (molde curto com loop)

Status: **roteiro pronto para produzir** (escrito em 05/12/2026 no molde do episódio 03-joaninha). A rotina usa este
roteiro em vez de escrever outro: confere os fatos de novo, gera as vozes e segue os passos 4–10 do `CLAUDE.md`.
Se a voz montada ficar fora de 30–42 s, ajuste só o necessário. 11 falas, 130 palavras.

## Fatos e fontes
- O porco tem poucas glândulas de suor funcionais e quase não sua; chafurdar na lama é o principal jeito de se
  refrescar. A lama esfria melhor que um banho de água porque evapora mais devagar, e pode baixar a temperatura do
  porco em cerca de 2 °C. Bracke & Spoolder (2011), *Applied Animal Behaviour Science* (revisão sobre chafurdar);
  Phys.org: https://phys.org/news/2011-05-wallowing-mud-temperature.html ; NBC News: https://www.nbcnews.com/id/wbna42857627
- "Porco não sua nada" é exagero: tem glândulas, mas poucas para o tamanho (Rutgers 4-H Animal Science:
  https://4hanimalscience.rutgers.edu/?p=511). Por isso o roteiro diz "quase não sua".

## Falas (lines.tsv)
00 N: Se você tirar a lama do seu porco, ele pode passar mal no calor.
01 N: O Seu Zé ia receber visita e tampou o lamaçal do Bolota.
02 Z: Porco sujo, não! Agora é banho de mangueira!
03 N: Mas o Doutor Gustavo chegou correndo.
04 G: Seu Zé, porco quase não sua! A lama é o ar-condicionado dele.
05 N: Sem suar, o calor fica preso no corpo. A lama molhada esfria a pele.
06 Z: Então é só molhar com a mangueira, uai!
07 N: Ainda não. Meia hora depois, o Bolota já estava ofegante.
08 G: Veja só: a água seca rapidinho. A lama seca devagar e vai tirando o calor, igual pano molhado na testa.
09 N: Rolar na lama pode baixar a temperatura do porco em uns dois graus.
10 N: Desde então, o Zé deixa um lamaçal no canto do chiqueiro. Porque lembra…

Loop: a última fala termina em "Porque lembra…" e o último plano volta ao enquadramento do 1º quadro — o vídeo
recomeça no gancho, que completa a frase.

## Plaquinhas (TAGS)
- "PORCO QUASE NÃO SUA" (amarela) — fala 04
- "LAMA = AR-CONDICIONADO" (amarela) — fala 04
- "ÁGUA SECA RÁPIDO" (vermelha) — fala 08
- "ATÉ 2 °C A MENOS" (amarela) — fala 09

## Palavras-chave amarelas (KEYWORDS)
porco, lama, calor, sua, ar-condicionado, mangueira, ofegante, seca, graus

## Cenário e planos
chiqueiro de tábuas e telha colonial, lamaçal brilhando, sol forte (luz quente, ar tremendo de calor), mangueira, visita chegando pela estrada; Bolota ofegante (língua de fora, gotinhas de calor como emote); corte em raio-X da pele com setas de calor saindo devagar pela lama × rapidinho pela água.
Zoom só nos closes de emoção do Zé/Gustavo (regra de zoom do `ESTILO_2D.md`).

## Capa
- Desenhe o assunto em 2D (o mesmo do vídeo) e registre-o em `src/capa/subjects.ts` com a chave usada abaixo.
- `npx remotion still src/index.ts Capa out/capa_art.png --props='{"subject":"porco","who":"ze","expr":"nervous","bg":"verde","flip":true}' ...`
- `python3 scripts/thumb.py --img out/capa_art.png --art --text "NÃO TIRE|A LAMA" --tag "VOCÊ SABIA?" --out out/thumb.jpg`

## Post
- Título: "NÃO TIRE A LAMA #shorts ..." (2–4 palavras + no máximo 5 hashtags, regras do passo 8 do `CLAUDE.md`).
