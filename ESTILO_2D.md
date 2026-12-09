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

## Molde curto com loop (05/12/2026 — episódio-modelo `src/videos/joaninha2d`, substitui o formato história longo)
Tirado da análise dos shorts que mais retêm (curiosidade/ciência animada, 30–40 s):
- **Duração 30–40 s**: ~100–135 palavras em 9–13 falas, narração rápida (N 1,18x, Z/G 1,12x), pausas ≤ 0,18 s.
- **1ª frase em 2ª pessoa, ameaça ou promessa** ao espectador, com o assunto em close grande já no 1º quadro
  ("Se você matar esse bicho, sua horta perde a guerra."). O 1º quadro serve de capa: assunto grande e nítido.
- **Dois ciclos problema → solução**: problema 1 → o Zé erra → o Gustavo corrige e a curiosidade aparece em ação →
  falsa vitória ("Ganhamos!") → "Ainda não." problema 2 → "Veja só:" explicação visual → dica prática.
- **Plaquinhas de ciência na tela** (pílula amarela no topo, 2–4 palavras em MAIÚSCULAS; vermelha para o vilão),
  4–6 por vídeo, no instante da palavra; contador quando há algo para contar ("PULGÕES COMIDOS: 3"). Implementado
  em `TAGS`/`tagAt` (`joaninha2d/story.ts`) e `TagCard` (`Joaninha2D.tsx`).
- **Legenda palavra a palavra com palavra-chave em amarelo** (#ffd23a, 1,12x): lista `KEYWORDS` em `story.ts`.
- **Loop**: a última fala fica em aberto ("…lembra…") e o último plano volta ao enquadramento do 1º quadro, para o
  vídeo recomeçar no gancho e "completar" a frase. Trilha e ambiente também emendam (sem batida final).
- Corte a cada 1,5–3,5 s (14 planos em 37 s), câmera sempre andando, closes macro com foco cravado no bicho.
- **Zoom (aprendido no episódio da joaninha)**: aproximação só em close de emoção (Zé bravo/feliz, "Para!" do
  Gustavo), curta (fov cai no máximo 2–4° e a câmera anda ≤ 0,3) e sempre centrada no rosto — o rosto termina
  inteiro, com o chapéu dentro do quadro. Planos de informação (drone até o personagem, quem chega, bicho comendo,
  personagem com a planta) ficam SEM zoom: deslize lateral lento, com o assunto inteiro do começo ao fim. Em bicho
  pequeno, lembre que o quadro em pé é estreito (largura ≈ 0,56 × altura): afaste a câmera até o bicho caber com
  folga e mire na cabeça dele, nunca no meio do corpo. O último quadro de cada plano tem de mostrar o assunto —
  confira o começo, o meio e o fim de cada plano nos quadros de teste.

## Causos do Zé (07/12/2026 — série de histórias, post das 20h45)
Pedido do dono: um vídeo por dia explicativo (molde curto, 12h10) e outro contando histórias (20h45), com a marca
"Causos do Zé". Parte do formato história (`src/videos/palha2d`), mais curto e com gancho mais rápido:
- **45 a 55 s**, 150 a 200 palavras em 12 a 16 falas; narrador conta (~3,7 palavras/s) e cita o vizinho; Zé 1–3 falas,
  Gustavo 2–5 (a explicação "Veja só:" é dele).
- **Gancho no 1º segundo**: frase de suspense na voz do narrador sobre algo que parece doido ou perigoso ("O Seu Zé
  ligou o aspersor na noite mais fria do ano…"), com o momento mais forte da história já no 1º quadro (capa).
- **Marca da série**: plaquinha "CAUSOS DO ZÉ" (TagCard) de 0 a 1,5 s, e `--tag "CAUSOS DO ZÉ"` na capa.
- Batidas: gancho → situação → o Zé (ou o vizinho Tonho) faz o que parece certo → o Doutor Gustavo propõe o
  esquisito → clímax com troca de luz (noite, chuva, geada, tempestade) → resultado de manhã → "Veja só:" em corte
  opaco/estúdio com a ciência em imagem e comparação do dia a dia → virada final engraçada (fim na piada, sem loop e
  sem "siga" na voz).
- 3–5 plaquinhas (fora a da marca) e 6–10 palavras-chave amarelas, como no molde curto. Câmera, legenda, zoom,
  closes de bicho e regras de rosto/chapéu: as mesmas do molde curto.
- A história é inventada; a ciência é de verdade, com fonte no `SCRIPT.md`. Bicho doente = "chama o veterinário";
  nada de tratamento caseiro.

### Conto na varanda (variante dos Causos, pedido do dono 07/12/2026)
Mais ou menos **1 a cada 3 causos** (os marcados "conto" em `automacao/causos.md`): em vez do narrador contar o causo
direto, o **Zé conta a história na varanda** — à noite, lampião aceso, cadeira de balanço — para uma plateia, e a
história vira um flashback. Alterne a plateia:
- **netos Juca (~9 anos: camiseta vermelha, boné azul virado, joelho ralado) e Nina (~7 anos: tranças, vestido
  amarelo, chinelo)**, sentados numa esteira;
- **vizinhos** (Tonho de bigode grisalho e chapéu de couro; Dona Cida de lenço na cabeça e xícara de café), em
  banquinhos;
- **o Doutor Gustavo**, encostado na coluna com uma caneca.
Netos e vizinhos **não têm voz própria** (as vozes são fixas: N, Z, G): o narrador conta o que eles dizem ("A Nina
quis saber…"). Desenhe-os com `bodyFront` de `src/videos/pisa/toon.ts` (crianças em ~0,7 da altura, cabeça um pouco
maior) e guarde os outfits num lugar reaproveitável para os próximos contos.
- **Temas**: causos de roça E **lendas do folclore** — brasileiro (Boitatá, Saci, Curupira, Iara, boto, lendas
  indígenas da mandioca, do guaraná, da vitória-régia) e de outros países (o pastor Kaldi e o café, Johnny Appleseed,
  a cigarra e a formiga, o imperador e o chá). Diga de que povo/lugar é a lenda; lenda indígena com respeito, como
  história de um povo, nunca como bobagem.
- **A ciência continua obrigatória**: o Zé conta a lenda como lenda; o Doutor Gustavo mostra no "Veja só:" o fato de
  verdade que está por trás (fogo-fátuo, redemoinho, cafeína, mandioca brava…). Se a ciência ainda discute, diga
  isso ("a ciência ainda discute os detalhes"). Nunca afirme que o ser da lenda existe.
- **Visual**: gancho com close do Zé no lampião e o elemento da lenda já no 1º quadro; flashback em tom de lembrança
  (cor quente desbotada + vinheta + grão leve, o Zé menino sem bigode quando for lembrança dele); corte de volta à
  varanda nas reações da plateia; fim na piada com a plateia (ou com o próprio Zé) — sem loop.
- Personagens da lenda são desenhos novos e simpáticos do canal, sem copiar a versão de nenhuma obra (livro,
  novela, desenho ou jogo). Nada de cena de terror: suspense de fogueira, de rir no fim.
