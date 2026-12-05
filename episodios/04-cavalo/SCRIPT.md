# V06 — Cavalo não consegue vomitar — ROTEIRO PRONTO (molde curto com loop)

Status: **roteiro pronto para produzir** (escrito em 05/12/2026 no molde do episódio 03-joaninha). A rotina usa este
roteiro em vez de escrever outro: confere os fatos de novo, gera as vozes e segue os passos 4–10 do `CLAUDE.md`.
Se a voz montada ficar fora de 30–42 s, ajuste só o necessário. 11 falas, 129 palavras.

## Fatos e fontes
- No cavalo, o esfíncter na entrada do estômago (cárdia) é muito mais forte que em outros animais e o esôfago
  chega ao estômago num ângulo fechado; com o estômago cheio de gás, a pressão fecha a válvula ainda mais. O reflexo
  de vômito é pouco desenvolvido. Equus Magazine (Q&A veterinário): https://equusmagazine.com/horse-care/qa-horses-vomit-28006
- Por isso gás e líquido acumulados não têm saída: risco de cólica e de dilatação/ruptura do estômago; o veterinário
  passa uma sonda nasogástrica para aliviar. Merck Veterinary Manual (sonda nasogástrica na cólica equina);
  Countryfile: https://www.countryfile.com/animals/horses/why-horses-cant-vomit
- Excesso de grão (milho) fermenta e é causa conhecida de cólica — conferir no Merck antes de produzir.

## Falas (lines.tsv)
00 N: Se o seu cavalo comer demais, ele não tem como pôr pra fora.
01 N: O Trovão, cavalo do Seu Zé, invadiu o paiol e comeu o milho todinho.
02 Z: Deixa! Se fizer mal, ele vomita e pronto!
03 N: Mas o Doutor Gustavo balançou a cabeça.
04 G: Cavalo quase nunca consegue vomitar, Seu Zé.
05 N: Na entrada do estômago tem um anel de músculo fortíssimo. Ele abre pra comida entrar… e trava pra não voltar.
06 Z: Então tá resolvido, não sai mais nada!
07 N: Ainda não. A barriga do Trovão começou a inchar.
08 G: Veja só: o milho fermenta e vira gás. É igual garrafa de refrigerante sacudida e tampada. Isso é cólica.
09 N: O veterinário passou uma sonda pelo nariz até o estômago, e o gás saiu.
10 N: Desde então, o Zé tranca o paiol com cadeado. Porque lembra…

Loop: a última fala termina em "Porque lembra…" e o último plano volta ao enquadramento do 1º quadro — o vídeo
recomeça no gancho, que completa a frase.

## Plaquinhas (TAGS)
- "CAVALO NÃO VOMITA" (amarela) — fala 04
- "VÁLVULA SÓ DE IDA" (amarela) — fala 05
- "GÁS = CÓLICA" (vermelha) — fala 08
- "CHAME O VETERINÁRIO" (amarela) — fala 09

## Palavras-chave amarelas (KEYWORDS)
cavalo, vomitar, músculo, estômago, inchar, gás, cólica, sonda, veterinário

## Cenário e planos
paiol de tábuas com sacas de milho derramadas, baia do Trovão, pasto com cerca, morros ao fundo; corte em raio-X do cavalo mostrando o esôfago chegando ao estômago e o anel de músculo fechando; estômago inflando como balão; sonda entrando pelo nariz (sem sangue, desenho limpo).
Zoom só nos closes de emoção do Zé/Gustavo (regra de zoom do `ESTILO_2D.md`).

## Capa
- Desenhe o assunto em 2D (o mesmo do vídeo) e registre-o em `src/capa/subjects.ts` com a chave usada abaixo.
- `npx remotion still src/index.ts Capa out/capa_art.png --props='{"subject":"cavalo","who":"ze","expr":"shock","bg":"vermelho","flip":true}' ...`
- `python3 scripts/thumb.py --img out/capa_art.png --art --text "CAVALO NÃO|VOMITA" --tag "VOCÊ SABIA?" --out out/thumb.jpg`

## Post
- Título: "CAVALO NÃO VOMITA #shorts ..." (2–4 palavras + no máximo 5 hashtags, regras do passo 8 do `CLAUDE.md`).
