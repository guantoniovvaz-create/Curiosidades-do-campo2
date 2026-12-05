# V07 — Por que a cabra tem pupila deitada — ROTEIRO PRONTO (molde curto com loop)

Status: **roteiro pronto para produzir** (escrito em 05/12/2026 no molde do episódio 03-joaninha). A rotina usa este
roteiro em vez de escrever outro: confere os fatos de novo, gera as vozes e segue os passos 4–10 do `CLAUDE.md`.
Se a voz montada ficar fora de 30–42 s, ajuste só o necessário. 11 falas, 131 palavras.

## Fatos e fontes
- Pupila horizontal (alongada na horizontal) é comum em animais de pasto que são presa (cabra, ovelha, cavalo,
  antílope): alinhada com o chão, amplia a visão panorâmica para ver predador chegando pela frente e pelos lados.
  Banks et al. (2015), *Science Advances* 1: e1500391; UC Berkeley: https://news.berkeley.edu/2015/08/07/pupil-shape-and-ecological-niche/
- Quando o animal baixa a cabeça para pastar, os olhos giram para manter a pupila paralela ao chão — rotação de 50°
  ou mais em cada olho, cerca de 10 vezes mais que o olho humano. Mesmas fontes; NPR:
  https://www.npr.org/sections/health-shots/2015/08/07/430149677/eye-shapes-of-the-animal-world-hint-at-differences-in-our-lifestyles

## Falas (lines.tsv)
00 N: Se você olhar no olho de uma cabra, vai achar que ela é de outro planeta.
01 N: O Seu Zé ganhou a Mimi, uma cabrinha, e de noite levou um susto.
02 Z: Doutor, o olho dela é quadrado! Essa cabra tá assombrada!
03 N: O Doutor Gustavo deu risada.
04 G: É pupila deitada, Seu Zé. Funciona igual uma janela panorâmica.
05 N: Deitada, a pupila deixa a cabra ver a frente e os lados ao mesmo tempo.
06 Z: Ah, então é só isso!
07 N: Ainda não. A Mimi baixou a cabeça pra comer… e o olho dela girou.
08 G: Veja só: o olho gira até cinquenta graus pra pupila ficar reta com o chão, igual câmera que se endireita sozinha.
09 N: Assim, mesmo pastando, ela vê o cachorro chegando e corre.
10 N: Desde então, a Mimi é a vigia da fazenda. Porque lembra…

Loop: a última fala termina em "Porque lembra…" e o último plano volta ao enquadramento do 1º quadro — o vídeo
recomeça no gancho, que completa a frase.

## Plaquinhas (TAGS)
- "PUPILA DEITADA" (amarela) — fala 04
- "VISÃO PANORÂMICA" (amarela) — fala 05
- "OLHO GIRA ATÉ 50°" (vermelha) — fala 08
- "PUPILA RETA COM O CHÃO" (amarela) — fala 08

## Palavras-chave amarelas (KEYWORDS)
cabra, olho, quadrado, pupila, panorâmica, girou, cinquenta, chão, vigia

## Cenário e planos
curral de cabras com cocho e feno à noite (lampião) e depois de dia no pasto; closes macro do olho da Mimi com a pupila retangular; plano em que a cabra abaixa a cabeça e o olho gira mantendo a pupila deitada (desenhe o olho 2D com a pupila como peça separada que gira); cachorro caramelo chegando ao longe.
Zoom só nos closes de emoção do Zé/Gustavo (regra de zoom do `ESTILO_2D.md`).

## Capa
- Desenhe o assunto em 2D (o mesmo do vídeo) e registre-o em `src/capa/subjects.ts` com a chave usada abaixo.
- `npx remotion still src/index.ts Capa out/capa_art.png --props='{"subject":"cabra","who":"ze","expr":"shock","bg":"azul","flip":true}' ...`
- `python3 scripts/thumb.py --img out/capa_art.png --art --text "OLHO|QUADRADO" --tag "VOCÊ SABIA?" --out out/thumb.jpg`

## Post
- Título: "OLHO QUADRADO #shorts ..." (2–4 palavras + no máximo 5 hashtags, regras do passo 8 do `CLAUDE.md`).
