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

### Personagem mexendo em objeto (pedido do dono, 11/12/2026 — vale para todo episódio)
Toda ação com objeto (subir escada, martelar, capinar com enxada, pintar, carregar balde, abrir porteira…) tem que
"dar certo" com o boneco: nada de boneco parado de frente ao lado do objeto, flutuando ou atravessando ele.
- Use uma **pose própria da ação**, de perfil quando a ação é de lado: `bodySide` em `src/videos/pisa/toon.ts` tem
  `march`, `stand`, `swing`, `push` e **`climb`** (subir escada: um pé no degrau desce em relação ao quadril enquanto o
  outro sobe ao próximo, mãos no montante alternando; com `hammer` fica parado no degrau e martela à frente do rosto).
  Ação que ainda não existe (enxada, pincel…): crie o modo novo no `bodySide`/`bodyFront` antes de usar.
- **Contato**: pés no chão/degrau, mãos na ferramenta/corrimão, a ferramenta encostando no alvo no quadro do golpe.
  Altura do boneco amarrada à mesma fase da animação (ex.: `zeClimb` em `src/videos/causoCoruja/story.ts`: um degrau
  por meio ciclo), para o pé não escorregar.
- **Câmera do lado da ação** (perfil a até ~30°), plano aberto o bastante para ver mão + ferramenta + alvo; o golpe
  sincronizado com o som (`hammerAt`/`HITS`).
- Cartão de perfil perto de objeto 3D: puxe o cartão alguns centímetros na direção da câmera e encolha na mesma
  proporção (ver `scSide` em `CausoCoruja.tsx`) para o objeto não cortar o boneco.
- Confira em **quadros de teste** o começo, o meio e o golpe/contato da ação antes do render.

### Erros de imagem que o dono viu (11/12/2026) — evite em todo episódio
- **Chão piscando** = dois planos na mesma altura (piso do interior em y=0 sobre a grama do mundo, terreiro/estrada a
  poucos mm da grama). Piso de interior com o topo ≥ 1,5 cm acima do chão do mundo; decalques de chão (terreiro,
  estrada, poças) ≥ 2 cm acima e com `polygonOffset`; `cam.near` ≥ 0,08 fora de plano macro (near 0,02 com far 1500
  perde precisão de profundidade e o chão briga ao longe).
- **Tremor de câmera** suave (~4 Hz, amplitude ≤ 2 cm): tremor de 11 Hz vira vibração quadro a quadro em 30 fps.
- **Bicho/objeto apoiado em algo** (coruja no poleiro, filhote, gato no saco): pés EXATAMENTE em cima da superfície;
  calcule a altura do pé no desenho (pixel do pé no canvas → metros) e confira o tamanho relativo (coruja menor que a
  casinha).
- **Animação dos bonecos**: fase de passo/subida arredondada em 16 por ciclo (8 fica "travado", quadro a quadro).
- Rode `scripts/flicker_qa.py` no vídeo final; segundo acima de 1,5% fora de efeito planejado = conserte antes de postar.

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

## Causos do Zé — CONTO DE SUSPENSE (pedido do dono, 11/12/2026; substitui o formato de 07/12)
Pedido do dono: "a história do começo ao fim prendendo o telespectador; pode ser mais pesada, contada como história de
terror ou conto mais profundo, com clima tenso; nem que demore mais o vídeo — se precisa, conta toda a história".
Análise que motivou a mudança (11/12): `automacao/analise_causos_2026-12-11.md`. Piloto: `episodios/causo-14-horta/`.

**Duração**: a que a história pedir, **60 a 120 s** (200 a 360 palavras, 18 a 30 falas). Nada de cortar a história
para caber; corte só o que não aumenta a tensão.

**Tom**: conto de fogueira / terror de roça — medo, mistério, silêncio, noite, barulho que ninguém explica. Sem sangue,
sem morte de gente, sem bicho sofrendo na tela; público geral. A ciência é a REVELAÇÃO do mistério (e às vezes é mais
assustadora que a lenda: "Não é assombração. É bem maior que isso."). O fim pode ser arrepiante (eco do medo) ou
com uma piada seca — nunca um fim "de aula".

**Estrutura (batidas)**:
1. **Cena fria (0–4 s)**: começa NO momento mais tenso da história (o barulho no escuro, o grito, o chão andando),
   com a frase do narrador que cria a pergunta. Depois: "Tudo começou…" e a história volta ao início.
2. **Normalidade quebrada**: a primeira coisa estranha, com 2–3 detalhes concretos que não fecham ("nenhuma pegada",
   "o cachorro não latiu").
3. **Escalada em 3 degraus**: cada dia/noite pior que o outro; o vizinho (Tonho, Dona Cida) dá a explicação do medo
   (assombração, praga, castigo) — contada pelo narrador.
4. **Pista**: um detalhe que o público pode notar antes do Zé.
5. **A vigília / o confronto**: noite, lampião, silêncio, o susto (pausa de som antes, estalo depois).
6. **Revelação**: o Doutor Gustavo explica DENTRO da cena (a câmera atravessa o chão, a parede, a pele…), com uma
   comparação forte do dia a dia ("é uma horta debaixo da sua horta"). Sem corte para "aula", sem tela branca.
7. **Dica prática** em 1 frase (o que fazer se acontecer com você).
8. **Fecho**: eco da cena fria virado (arrepio ou piada seca). Sem "siga" na voz.

**Vozes**: N, Z, G fixas. Os outros (Tonho, netos, Dona Cida) falam pela boca do narrador. Narrador mais lento e grave
(atempo 1,06–1,10; pausas de suspense de 0,35–0,6 s antes do susto). Tags da Fish Audio: `(whispering)`, `(scared)`,
`(shouting)` — no máximo 1 por fala.

**Animação (o que os virais fazem e o nosso não fazia)**:
- **Boca pelo volume da voz** (`mouth.json`, como nos reels da Bergvann) — nunca o ciclo fixo.
- **Corpo atuando**: toda fala tem uma pose (apontar, mão na cabeça, agachar, encostar o ouvido no chão, recuar) e
  todo susto tem um **"take"**: o corpo encolhe e estica (squash & stretch 0,15 s), olhos saltam, emote de susto.
- **Planos de 1 a 2,5 s** (máx. 3,5 s num plano de clima). **Zoom rápido** (crash zoom) no susto e na revelação,
  **tremida de câmera** no impacto, **chicote** (whip) entre lugares. Câmera nunca parada.
- **Luz de suspense**: noite azul-escura, lampião quente com halo, sombras longas, vinheta, névoa baixa; o "monstro"
  aparece primeiro só como som e silhueta.
- **Legenda "pop"**: cada palavra entra com um pulinho (escala 1,25 → 1 em 0,12 s); palavras-chave amarelas; palavra
  de medo pode tremer.
- Plaquinha "CAUSOS DO ZÉ" só de 0 a 1,5 s; depois só 2–4 plaquinhas de fato (números) na revelação.
- Objetos do tema bem desenhados (nada de cone cru); conferir em quadro de teste.

**Som**: cama de tensão (drone grave + vento), batida de coração na escalada, **silêncio total de 0,3–0,5 s antes do
susto** e estalo/"stinger" no susto, efeitos de foley (passos no barro, lampião, porta, folha), coruja/grilos à noite;
música só onde ajuda (caixinha de música desafinada, cordas graves). Funções prontas: `audio_causo/tension.py`.

- A história é inventada; a ciência é de verdade, com fonte no `SCRIPT.md`. Bicho doente = "chama o veterinário";
  nada de tratamento caseiro.

### Causos do Zé — formato "TEIMOSO QUE TINHA RAZÃO" (pedido do dono, 11/12/2026)
Segundo sabor dos Causos, inspirado em dois shorts que o dono mandou ("Por que o prefeito odiava esta estrada" e "A casa
rosa que protegia uma estrada"). **Alterne**: um causo de suspense, um "teimoso que tinha razão". Teste:
`episodios/causo-16-coruja/` + `src/videos/causoCoruja/` (composição `CausoCoruja`) + `audio_causo_coruja/`.
**Batidas** (75–95 s, 230–300 palavras, 16–20 falas):
1. **Ação estranha na 1ª frase** ("O Seu Zé pregou uma casinha no alto do paiol... e convidou uma assombração pra morar
   nela.") — cria o "por quê?". Corpo inteiro, em ação, já no 1º quadro.
2. **"Veja bem:"** — o contexto em 1–2 frases (o problema de verdade).
3. **O jeito "de sempre"** do vizinho (Tonho), rápido e confiante.
4. **O teimoso insiste** com detalhes concretos/absurdos (onde pregou, pra que lado virou o buraco).
5. **A zombaria** — de preferência a **lenda do folclore** (rasga-mortalha, Saci, Boitatá, Mãe-d'água): a vila tem
   medo/ri; o vizinho debocha (a fala dele sai na voz do narrador, a boca do boneco acompanha o narrador).
6. **O preço**: o teimoso aguenta o incômodo (o grito, o cheiro, o barulho) com um detalhe engraçado.
7. **Salto de tempo visível** ("4 MESES DEPOIS") → o jeito de sempre falhou, o do teimoso deu certo.
8. **A ciência é a virada** (o porquê, com 1–2 números de fonte), dentro da cena — sem aula.
9. **Fecho de uma linha**, seco e irônico, na voz do Zé ("Agouro ela é mesmo, Tonho. Pros ratos!").
A dica prática e a pergunta vão no texto do post e no primeiro comentário, não na voz.
**Animação**: muito plano aberto de corpo inteiro com ação (subir escada, martelar, andar, atravessar a rua), closes só
nas reações; carimbo de salto de tempo (`SKIPS`); dia/entardecer/noite/colheita dourada; legenda em **blocos de 1 a 2
palavras** (até ~13 letras, quebra na pontuação; a palavra ainda não falada fica meio apagada). Música leve e curiosa
(baião de violão, triângulo, caixinha de música) com só 1–2 respiros sombrios; sem drone o tempo todo.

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
- Personagens da lenda são desenhos novos do canal, sem copiar a versão de nenhuma obra (livro, novela, desenho ou
  jogo). Clima de terror de fogueira (ver "Conto de suspense" acima), sem sangue e sem nada impróprio para o público geral.
