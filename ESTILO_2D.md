# Estilo 2D (bonecos chapados em mundo 3D) — medido nas 8 referências enviadas pelo dono

Material de estudo apenas: não copiar roteiro, bonecos nem cenas, não citar o canal. Os bonecos são sempre os nossos
(Seu Zé e Doutor Gustavo). Vídeos analisados: 8 shorts de 39–65 s, verticais, 30 fps.

## Montagem e câmera
- Quase sem cortes: 0 a 7 cortes secos por vídeo (planos médios de 8–60 s). A câmera viaja o tempo todo pelo mundo 3D
  e as trocas de lugar acontecem *dentro* do movimento (passa por um objeto, mergulha no chão, chicote) ou com um flash.
- Câmera nunca parada: só 1–3 % dos quadros sem movimento (diferença média entre quadros 3–9 em 0–255).
- Closes enormes de rosto (a cabeça ocupa metade da tela) nos diálogos e nas reações; planos abertos para situar.
- Cortes do subsolo/maquete (chão aberto mostrando o que tem embaixo) e cenas "por dentro" das coisas.

## Bonecos
- Recortes 2D virados para a câmera, de pé dentro do cenário 3D (sombra de contato no chão).
- Cabeça grande em forma de ovo, cor creme/branca com leve degradê de volume; contorno escuro grosso.
- Olhos: ovais pretos com brilho branco; sobrancelhas grossas fazem a expressão (bravo, desconfiado, assustado).
- Corpo de feijão colorido com detalhes (botões, listras, colete); braços e pernas = traços grossos com bolinha na ponta.
- Efeitos desenhados: gota de suor, nuvem de raiva, linhas de vibração, boneco muda de cor quando fica furioso.

## Cenário e cor
- Mundo 3D pintado com textura, contorno preto, cores saturadas; dia azul limpo, noite azul-violeta, interiores quentes.
- Luz com cara de cinema: feixes de luz, brilho (bloom) em lâmpadas/velas, vinheta e fundo desfocado nos closes.

## Narração e som
- Um narrador rápido e contínuo: 3,3–3,7 palavras/s, nenhuma pausa maior que 0,3 s; volume -17 LUFS, LRA 2–3 LU.
- Estrutura: gancho com o fato absurdo na 1ª frase → "Veja só…" → explicação → virada → final de efeito.
- Falas dos personagens entram no meio da narração, curtas.

## Legenda (o dono quer, em português, igual à dublagem)
- Uma palavra por vez (às vezes duas), centralizada a ~64–70 % da altura, fonte arredondada bem grossa, branca com
  contorno escuro e sombra, "pula" ao entrar. Implementado em `src/videos/campo2d/Campo2D.tsx` (Nunito Black).

## Teste feito (campo2d)
- `src/videos/campo2d/` (composição `Campo2D`, 28,9 s): Zé e Gustavo desenhados com `src/videos/pisa/toon.ts`
  (chapéu de palha novo `straw`, bocas de fala `angry_talk`/`talk`/`smile_talk`), dentro da fazenda 3D (FarmWorld),
  câmera contínua com flashes só nas trocas de lugar, legenda palavra a palavra. Voz: `audio2d/` (N 1,18x, Z/G 1,12x).


## Formato história (aprovado em 04/12/2026 — episódio-modelo `src/videos/palha2d`)
Aprendido com shorts animados virais de curiosidade (sem copiar personagens nem roteiros):
- **Narrador conta a história** (~3,7 palavras/s) e cita as falas dos personagens; Zé e Gustavo só têm 1–3 falas
  próprias curtas. A curiosidade vira **o motivo** de alguém fazer algo que parece errado.
- **7–10 lugares** e **roteiro de cores**: tarde dourada → céu fechando → noite de tempestade (relâmpago, chuva,
  lampião na varanda) → manhã azulada → corte de "laboratório". Presets `LIGHTS` + `mixLight()` em `palha2d/world.ts`.
- **Figurantes** (vizinhos na cerca, criança) e **emotes** sobre os bonecos (riso, suor, raiva, fumaça, brilho,
  susto) — classe `Card` com planos de emote em `Palha2D.tsx`. Pele roxa de raiva/susto no vilão da piada.
- **"Veja só:" com corte opaco** (blocos de terra flutuando, gota caindo, respingo, enxurrada) + comparação do dia a
  dia ("bate igual martelinho").
- **VFX no clímax**: chuva instanciada, clarão branco/azulado (`FLASH_T`, `STRIKES`), respingos, palha voando.
- **Termina na virada/piada**, sem pedir para seguir: o vídeo dá loop. O "siga" e a pergunta vão no texto do post e
  no primeiro comentário.
