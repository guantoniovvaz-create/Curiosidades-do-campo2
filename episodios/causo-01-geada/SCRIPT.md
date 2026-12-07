# C01 — Causos do Zé: "A noite da geada" — ROTEIRO PRONTO (formato Causos do Zé, post das 19h30)

Status: **roteiro pronto para produzir** (escrito em 07/12/2026). A rotina usa este roteiro: confere os fatos de novo,
gera as vozes e segue os passos 4–10 do `CLAUDE.md` no formato "Causos do Zé" (`ESTILO_2D.md`). Alvo 45–55 s;
15 falas, ~195 palavras. Se a voz montada passar de 58 s, encurte as falas do narrador (nunca a explicação).

## Fatos e fontes
- Irrigação por aspersão contra geada: a água, ao congelar sobre a planta, libera calor (calor latente de fusão) e
  mantém o tecido perto de 0 °C enquanto houver água congelando; protege até cerca de −5,5 °C sem vento.
  Embrapa Uva e Vinho (proteção de pomares contra geada):
  https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/541501/1/82182006p.2122.pdf
- A aspersão tem de continuar até o gelo derreter de manhã; parar no meio da noite deixa o gelo e a planta esfriarem
  (evaporação/sem nova água congelando) e o dano é maior. Mesma fonte + FAO, *Frost protection: fundamentals, practice
  and economics* (Snyder & de Melo-Abreu, 2005), cap. sobre aspersão sobre a copa.
- Ligar quando a temperatura chega a ~1 °C e caindo (Epagri, 2025):
  https://revistacultivar.com.br/noticias/epagri-lanca-solucao-acessivel-para-irrigacao-contra-geada
- O roteiro diz "dois graus abaixo de zero" (dentro da faixa protegida) e "perto de zero grau" (não "exatamente").

## Falas
Ver `lines.tsv` (N narra e cita o Tonho; Z 3 falas; G 4 falas com "Veja só:").

## Batidas
1. Gancho (0–3 s): o Zé faz algo que parece doido (aspersor ligado na noite mais fria). Plaquinha "CAUSOS DO ZÉ" no
   1º segundo e meio.
2. O aviso no rádio + morangos em flor (close das flores brancas com orvalho).
3. O Zé quer cobrir com cobertor; o Gustavo manda ligar o aspersor.
4. O Tonho ri da carroça (emote de riso), figurantes na estrada.
5. Clímax com troca de luz: noite azul-escura, estrelas, termômetro LiveSign caindo até −2°, a água congelando
   em câmera macro (gotas viram gelo nas folhas e nas flores, brilho), o Zé de lampião e cobertor nas costas.
6. Manhã dourada: o gelo derrete pingando, morangos vermelhos vivos × horta do Tonho preta (folhas queimadas).
7. "Veja só:" — corte opaco/estúdio: uma flor dentro de uma casca de gelo, setinhas de calor saindo do gelo para a
   flor, termômetro da flor parado em 0 °C enquanto o de fora marca −2 °C; depois "desligou": a água para e o
   termômetro da flor despenca (vermelho).
8. Virada final: Tonho na porteira com a cesta vazia; "Tá fresquinho… de geladeira!" (fim na piada).

## Plaquinhas (TAGS)
- "CAUSOS DO ZÉ" (marca da série, 0–1,5 s)
- "−2 °C NA MADRUGADA" (fala 06)
- "ÁGUA CONGELANDO SOLTA CALOR" (fala 10)
- "NÃO DESLIGUE ATÉ DERRETER" (vermelha, fala 12)

## Palavras-chave amarelas (KEYWORDS)
aspersor, geada, morangos, gelo, calorzinho, zero, desligar, sol

## Cenário
Horta de morangos em canteiros com palha (folhas trifoliadas, flores brancas, morangos vermelhos), aspersores
(canos finos com bico girando, leque de água), casa com varanda e lampião, estrada com a carroça do Tonho, serra
ao longe com névoa fria; luz: tarde fria → noite azul com estrelas → madrugada gelada (geada branca no pasto) →
manhã dourada. Reaproveitar `LIGHTS`/`mixLight` e chuva/partículas de `src/videos/palha2d`.

## Capa
- Assunto: morango congelado dentro de um cristal de gelo (registrar `morango_gelo` em `src/capa/subjects.ts`).
- `--props='{"subject":"morango_gelo","who":"ze","expr":"shock","bg":"azul","flip":true}'`
- `thumb.py --text "ÁGUA NO|FRIO?" --tag "CAUSOS DO ZÉ"`

## Post
- Título: "ÁGUA CONTRA GEADA #shorts #causosdoze #geada #morango #agro" (TikTok: #aprendanotiktok no lugar de #shorts).
- Descrição: "O Seu Zé molhou a horta na noite mais fria do ano — e salvou os morangos. Palavras-chave: geada,
  irrigação por aspersão, proteção contra geada, morango, horta, frio." + personagens/fonte.
- Primeiro comentário: "Você já viu geada na sua cidade? Siga para mais Causos do Zé."
