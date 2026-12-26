# "VOCÊ SABIA" — "PEIXE COME CAPIM?!" (MOLDE CURTO, 27/12/2026, 12h10, TikTok + YouTube)

Pedido do dono em 26/12: "faça o conteúdo desse vídeo para amanhã" (short "Por que uma carpa alimenta mais três peixes no tanque?", do canal
Short Animal, 5,2 mi de views em 2 dias). Usamos só o **assunto**: roteiro, personagens, ordem, desenho e piadas são nossos. Nada de imagem, frase
ou personagem do outro canal. Fórmula da casa: o Zé faz uma coisa de doido, o Tonho ri, a água "estraga"… e era comida.

- Composição `Carpas` (`src/videos/carpas`), áudio `audio_carpas/`, 37,73 s (1132 quadros), 126 palavras, narrador "Voz 1".
- **Um problema só**: a água ficou verde, o tanque estragou? Surpresa do meio (18,4 s): "Esse verde é alga: comida!".
- **Emenda**: "E agora é o Tonho que chama todo mundo na beira da cerca:" → "Se você acha que peixe não come capim, olha só esse aqui."
- Tom: sol de manhã, cor viva, graça de bicho. Nada de nojo no s11: é bolinha verde e cara de sem graça.

## Falas (tempo da voz montada)
| # | s | Texto |
|---|---|---|
| 01 | 0,08–2,97 | Se você acha que peixe não come capim, olha só esse aqui. |
| 02 | 3,22–7,47 | O Zé jogou um feixe inteiro no tanque, e o Tonho riu: "Vai criar peixe ou vaca?" |
| 03 | 7,82–11,62 | Só que a carpa-capim foi puxando, folha por folha, até não sobrar nada. |
| 04 | 11,80–15,78 | Ela digere mal. O que sai do outro lado vira adubo… e a água ficou verde. |
| 05 | 16,08–17,92 | "Acabou com o tanque!", gritou o Tonho. |
| 06 | 18,36–20,91 | Acabou nada. Esse verde é alga: comida! |
| 07 | 21,05–25,93 | A carpa-prateada coa a água, feito peneira. A cabeça-grande engole os bichinhos que nadam nela. |
| 08 | 26,17–29,17 | E o que afunda? A carpa-comum revira a lama e aproveita. |
| 09 | 29,67–34,46 | Na China, tem até ditado: quem trata bem de uma carpa-capim alimenta mais três peixes. |
| 10 | 34,86–37,71 | E agora é o Tonho que chama todo mundo na beira da cerca: |

Segundo de cada palavra: `captions.json`; momentos-chave: `trajetos.ts` (`T`).

## Fatos e fontes (conferidos por busca em 26/12; as páginas não abrem direto desta máquina, a busca trouxe o trecho)
- **Ditado chinês**: "If you feed a grass carp well, you can feed three other fish at the same time" e "since the droppings of the grass carp are
  rich in undigested plant fibres, they help the development of plankton which feeds silver and bighead carps" — FAO, policultivo na China
  (https://www.fao.org/4/AD016E/AD016E06.htm, com a mesma frase em https://www.fao.org/4/ac862e/AC862E06.htm).
- **O que sai da carpa-capim vira adubo e a água cria alga**: "as suas fezes contribuem para a adubação do tanque" — trechos do estudo de Passo Fundo/RS
  e do Boletim Epagri 146 (links abaixo).
- **Digere mal**: o grande consumo diário de forragem "deve-se à baixa digestibilidade dos vegetais"; as fezes servem "como adubação orgânica para o corpo
  d'água", principal motivo de criar carpa-capim em policultivo — estudo com teosinto, UFSM (https://www.redalyc.org/pdf/331/33138231.pdf);
  intestino curto e sem celulase — UFPel (https://periodicos.ufpel.edu.br/index.php/CAST/article/view/4527/3394).
- **Prateada = algas; cabeça-grande = plâncton (bichinhos); comum revolve o fundo e solta nutriente** — estudo de Passo Fundo/RS
  (https://periodicos.univali.br/index.php/bjast/article/view/3590/3153); Epagri, Boletim Técnico 146, "Manejo alimentar das carpas em policultivo"
  (https://publicacoes.epagri.sc.gov.br/BT/article/download/2344/2091/18493). Na voz e no texto o nome é "cabeça-grande", o que aparece nas fontes; "cabeçuda" ficou só como apelido nos arquivos.
- **Cuidado (vai na descrição e no 1º comentário)**: carpa é peixe de fora do Brasil, nunca soltar em rio ou açude aberto; água verde demais tira o ar dos
  peixes de madrugada; a conta de quantos peixes por tanque é com técnico.

## Quem faz o quê (contrato: `src/videos/carpas/contrato.ts`)
| Arquivo | Dono |
|---|---|
| `contrato.ts`, `trajetos.ts`, `planos.ts`, `Carpas.tsx`, som | direção |
| `tanque.ts`, `gota.ts`, `china.ts` e `cen_*.ts` | agente do cenário; depois, agente do acabamento |
| `elenco.ts` e `elenco_*.ts` | agente dos personagens |

**Do elenco** (cartões 2D): toda gente, a vaca, as quatro carpas, as pulgas-d'água, o feixe na mão, no ombro e no ar (s03, s27), a folha presa na boca da
carpa, o copo. **Do cenário** (3D): terra, água, plantas, cerca, trapiche, céu, o feixe boiando (`feixe(t)`), respingos, bolhas, bolinhas de alga
(verde), as bolinhas de cocô e a nuvem (s11–s12), sobras descendo (s21), nuvem de lama (s22–s23), tudo da `gota` e da `china` menos gente e peixe.

## Planta (metros; câmera olha para -z; x para a direita)
**tanque**: um tanque de peixe da fazenda **cortado de frente, feito aquário**. A frente da água é um vidro invisível em z = 0: de fora (z > 0) vê-se
  a superfície em y 0, a água até o fundo de lama em y -2,5 e, acima, a beira com grama, cerca, gente e céu. Água de x -7 a 7, z 0 a -2,2. Abaixo do fundo e
  nos lados, terra cortada em camadas (raiz, pedra, minhoca, uma latinha velha). Beira de trás: barranco que sobe até y 0,3 em z -2,2; uma faixa de
  grama de 0,5 m; a cerca de madeira em z -2,75 (x -7..1,35; régua de cima em y 1,2, outra em 0,8), gente atrás dela em z -3,1. Trapiche em
  x 1,5..3,1, z -2,4..-0,25, tábuas em y 0,32, pés na água. Atrás: pasto, casa do Zé, celeiro, árvores, serra em camadas, céu de manhã com nuvem.
  Dentro d'água: plantas aquáticas, pedra, tronco afundado, raio de sol, rede de luz (cáustica) no fundo, bolhas, poeirinha; a superfície vista
  de baixo brilha. Cor da água = `verde(t)`: 0 azul-turquesa limpa e funda; 0,35 esverdeada bonita e clara; 1 = caldo verde vivo com milhares de bolinhas,
  mas o peixe em z ≥ -1,2 sempre se lê bem. No s12 a mancha verde cresce de `COCO` com raio `mancha(t)`.
  Livre de objeto (é lugar de peixe e câmera): x -1,8..1,8, y -2,3..-0,1, z -1,4..0. Livre acima: x -1,8..1,4 entre a cerca e a câmera.
**gota**: dentro de uma gota da água verde, no microscópio, mas bonito: bolas de alga translúcidas e brilhantes de vários tamanhos (umas com bolinhas dentro, umas
  em corrente de quatro, umas em espiral, umas em forma de barco), penduradas em luz verde-dourada, girando devagar; bolhas de ar saindo delas; umas perto
  da câmera, desfocadas. Assunto em (0,0,0), raio 0,6 m.
**china**: manhã de névoa dourada. Tanques lado a lado até longe, separados por diques com amoreiras; casas brancas de telhado preto (estilo de Huzhou), ponte de
  pedra, serras de névoa ao fundo. Perto: dique de terra com grama em y 0,2 na metade esquerda (x -3..0,1), água em y 0 à direita (x 0,1..4, z -6..2), balde de
  bambu com capim em (-1,0, 0,2, -0,3). Sem letra na paisagem.

## Planos e ações (câmeras em `planos.ts`)
| id | s | Cenário | Elenco |
|---|---|---|---|
| s01 | 0,0 | corte do tanque, água levemente verde, feixe boiando com folhas penduradas | **carpa-capim** (boca em (0,1, -0,3, -0,85), corpo para a esquerda e para baixo) abocanha uma folha e puxa (0,35 e 0,95) já no 1º quadro; na beira, **Tonho** (1,05, 0,3, -2,5) aponta para o peixe com orgulho; **Zé**, uma mulher, um menino e um velho atrás da cerca (x -1,6..0,6, z -3,1), queixo caído |
| s02 | 1,5 | folhas penduradas em volta | cara enorme da carpa-capim (boca em (0,15, -0,36, -0,8)): suga a folha comprida feito macarrão, a ponta some em 2,2; em 2,44 olha para a câmera, bochecha cheia, mastiga |
| s03 | 3,1 | trapiche, manhã, água azul | **Zé** (2,0, 0,32, -0,8) com um feixe maior que ele: recua (3,2), gira e joga para a esquerda; solta em 3,8; o feixe voa até sair pela esquerda (some em 4,45) |
| s04 | 4,45 | o feixe bate em 4,62, respingo alto | (sem elenco, ou um sapinho que pula fora) |
| s05 | 5,05 | cerca | **Tonho** (-0,55, 0,3, -3,1) debruçado na régua, gargalha, bate a mão na madeira |
| s06 | 5,95 | cerca | Tonho (-0,55…) fala com a boca do `mouth.json` (fala 02, 6,01–7,45), faz chifre com os dedos em "vaca"; em 6,95 uma **vaca** (0,35, 0,3, -3,15) brota de baixo da cerca, mastigando, olha para ele |
| s07 | 7,65 | corte do tanque, feixe boiando, água azul | a carpa-capim inteira (1,3 m, boca em (0,2, -0,35, -0,85), corpo à esquerda) nada para dentro do quadro, abocanha em 8,8 e puxa em 8,87; na cerca, Tonho ainda ri, Zé calmo no trapiche |
| s08 | 9,5 | a folha some a cada `PUXOES` (9,61, 10,03, 10,32) | meia carpa de baixo para cima, boca no feixe; tranco de cabeça a cada puxão, uma folha por vez |
| s09 | 10,5 | só o barbante boiando, roda na água | o rabo da carpa some à direita (10,6); Tonho (-0,2, 0,3, -3,1) no fundo: o riso murcha, olho arregala em 11,25 |
| s10 | 11,8 | — | carpa-capim de lado (centro (0, -0,9, -0,85), virada para a direita), barriga estufada e transparente: o capim roda inteiro lá dentro; cara de quem comeu demais, soluço em 12,55 |
| s11 | 13,05 | de `COCO` saem bolinhas verde-pardas (`coco(t)`), nuvem verde | a mesma carpa, um pouco à direita: rabo perto de `COCO`; alívio em 13,6, olha para trás sem graça em 14,2, sai de fininho para a direita |
| s12 | 14,65 | a mancha verde toma a água toda | carpa-capim pequena no alto à direita, indo embora; Zé e Tonho na beira olhando a água mudar |
| s13 | 15,95 | água verde em primeiro plano | Tonho na beira (-0,5, 0,3, -2,5), mãos na cabeça, grita (boca do `mouth.json`, fala 05, 16,08–17,15) |
| s14 | 17,15 | trapiche | Zé (1,95, 0,32, -0,7) de cócoras, tranquilo, capim no canto da boca, enche um copo de vidro com água verde e levanta |
| s15 | 18,2 | sol atrás, raios | Zé (2,0, 0,32, -0,75) em pé ergue o copo até `COPO`; pisca um olho em 18,9; a câmera mergulha no copo a partir de 19,42 (desenhe o copo grande, água verde brilhando com bolinhas) |
| s16 | 19,7 | gota | — |
| s17 | 20,95 | bolinhas correm para a boca | **carpa-prateada** de frente, boca em `prateada(t)`, bocão aberto, vem para a câmera |
| s18 | 22,65 | rastro limpo atrás | carpa-prateada de lado (boca em `prateada(t)`, virada para a direita): a tampa da guelra abre e mostra um pente fino feito peneira, cheio de bolinhas verdes |
| s19 | 23,8 | verde fundo | **cabeçuda** surge da esquerda, cabeça gigante (boca em `cabecuda(t)`), boca fechada e cara de brava; encara |
| s20 | 24,65 | as bolinhas correm para a boca | seis **pulgas-d'água** (corpo de gota transparente, um olhão, dois bracinhos ramificados) pulam em x 0..0,6, y -0,75..-1,25; a cabeçuda abre a boca em 24,95 e engole a nuvem até 25,6; uma escapa por cima, de olho arregalado |
| s21 | 26,05 | sobras descem até a lama | a carpa-comum passa a sombra e os bigodes no canto de baixo em 26,8 |
| s22 | 27,15 | nuvem de lama atrás de `focinho(t)` | **carpa-comum** (focinho em `focinho(t)`, virada para a direita, corpo inclinado, rabo para cima) ara o fundo |
| s23 | 28,45 | lama assentando | cara da carpa-comum de lado/três quartos (0,25, -1,98, -0,75), bigodes sujos, mastiga feliz, olhinho fechado; uma minhoquinha some na boca feito macarrão |
| s24 | 29,55 | china, longe | o **criador** chinês pequeno no dique (-1,2, 0,2, 1,0) joga um punhado de capim na água |
| s25 | 31,3 | china, perto | o criador (-0,55, 0,2, -0,1) agachado, sorriso calmo, estende o maço de capim; uma carpa-capim põe a cabeça para fora em (0,55, 0,0, 0,1) e pega em 32,2 |
| s26 | 32,95 | corte do tanque, feixe boiando | os quatro em andares, de lado: carpa-capim comendo em cima (y -0,32), **prateada** (y -0,75) entra em 33,68, **cabeçuda** (y -1,12) em 33,86, **comum** (y -2,15) em 34,03; cada uma entra num pulinho e pisca |
| s27 | 34,8 | trapiche | Tonho (1,95, 0,32, -0,8), peito estufado, feixe no ombro; joga em 35,6 (solta em 35,7, voa para a esquerda) |
| s28 | 35,95 | corte do tanque igual ao s01 | Tonho (1,05, 0,3, -2,5) chama com o braço grande; Zé, mulher, menino e velho chegam correndo à cerca e param **exatamente** nas poses do s01; a carpa-capim sobe até a boca ficar no lugar do 1º quadro do s01 |

O último quadro do s28 tem de casar com o 1º do s01: mesmas pessoas, mesmos lugares, mesma pose, mesma carpa.
**Legenda**: faixa entre 66% e 74% da altura da tela. Boca, olho e o assunto do plano ficam fora dela.

## Os peixes (bem diferentes um do outro, reconhecíveis pequenos)
- **carpa-capim**: torpedo comprido, dourado-oliva, barriga creme, escama grande com borda escura em losango, boca na ponta, **sem bigode**, nadadeira das
  costas curta; olho grande e simpático. É a estrela: gulosa, simpática, sem vergonha.
- **carpa-prateada**: alta e prata-azulada, escama miúda, **olho baixo** (abaixo do meio da cabeça), boca virada para cima; ar elegante e avoado.
- **cabeçuda**: cabeça enorme, um terço do corpo, sem escama na cabeça, cinza-escura com manchas, olho baixo e pequeno, bocão; brava por fora.
- **carpa-comum**: bronze, costas altas, nadadeira comprida nas costas, **quatro bigodinhos**, boca que estica para baixo; come tudo, feliz da vida.
- **criador chinês**: uns 50 anos, chapéu de palha cônico de trabalho, blusa azul-escura de manga arregaçada; mesmos olhos e proporções dos nossos bonecos, digno e
  simpático. Nada de caricatura.

## Texto do post (27/12/2026, 12h10, TikTok + YouTube, público)
- **Título**: `PEIXE COME CAPIM?! #carpa #roça #curiosidades #animação #shorts` (no TikTok, `#vocesabia` no lugar de `#shorts`)
- **Descrição**: O Zé jogou um feixe de capim no tanque e o Tonho caiu na risada… até ver quem estava comendo. A carpa-capim come a folha, o que
  sai dela aduba a água, a água cria alga, e isso alimenta mais três peixes.
  Na criação de verdade o tanque também precisa de outras comidas e de conta certa de peixe, e água verde demais tira o ar dos peixes de madrugada:
  procure um técnico. Carpa é peixe de fora do Brasil: nunca solte em rio, represa ou açude aberto.
  Palavras-chave: carpa-capim, peixe que come capim, criação de peixe, tanque de peixe, policultivo de carpas, vida na roça.
  Seu Zé e Tonho são personagens; a ciência é de verdade. Fontes: FAO (policultivo de carpas na China) e Epagri, Boletim Técnico 146.
- **Tags**: carpa capim, peixe que come capim, carpa, criação de peixe, tanque de peixe, piscicultura, policultivo, carpa cabeça-grande, carpa prateada, roça,
  fazenda, curiosidades, você sabia, desenho animado
- **Primeiro comentário**: Você já viu peixe comendo capim? Conta aqui o que o povo cria no tanque da sua região! E atenção: carpa é peixe de fora do Brasil, nunca solte em rio. Siga o Roça Clips para mais curiosidades do campo.
- **Capa**: `automacao/capas_prontas/carpas.jpg`
