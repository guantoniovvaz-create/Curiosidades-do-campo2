# Estudo do ESTILO DE ANIMAÇÃO — canal "eu te falo" (@eutefaloo)

Data: 22/12/2026. Objetivo: reproduzir a TÉCNICA e o RITMO com os NOSSOS bonecos (Seu Zé, Tonho, Doutor Gustavo, Dona
Cida…). Nada de copiar personagens, nomes, desenhos ou roteiros deles.

**Como foi feito**
- Lista dos Shorts mais vistos (vidIQ): 5 créditos.
- 7 vídeos assistidos do começo ao fim pelo "watch" do vidIQ, com pedido de lista de planos com minutagem,
  contagem de cortes, boca, olhos, contorno, legenda, voz, música e efeitos: 7 × 10 = 70 créditos.
- Capas (primeiro quadro/quadro escolhido) de 7 vídeos + avatar olhadas com os meus olhos (grátis).
- **Total gasto: 75 créditos vidIQ** (limite era 80).
- Não deu para baixar vídeo (a rede bloqueia youtube.com para o yt-dlp), então não há quadros extraídos com ffmpeg.
  As minutagens vêm da análise do vidIQ (a ferramenta às vezes erra detalhe pequeno, como nacionalidade de figurante;
  os números de cortes e o estilo batem entre os 7 vídeos e com as capas, então são confiáveis no geral).

**Canal** (ID UCIHGOIfMy4VECMU24IuwwKg): só Shorts de **59 s a 1 min 44 s** (quase todos **72–94 s**), 2 a 3 vídeos por
dia (11h, 15h, 20h), narrador brasileiro. Avatar: um astronauta no mesmo estilo dos bonecos (cabeça branca redonda,
olho de ponto, bochecha rosada, bandeira do Brasil).

## Vídeos analisados (os 7 mais vistos)

| # | Vídeo | Views | Duração | Cortes no total | Cortes em 0–15 s | Plano médio |
|---|---|---|---|---|---|---|
| 1 | Ele fez 1.000 buracos numa ponte novinha (EzrwJqK6Fuk) | 4,58 mi | 1:32 | 34 | 9 | 2,6 s |
| 2 | Por que pintavam navios de guerra como zebras (-cCRXQ9UdZs) | 2,95 mi | 1:22 | 36 | 9 | 2,2 s |
| 3 | Por que o prefeito odiava esta estrada (wBIrAwxu3Oc) | 2,37 mi | 1:21 | 24 | 7 | 3,2 s |
| 4 | Ele achatou a espingarda como um bico de pato (vsIT9ukvQPA) | 1,80 mi | 1:12 | 28 | 8 | 2,5 s |
| 5 | A mulher que vivia apagando o farol (5mn3SiK_PUs) | 1,63 mi | 1:34 | 27 | 5 | 3,4 s |
| 6 | O motorista que apagava o giz do próprio pneu (E8tT07fhau4) | 1,42 mi | 1:18 | 27 | 9 | 2,8 s |
| 7 | Por que o alfaiate apertava o manto do rei toda noite? (ApsTHba6FmA) | 1,42 mi | 1:15 | 24 | 5 | 3,0 s |

**Média: 1 corte a cada ~2,8 s no vídeo todo, mas 1 corte a cada ~2 s nos primeiros 15 s** (7,4 cortes em 15 s).
O começo é mais picado; o meio respira mais (planos de 3–5 s nas explicações e nas montagens de "dias").

---

## 1. Técnica, ferramenta provável e nitidez

- **Bonecos 2D recortados (cutout/marionete digital) colados em cenários 3D renderizados.** É exatamente a família do
  nosso modelo 2D: cartão chapado em pé dentro do mundo 3D, com sombra de contato no chão.
- Os bonecos são **rigados por articulação** (ombro, cotovelo, quadril, joelho giram em pino), com interpolação suave
  e **poses-chave trocadas de estalo** (pose a pose). Não é desenho quadro a quadro.
- **Cenários 3D com cara de jogo** (Unity/Unreal/Blender estilizado): sombras reais do sol, nuvens volumosas, água
  com onda, trigo, prédios de tijolo, carros low-poly. Nos vídeos mais novos (farol, rei) o fundo parece mais
  "pintado" e desfocado (bokeh de luz no farol) — provável mistura de cena 3D com **imagens de fundo feitas por IA**
  e desfoque forte. Ferramenta provável dos bonecos: After Effects/Moho/Cartoon Animator (rig 2D) compostos por cima
  de render 3D. Não dá para ter certeza da ferramenta; a técnica é clara.
- **Nitidez**: 1080×1920, bonecos com contorno limpo e nítido, fundo com profundidade de campo (desfoca nos closes,
  nítido nos abertos), desfoque de movimento nos voos rápidos de câmera.
- Uma vez por vídeo, mais ou menos, entra um **inserto "diagrama"** (mapa visto de cima com linha tracejada, seta
  vermelha, mira, prancheta com desenho técnico, corte do túnel de vento) para explicar a ciência (vídeos 1, 2, 4, 6).

## 2. Personagens

- **Formato** (estilo "tirinha"): cabeça **grande e redonda** (quase círculo, levemente oval), branca/creme; corpo de
  **cápsula/feijão** com roupa (uniforme, colete, terno, manto); **braços e pernas de palito preto** fino com
  **mãozinha redonda branca** na ponta (e botinha/sapato nos pés). Altura ~3 cabeças.
- **Identidade vem do chapéu e da roupa**: quepe, boné de marinheiro com pompom, chapéu de feltro, coroa, capacete,
  boina; bigode, barba e óculos fazem o resto. Cada personagem tem uma cor forte de roupa (vermelho do guarda de
  trânsito, amarelo da capa de chuva, azul do engenheiro).
- **Olhos**: dois **pontos pretos** (às vezes oval preto com brilho); no susto viram **círculos brancos grandes com
  pupila pequena**. Piscada = troca rápida por um traço. Nos vídeos mais novos os olhos ficam maiores, com esclera
  branca e pálpebra caída (cara de deboche/cansaço) — ver capa do farol e do rei.
- **Sobrancelhas**: traço preto grosso solto, é o que faz 80% da expressão (V de bravo, arco de deboche, ondulada de
  medo, uma levantada de "esperto" — igual ao avatar).
- **Boca**: formas trocadas (reta, "O", sorriso de lado, "D" gritando, dentes cerrados). **Não é lip sync fonético**:
  a boca abre e fecha no ritmo da voz e troca de forma nas falas de efeito. Muitas vezes o personagem só faz a cara
  enquanto o narrador fala por ele.
- **Bochecha rosada** e textura pintada (barba com fios, veludo do manto) nos vídeos mais recentes — o desenho
  está ficando mais "ilustrado" e menos chapado.
- **Contorno**: preto, grosso e uniforme (~4–6 px em 1080), igual no corpo, cabeça e objetos de mão.
- **Sombreado**: cor chapada + meia sombra dura de um lado (cel shading), às vezes um degradê suave para combinar com
  a luz do cenário (luz quente de vela, azul da noite).
- **Expressões exageradas de desenho**: **cabeça fica roxa de raiva com fumaça saindo** (vídeo 1, 0:20–0:22),
  **gota de suor** pulando (vídeos 1, 5, 6), **olhos saltados** no desastre (1, 1:08), olhar vidrado de "hipnose"
  (3, 0:57–1:04), cara de paisagem (6, 0:27).
- **Movimento**: andar saltitante (o corpo quica), squash & stretch curto nos sustos e impactos (botão estourando,
  chapéu voando, pulo), acessórios com movimento secundário (barba, pompom, trança). Personagens **fazem a ação de
  verdade com o objeto**: solda faiscando, rolo de tinta subindo, martelo na bigorna, mangueira com o dedão, giz no
  pneu, alavanca do farol, comer uma ervilha com talher gigante.
- **Figurantes** em quase toda cena (marinheiros zombando, gente no cais apontando, guardas, colega na janela) —
  a vila reage em grupo.

## 3. Cenários

- **Mundo 3D estilizado, cores saturadas**: céu azul forte com nuvens gordas, grama verde, trigo dourado, água azul
  com espuma; cidade de tijolo vermelho; castelo de pedra com estandartes; selva com palmeiras.
- **Muitos lugares por vídeo** (5–10): obra, escritório/sala de mapa, rua, interior, exterior de noite, "laboratório"
  de explicação. Cada lugar tem detalhe que conta a história (placa "2 HOUR PARKING", calendário, relógio de parede,
  quadro-negro com o plano, cartaz "DO NOT TOUCH").
- **Luz conta o tempo**: dia azul → pôr do sol dourado (1, 0:46) → tempestade noturna azul-marinho com relâmpago e
  poste amarelo (1, 0:54–1:08); farol com neblina e halo âmbar; castelo com lareira laranja contra janela azul.
- **Profundidade**: fundo desfocado nos closes, névoa/atmosfera nos abertos, sombras longas, primeiro plano com objeto
  (bóia, caixa, balde) dando camada.
- **Texto do mundo em inglês** (placas, calendário "MON/TUE…", "FRIDAY", "KEEPER WANTED") — sinal de que os cenários
  são de um pacote/canal gringo traduzido. Para nós: placas em **português** e de roça.

## 4. Câmera e montagem

- **Quase todo plano é parado ou com empurrão lento (push-in)**. A energia vem dos **cortes secos**, não da câmera
  passeando. Diferente do nosso modelo, que anda o tempo todo.
- **Zoom punch** (corte/salto rápido para mais perto) no grito, no susto e na revelação (2, 0:10; 4, 0:03; 5, 0:13 e
  1:00; 6, 0:46).
- **Tremida** só em impacto: tiro, batida de carro, ponte caindo, porta chutada, bronca (1, 0:54–1:08; 3, 1:04).
- **Chicote vertical** (whip pan para baixo) para ir de um andar a outro / para a masmorra (7, 0:08 e 1:06).
- **Voo de drone rápido** sobre a estrada/oceano para mostrar escala (3, 0:10–0:14 e 0:34; 2, 0:40).
- **Tipos de plano que se repetem**: plano médio de 1–3 bonecos (o mais comum), close de reação, **inserto de objeto**
  (relógio, calendário, placa, ficha de multa, botão, coroa rolando), **plano de cima** (olhar pelo buraco da ponte,
  mapa, prancheta), **POV** (periscópio com mira, janela do colega).
- **Montagem de "dias"** com o MESMO enquadramento repetido e só uma coisa mudando (farol: MON sopa → TUE → WED placa
  → THU corrente + guarda → FRI o guarda conta junto, 0:15–0:32; motorista: multas de seg. a sex., 0:41–0:45;
  ponte: carro em outubro → novembro → dezembro balançando cada vez mais, 0:46–0:54). É a "regra de 3" em imagem.
- **Transições**: 95% corte seco. Raro: chicote, nuvem de fumaça (5, 1:21), dissolve na explicação (6).

## 5. Texto na tela

- **Legenda**: **1 a 2 palavras por vez**, no centro, a **~67–71% da altura** (abaixo do peito dos bonecos).
  Fonte **sem serifa bem grossa** (tipo Montserrat ExtraBold/Black), **branca**, **contorno preto médio + sombra
  escura suave**. Tamanho moderado: a palavra "silenciosa." ocupa ~36% da largura (≈ 65–75 px de fonte em 1080).
  **Mantém minúscula e pontuação** ("é silenciosa.", "tá definhando!", "Aí,", "O chefe"); às vezes uma palavra-chave
  em MAIÚSCULA ("ZEBRA,") ou em **amarelo**. Entra com um pulinho (pop).
- **Sem título fixo, sem pergunta gigante, sem emoji, sem onomatopeia escrita.** Todo o resto do texto é **objeto do
  cenário** (placa, calendário, jornal, quadro-negro, contador mecânico "navios perdidos esta semana" 10→20, cartaz
  na mão do personagem).
- **Gráficos só no inserto de explicação**: setas vermelhas, linha tracejada, mira, anéis brilhando (2, 0:58–1:07;
  4, 0:51–1:00; 6, ~0:53). E uma estrela de "pow" amarela num soco (3, 1:18).

## 6. Som

- **Narrador**: homem adulto (25–35 anos), português do Brasil, tom de contador de história bem-humorado, **3,0–3,6
  palavras/s** (mais lento que o nosso 3,7+), quase sem pausa. Ele conta as falas dos personagens ("o prefeito
  disse…").
- **Falas de personagem**: em alguns vídeos há falas curtas com voz própria (almirante: "A gente vai pra guerra ou pro
  circo?"; motorista: "Não tem giz nenhum!"); em outros nenhuma — só grunhidos e reações. Quando existe, é 1 linha
  curta e engraçada.
- **Música**: sempre baixa, por baixo da voz: **pizzicato de cordas/violão brincalhão** (comédia), marchinha de
  metais (guerra), acordeão de marinheiro com mistério (farol), e **vira orquestra tensa** no clímax (tempestade).
- **Efeitos (muitos, um a cada 2–4 s, sempre ligados à ação)**: solda chiando, rolo de tinta, alavanca "clunk",
  passos rápidos, cadeado, relógio tique-taque, giz rangendo, papel do calendário, multa batendo no vidro, botão
  "ping" + "splash" na sopa, porta chutada, coroa rolando, grade da cela batendo, vento assobiando, batida e
  explosão, trompete de deboche, "wah-wah" de derrota no fim (6, 1:15).
- **Silêncio**: praticamente não existe; o ritmo é contínuo.

## 7. Primeiro quadro e primeiros 3 s

- **Começa no meio da AÇÃO ESTRANHA** que o título promete, com o personagem já fazendo a coisa "errada", em plano
  médio ou close, sem apresentação:
  - ponte: o engenheiro soldando buracos no piso novo, chefe olhando (0:00);
  - navio: o pintor passando tinta preta de zebra no casco (0:00);
  - estrada: rolo compactador fazendo a estrada torta, vista de cima (0:00);
  - espingarda: marreta achatando o cano na bigorna com faísca (0:01);
  - farol: ela puxa a alavanca, a luz apaga, navio bate ao fundo (0:00);
  - giz: motorista esfregando o pneu, câmera torta (0:00);
  - rei: alfaiate à luz de vela ajustando o manto gigante (0:00).
- **Primeira frase = a ação absurda dita em voz** ("Ele pintou o navio de guerra com listras malucas de zebra…",
  "Ele precisava construir uma estrada…"). A legenda já aparece no 1º quadro.
- **2–3 cortes nos primeiros 3 s** (close da ação → plano aberto que mostra a escala → reação de quem acha absurdo).

## 8. Final

- **Termina na virada**, com um **plano "herói"** do teimoso: sorriso de lado, piscadela, pose (pintor de zebra vira
  uniforme do almirante; engenheiro soldando mais um buraco com faísca; Etta com a mão na alavanca; alfaiate de
  coroa). Às vezes o vilão derrotado ("wah-wah").
- **Sem "se inscreva", sem tela final**. O último plano costuma **voltar ao lugar/ação do primeiro** (ponte, farol,
  estrada), o que faz o loop parecer natural.

## 9. Capa / thumbnail

- A capa do Short é **um quadro do próprio vídeo** com a **legenda de 1 palavra visível** (não há arte de capa
  separada nem texto grande): 1–3 bonecos em plano médio/close, expressão forte (deboche, raiva, susto), cenário
  colorido e desfocado ao fundo, objeto da história visível (estátua dourada, alavanca, espingarda, coroa).
- Paleta das capas: céu azul + uma cor quente forte (laranja, dourado, vermelho).

---

## 10. Como fazer igual no NOSSO projeto (do mais importante ao menos importante)

Base: piloto aprovado `src/videos/viralManga3` (cartões de `src/videos/pisa/toon.ts`, `mouth.json`, legenda Nunito
Black, `SHOTS` com câmera de 2 pontos). Muita coisa já temos; o que falta é sobretudo **ritmo de corte do começo,
insertos de objeto, montagem de dias, expressões de desenho e o tom da legenda**.

| Prioridade | O que eles fazem | O que já temos | O que falta e como fazer |
|---|---|---|---|
| 1 | **1º quadro = a ação estranha acontecendo**, com o personagem fazendo a coisa com o objeto | Regra viral 3 no `CLAUDE.md`; ações com contato (`bodySide`: march, swing, push, climb) | Fazer o plano 1 SEMPRE de ação com objeto (ex.: Zé furando a caixa d'água, pintando a vaca de listra, enterrando garrafa no canteiro). Criar os modos de ação que faltarem no `bodySide`/`bodyFront` (pincel, rolo, enxada, mangueira com o dedão) antes do episódio. |
| 2 | **Cortes: ~2 s nos primeiros 15 s, ~3 s no resto**; planos quase parados (push-in lento) | `SHOTS` com 2 pontos de câmera; regra "corte a cada 1,5–2 s" | Manter 1,5–2 s só até 15 s; depois liberar 2,5–4 s nas explicações. Trocar parte dos movimentos largos por **push-in lento** (fov −2° e câmera andando 0,2–0,4 m no plano). Camera mais calma = boneco e ação mais legíveis. |
| 3 | **Zoom punch** no grito/susto, **tremida** só no impacto, **chicote** para mudar de andar/lugar | Crash zoom e tremida citados no ESTILO_2D (tremor ~4 Hz ≤ 2 cm) | Adicionar ao tipo `Shot` um campo `fx: "punch" | "shake" | "whip"` com tempo: punch = corte para fov −8° em 2 quadros; shake = 0,3 s, 4 Hz, decai; whip = desfoque de movimento vertical 6 quadros entre dois planos. Usar 3–5 punches por vídeo, só em grito/susto/revelação. |
| 4 | **Insertos de objeto** (relógio, calendário, placa, multa, botão, coroa rolando) e **plano de cima/POV** | Cenários ricos (`set.ts`, `yard.ts`) com relógio, vela, oratório | Planejar 4–6 insertos de 1–1,5 s por vídeo: folhinha de parede virando, relógio de parede, balde, porteira, placa "PROIBIDO…", nota de compra. Criar 1 plano de cima por vídeo (olhar o buraco, a horta de cima, a mesa com o mapa da fazenda). |
| 5 | **Montagem de "dias"** com o mesmo enquadramento repetido e uma coisa mudando (escalada visual) | Regra de 3 com escaladas dentro da cena | Fazer as 3 escaladas com **câmera idêntica** e só o detalhe mudando + plaquinha do cenário (folhinha "SEGUNDA/TERÇA/QUARTA", lua mudando, pilha de baldes crescendo). Reaproveitar o mesmo `cam` do `SHOTS` 3 vezes. |
| 6 | **Expressões de desenho**: cabeça roxa com fumaça, gota de suor, olhos saltados, olhar vidrado, sobrancelha levantada de esperto | Emotes e pele roxa (`Palha2D.tsx`/`Card`), sobrancelhas no `toon.ts` | Juntar num kit reaproveitável no `toon.ts`: `rage` (roxo + 2 jatos de fumaça), `sweat` (gota que pula), `shock` (olho branco grande + pupila pequena + squash 0,15 s), `smug` (uma sobrancelha alta + sorriso de lado + piscada). 1 expressão forte a cada ~5 s. |
| 7 | **Legenda 1–2 palavras, minúscula com pontuação, branca, contorno médio + sombra, ~69% da altura**, palavra-chave amarela/maiúscula | Nunito Black 92 px, contorno 22 px, top 68%, pop, palavras amarelas | Testar versão mais leve: fonte ~76 px, contorno ~10 px + sombra preta 40% (deslocada 4 px), manter minúscula e a pontuação da fala; 1 palavra-chave por frase em amarelo. Posição igual (68–70%). |
| 8 | **Figurantes reagindo em grupo** (zombando, apontando, rindo) | Tonho, Dona Cida, netos desenhados | Ter sempre 2–4 figurantes na vila/feira para a zombaria (corte de 1,5 s com todos rindo/apontando) e para o fim (todos copiando o teimoso). |
| 9 | **Inserto "diagrama" na explicação** (setas, tracejado, mapa de cima) | "Veja bem:" com corte visual dentro da cena; regra "nada de texto por cima" | Sem quebrar a regra do dono: fazer o diagrama **como objeto do cenário** (o Doutor Gustavo riscando no quadro-negro, na terra com graveto, ou num papel de pão), com setas desenhadas nele. 1 por vídeo, 3–5 s. |
| 10 | **Final herói + volta ao lugar do início** | Regra 7: fim no espetáculo, na última palavra | Último plano = o teimoso (Zé) no mesmo lugar do 1º quadro fazendo a mesma ação, com sorriso de lado/piscada; o vilão (Tonho) imitando ele ao fundo. |
| 11 | **Efeito sonoro a cada 2–4 s** ligado à ação + música de pizzicato/violão que vira tensa no clímax | `audio_manga3/` (gen, align, assemble), sons por código | Lista de efeitos por plano no roteiro (passo, balde, porteira, galinha, martelo, relógio, sino, "wah-wah" de derrota, trombone de deboche). Música: baião/violão pizzicato leve; só no clímax entra cordas graves. |
| 12 | **Narrador 3,0–3,6 palavras/s**, 1 falinha curta de personagem nos picos | Voz 1 Fish Audio, atempo 1,28 (~3,7+) | Pode baixar um pouco o atempo (1,18–1,22) quando o vídeo tiver muita ação para ver. Manter só o narrador (regra do dono). |
| 13 | **Bochecha rosada, olhos maiores com esclera, textura pintada** (tendência dos vídeos novos) | Bonecos chapados do `toon.ts` | Opcional: bochecha rosada leve e uma variação de olho grande com pálpebra caída para deboche. Só depois dos itens 1–8. |
| 14 | **Duração 72–94 s** | Regra do dono: 40–62 s | **Não mudar sem o dono**: o canal deles retém em 80–90 s porque corta a cada 2–3 s e tem 25–35 planos. Se um dia testar mais longo, só com esse número de planos. |

**Resumo em uma frase**: o segredo visual não é câmera passeando, é **muitos planos curtos e parados, cada um
mostrando UMA ação clara com um objeto**, com reação exagerada de desenho, insertos de objeto e montagem de "dias",
tudo amarrado por narrador contínuo, efeito sonoro em cada ação e legenda de 1–2 palavras.

## Comparação com o outro estudo (Gui, o Duende)
Quando este estudo foi escrito, `automacao/estudo_duende/02_animacao.md` ainda não existia (só `01_crescimento.md` e
`03_roteiros.md`). Pelo `01_crescimento.md`, o Duende usa a **mesma técnica** (bonecos 2D de cabeça redonda e olho de
ponto em cenário 3D realista, legenda grande), mas com tema de roça/quintal — ou seja, os dois canais confirmam o
mesmo molde; o "eu te falo" é a versão de história/engenharia/guerra, com 72–94 s e ~30 planos por vídeo.
