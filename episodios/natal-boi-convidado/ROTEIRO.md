# "NESSE MUNDO" de Natal — "BOI CONVIDADO?!" (NT6, 25/12/2026, 20h45, TikTok + YouTube, TESTE normal)

Começa com "Nesse mundo…", conta como mistério e só a última palavra da voz diz o que é. **Segredo:** título, capa, hashtag, descrição, tags,
primeiro comentário e objeto de cena nunca dizem presépio, São Francisco nem Greccio.

- Composição `MundoBoi` (`src/videos/mundoBoi`), áudio `audio_presepio/`, 55,17 s, 177 palavras, narrador "Voz 1".
- Tom: noite fria e luz de vela, encanto e um pouco de graça. **A graça é dos bichos e da vila; nunca da igreja, do homem ou do Menino.**
- Capa pronta: `automacao/natal_capas/nt6.jpg` (olhe antes de desenhar). O vídeo tem de cumprir a capa: boi de capa vermelha com barra
  dourada e medalhão, envelope branco com lacre vermelho na boca; burrinho cinza de capa azul; aldeão de capuz marrom e túnica verde com tocha,
  queixo caído; porta de madeira em arco com lanterna; vila de pedra na montanha.

## Falas (tempo da voz montada)
| # | s | Texto |
|---|---|---|
| 01 | 0,15–3,39 | Nesse mundo teve um homem que convidou um boi e um burro para a noite de Natal. |
| 02 | 3,69–7,12 | Contam que foi há mais de oitocentos anos, numa vila pendurada na montanha. |
| 03 | 7,37–10,78 | Ele andava de pé no chão, e diziam que conversava até com passarinho. |
| 04 | 11,13–16,17 | Quinze dias antes, chamou um amigo e pediu três coisas: feno, um boi… e um burro. |
| 05 | 16,52–19,62 | "Endoidou!", cochichou a vila. "Vai dar festa para bicho?" |
| 06 | 19,92–23,52 | O amigo não riu. Arrumou tudo… e levou para dentro de uma gruta. |
| 07 | 23,97–28,91 | Na noite de Natal, o povo subiu o morro com tocha e vela. A montanha parecia pegar fogo. |
| 08 | 29,41–33,54 | Lá dentro, só o boi, o burro… e um cocho com palha. Sem ninguém. |
| 09 | 33,99–34,95 | O povo se calou. |
| 10 | 35,70–39,66 | Aí ele falou de um menino que nasceu assim: no frio, no meio dos bichos. |
| 11 | 40,01–42,67 | E um homem jurou que viu… um menino dormindo na palha. |
| 12 | 43,07–44,33 | Foi uma alegria só. |
| 13 | 44,78–50,81 | Com o tempo, a cena virou boneco de barro, de madeira, de papel… e talvez esteja agora aí, na sua sala. |
| 14 | 51,36–54,02 | E aí? Você conhecia a história do primeiro presépio? |

Segundo de cada palavra: `captions.json`; momentos-chave: `trajetos.ts` (`T`).

## Quem faz o quê (contrato: `src/videos/mundoBoi/contrato.ts`)
| Arquivo | Dono |
|---|---|
| `contrato.ts`, `trajetos.ts`, `planos.ts`, `MundoBoi.tsx`, som | direção (quem conduz) |
| `vila.ts`, `montanha.ts`, `gruta.ts`, `sala.ts`, `miniaturas.ts`, `pedra.ts` | agente do cenário; depois, agente do acabamento |
| `elenco.ts` e arquivos `elenco_*.ts` | agente dos personagens |

São **do elenco** (cartões 2D): toda gente, o boi, o burro, o passarinho, o Menino, tochas e velas **na mão** de alguém, o envelope, a capa sendo
vestida, a mão do Zé com o boizinho de barro (s37). São **do cenário** (3D): casas, porta, janelas (folhas de madeira abrindo), riscos de
giz, fardo de feno caindo, o cocho com palha, tochas e velas presas em parede ou chão, o rio de fogo do morro, as figurinhas de barro, madeira e
papel, o bafo frio e a luz dourada do cocho. As três luzes que acompanham quem segura tocha: o cenário põe em `luzes()` um ponto quente onde
o elenco leva a tocha (posições na tabela).

## Planta (metros; câmera olha para -z; x para a direita)
**vila** (rua de pedra medieval). Look por plano: s01–s03 e s20 = noite azul fria com luz de tocha e janela; s09–s18 = dia frio e claro, sol baixo
  dourado. Chão de pedra y 0. Fachada de pedra no fundo em z = -1,6, larga (x -8..7) e alta, com telhado, ladeira e montanha atrás. Porta de
  madeira em arco em x 1,4 (vão 1,1 x 2,1 m, em z -1,6, abre para dentro com `porta(t)`), lanterna ao lado em (2,2, 1,9, -1,5), luz quente lá
  dentro. Trecho de parede lisa em (-1, 1,4, -1,6): os 15 riscos de giz (`riscos(t)`), grandes (0,28 m), em três grupos de cinco.
  Janela A térrea em (-3,15, 1,45, -1,6), 1,3 m de largura por 1,1; janelas de cima B (-4,0, 3,0), C (-3,0, 3,2), D (-2,0, 3,0): folhas de
  madeira conforme `janela(t, q)`. Dentro da janela, escuro quente. Livre de objeto: x -2,2..3, z -1,2..7. Atrás da câmera (z > 7) ninguém vê.
  `fardo(t)`: fardo de feno amarrado, 0,9 x 0,5 x 0,5, com palha voando.
**montanha** com duas partes. PERTO: trilha de terra e pedra em y 0 ao longo de x (-9..11), z -1,2..1,4, mureta baixa e capim; atrás dela o
  terreno cai num vale (nada mais alto que y 0,6 entre z -2 e -30 no meio, para as câmeras s04, s05 e s22 verem longe). Paredão com a **boca
  da gruta** em x = 10,9 (`BOCA`), vão 2,4 x 2,8 m virado para -x/+z, tocha presa ao lado, escuro lá dentro. LONGE: montanha enorme em z ≈ -60
  (x -35..35, y 0..34) com a **vila pendurada** entre y 12 e 26: casas de pedra coladas no paredão, torre de sino, janelas; caminho em
  zigue-zague de y 2 até a gruta em y ≈ 17; mais montanhas azuis e nuvem atrás. Look: s04–s05 fim de tarde dourado com neblina no vale; s06–s08
  manhã clara; s19 anoitecer; s21–s22 noite estrelada, e no s22 centenas de foguinhos sobem o zigue-zague (`rioDeFogo(t)`) e clareiam a pedra.
**gruta** (noite, pedra, luz de vela). Chão de terra e palha y 0, abóbada de pedra irregular até y 3,4, paredes em x ±2,8, fundo em z -2,2, boca
  em arco (4,4 x 3,2 m) em z = 5,2 com noite estrelada e neve/geada leve lá fora. **Cocho** de madeira rústica em (0,0,0): 1,1 x 0,55 m, borda
  em y 0,55, palha até y 0,64 (`PALHA_Y`) caindo pelas bordas. Velas no chão e em nichos, duas tochas presas nas paredes (x ±2,3, y 1,9, z 0,6),
  chamas deitam com `rajada(t)`. `brilho(t)`: luz dourada que nasce **de dentro da palha** e ilumina a pedra. Bafo quente dos bichos (fumacinha)
  sobre o cocho no s29–s30. Livre: x -2..2, z 0,5..5 (lugar do povo e da câmera).
**sala** da casa do Zé hoje, noite de Natal na roça (calor, janela aberta, vaga-lume). Parede do fundo em z -2,1, azul-clara, com quadro e santinho,
  pisca-pisca; sofá, cristaleira, rádio. Mesa com toalha de renda, tampo em y 0,8, centro (0, 0,8, -1,3), 1,5 x 0,7 m. Em cima, o **presépio de
  barro**: gruta de papel pedra, cocho com menino, Maria, José, boi, burro, pastor, estrela, musgo; figuras de 0,14–0,2 m; o boi só aparece em
  `BOIZINHO` depois de `POUSA`. Janela aberta no fundo em (1,6, 1,45), 1,1 x 1,0 m, folhas para fora, noite com vaga-lumes. Três
  **vitrines** no mesmo grupo, cada uma com seu fundo e sua luz: (20,0,0) as figuras de **barro** pintado, (24,0,0) **madeira** entalhada, (28,0,0)
  **papel** recortado em camadas: a mesma composição da gruta (cocho no centro, boi à esquerda, burro à direita, homem atrás, povo em volta), 0,6 m
  de altura, para o corte emendar com o s33.

## Planos e ações (câmeras em `planos.ts`)
| id | s | Cenário | Elenco |
|---|---|---|---|
| s01 | 0,0 | rua à noite, tocha na parede | **homem** (-0,6, 0, 0,35) estende o envelope; **boi** de capa vermelha (0,55, 0, 0,5), virado para a esquerda, pega com a boca em 0,97 e levanta a cabeça, orgulhoso |
| s02 | 1,3 | a rua, janelas acesas | boi (-1,3, 0, 0,6) e **burro** de capa azul (0,1, 0, 0,9) lado a lado, em pose de festa; o burro ergue a cabeça em 2,14; andam um passo |
| s03 | 2,45 | a porta abre em 2,55 com luz quente | boi (0,15, 0, -0,1) de envelope na boca e burro atrás, de lado, virados para a porta; **aldeão** (1,4, 0, -1,1) com tocha, queixo cai em 2,8 |
| s04 | 3,55 | montanha e vila ao longe | — |
| s05 | 5,6 | casas penduradas, sino balança, pássaros | — |
| s06 | 7,25 | trilha de perto | pés descalços do homem andando no lugar para a direita (cartão das canelas para baixo, barra da túnica marrom, pó) |
| s07 | 8,7 | vale atrás | homem (0, 0, 0) estende a mão; o **passarinho** chega voando e pousa no dedo em 9,3 |
| s08 | 9,9 | — | rosto do homem e passarinho olho no olho; o passarinho canta em 10,2, ele sorri e concorda |
| s09 | 11,0 | riscos de giz de um em um | mão e braço do homem riscando (cartão em (-0,6, 0, -1,45), de costas/perfil, sem tapar os riscos) |
| s10 | 12,15 | dia, rua | homem (-0,35, 0, 0,2) com a mão no ombro do **amigo** (0,5, 0, 0,25); em 13,43 mostra três dedos; o amigo escuta |
| s11 | 13,75 | o fardo cai em 14,2, palha voa | homem (-1,0, 0, 0,2) e amigo (1,1, 0, 0,2) pulam de susto |
| s12 | 14,8 | — | o boi (sem capa) mete a cara no quadro pela esquerda em 15,0 e lambe o focinho; o amigo atrás arregala o olho |
| s13 | 15,5 | — | o burro (sem capa) brota de baixo em 15,8, orelhas em pé, mastigando feno |
| s14 | 16,4 | janela A aberta | dois **fofoqueiros** (mulher de touca, homem de gorro) na janela A, cotovelo no peitoril; "Endoidou!" na boca dela, mão em concha |
| s15 | 17,4 | janelas B, C, D abrem uma a uma | em cada janela brota uma cabeça que olha para a do lado e cochicha |
| s16 | 18,35 | — | os dois da janela A: ele faz orelha de burro com as mãos, ela ri (boca pelo `mouth.json`, fala 05) |
| s17 | 19,75 | — | o amigo (0,5, 0, 0,25), sério, olha para a janela (lado), depois para a frente, e faz que sim com a cabeça |
| s18 | 20,95 | brilho do broche em 21,5 | o amigo (0,95, 0, 0,2) joga a capa vermelha no boi (-0,2, 0, 0,4) e prende o broche; o burro ao fundo já de capa azul |
| s19 | 22,1 | anoitecer, boca da gruta | amigo de lanterna em x = `subida(t)`, z 0, puxando o boi (x-1,9) e o burro (x-3,6), todos virados para a direita; somem no escuro |
| s20 | 23,75 | noite, porta aberta | três do **povo** saem com tocha e vela acesas: aldeão (0,2, 0, 0,3), mulher (1,0, 0, 0), menina (-0,5, 0, 0,5) |
| s21 | 25,05 | trilha à noite | sete do povo andando para a direita, posição = base + `procissao(t)`, bases x -3,4..2,2, z -0,5..0,5, tochas e velas altas |
| s22 | 27,2 | o rio de fogo sobe o morro | — |
| s23 | 29,15 | olhando de dentro para a boca da gruta | cinco do povo chegam espiando, z 4,2–4,7, cabeças em alturas diferentes |
| s24 | 30,25 | velas | boi de capa em (-0,9, 0, -0,35) virado para a direita, pisca devagar e olha para a câmera |
| s25 | 31,05 | velas | burro de capa em (0,9, 0, -0,35) virado para a esquerda, mexe uma orelha |
| s26 | 31,75 | o cocho só com palha; crash em 32,9 | boi e burro dos lados, olhando para a palha |
| s27 | 33,8 | — | cinco do povo em z 2,5–3,1; param de cochichar em 34,4, tiram o gorro, boca fecha |
| s28 | 35,35 | — | homem (0, 0, -0,9) atrás do cocho abre os braços e conta; bichos dos lados; duas cabeças do povo de costas nos cantos |
| s29 | 37,3 | rajada fria 37,9, chamas deitam | rosto do homem, mãos se esfregando do frio, bafo, olhar doce |
| s30 | 38,55 | bafo quente sobre a palha | boi e burro abaixam a cabeça e sopram a palha; homem atrás |
| s31 | 39,85 | luz dourada nasce (reflexo) | aldeão (0,55, 0, 2,5), virado para a câmera: esfrega os olhos em 40,5, olha de novo, luz no rosto |
| s32 | 41,25 | a palha brilha | o **Menino** dormindo na palha, em (0, 0,62, 0,05), 0,5 m, enrolado em pano claro, aparece com `menino(t)`; boi e burro olham com carinho |
| s33 | 42,9 | velas, luz dourada baixa | **alegria**: povo ajoelhado e sentado dos dois lados (x ±0,7..±2, z 1,4–2,8), gente se abraçando, rindo com lágrima no olho, uma criança encostada no boi, homem atrás do cocho sorrindo |
| s34 | 45,55 | vitrine de barro | — |
| s35 | 46,98 | vitrine de madeira | — |
| s36 | 47,78 | vitrine de papel | — |
| s37 | 48,65 | o presépio na mesa | mão e manga laranja do Zé trazem o boizinho de barro e pousam em `BOIZINHO` em 49,75 |
| s38 | 50,1 | a sala inteira | **Seu Zé** (-0,75, 0, -0,6), **Tonho** (0,85, 0, -0,5) e uma menina (0,1, 0, -0,45, de costas) olhando o presépio, sem tapá-lo |
| s39 | 51,3 | — | Seu Zé (-0,5, 0, -0,6) vira para a câmera em 51,5, sobrancelha sobe, sorriso de quem pergunta |
| s40 | 52,65 | o presépio; crash em 53,55; luzinha da estrela brilha | — |
| s41 | 54,12 | janela da sala, vaga-lumes | o boi de capa e envelope na boca surge na janela (1,6, y do peitoril, -2,45) com `surge(t)`, pisca para a câmera; o burro de capa azul aparece do lado em 54,7 |

## Desenho das pessoas
- **homem** (nunca dito quem é; sem auréola, sem nada que entregue): 40 anos, magro, barba curta castanha, cabelo curto, túnica marrom remendada com
  corda na cintura, **descalço**, olhar bondoso. Respeito total.
- **amigo**: 45 anos, forte, barba cheia ruiva, túnica azul-escura com cinto de couro, manto, botas; cara séria e leal.
- **aldeão** (o da capa): capuz marrom, túnica verde, barba castanha, nariz grande, tocha.
- **povo medieval**: mulher de touca branca e xale, menina de trança, velho de cajado, moço de gorro vermelho, mulher de lenço; roupas de lã.
- **boi**: marrom-avermelhado, chifre claro, focinho rosado, olho grande e expressivo; capa vermelha com barra dourada e medalhão.
- **burro**: pequeno, cinza, focinho claro, orelhas compridas; capa azul.
- **Menino**: bebê dormindo de lado, rosto sereno, pano claro, sem coroa nem raios desenhados; só o brilho em volta.
- **Seu Zé e Tonho**: os de sempre (`elenco_corpo.ts`/`elenco_roca.ts` do `mundoSaci`).

## Regras de quadro
Rosto e ação entre 12% e 62% da altura (a legenda fica a 68%). Pé no chão. Nada tapando rosto. Criança não segura tocha, só vela ou lanterna.

## Fatos conferidos em 25/12/2026 (lidos nos trechos da pesquisa; os sites do Vaticano e do IHU não abrem nesta máquina)
- Natal de 1223, o pedido "cerca de quinze dias antes" a um homem chamado João, feno, boi e burro: Tomás de Celano, *Vita prima* 84–86
  (trechos em inglês: franciscantradition.org, secularfranciscansusa.org) e carta *Admirabile signum* (vatican.va).
- Povo e frades chegando com tochas e flores: *Admirabile signum* (versão francesa, vatican.va).
- Sem figuras: "não havia figuras" naquela noite: *Admirabile signum* (opusdei.org). Por isso a fala 08 diz "Sem ninguém" e a 13 diz "Com o tempo".
- Um homem viu um menino deitado na manjedoura, como num sono profundo: Celano. A fala 11 diz "jurou que viu" (é relato, não fato).
- Todos voltaram para casa com alegria: *Admirabile signum* e Celano. **A fala 12 do rascunho ("Ninguém queria ir embora") saiu porque nenhuma
  fonte diz isso**; ficou "Foi uma alegria só."
- Gruta: a do lugar virou depois a Capela do Presépio (Vatican News, Estado de Minas).
- "Primeiro presépio" é a tradição; historiadores discutem (IHU Unisinos). Por isso a voz diz "Contam que".
- Invenção nossa: a vila cochichando ("Endoidou!", fala 05), o amigo que não riu (06), o povo que se calou (09) e, só na imagem, o envelope, as capas,
  os riscos de giz, a sala do Zé e o boi na janela. A descrição do post avisa que é enfeite.

## Texto do post (sem entregar o segredo)
- **Título YouTube**: BOI CONVIDADO?! #natal #roça #historias #animação #shorts
- **Título TikTok** (`tiktokTitle`): BOI CONVIDADO?! #natal #roça #historias #animação #aprendanotiktok + a descrição abaixo
- **Descrição**: Nesse mundo teve um homem que convidou um boi e um burro para a noite de Natal… e a vila inteira achou que ele tinha endoidado.
  Descubra no fim que história é essa. / Palavras-chave: história de Natal, noite de Natal, boi, burro, Idade Média, conto de Natal. /
  A tradição conta que aconteceu há mais de oitocentos anos, e os historiadores ainda discutem os detalhes. Os cochichos da vila, o envelope, as capas dos
  bichos, o Seu Zé e o Tonho são enfeite nosso. / Fonte: Vatican News, Instituto Humanitas Unisinos, Opus Dei.
- **Tags** (YouTube): história de natal, noite de natal, natal, conto de natal, boi, burro, idade média, história antiga, nesse mundo, mistério, roça,
  fazenda, curiosidades, desenho animado
- **Primeiro comentário**: E aí? Você já conhecia essa história? Conta sem estragar a surpresa de quem ainda não viu! Feliz Natal do Roça Clips! Siga
  o Roça Clips para mais histórias de "Nesse mundo".
