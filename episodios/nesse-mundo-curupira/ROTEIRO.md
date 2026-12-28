# "NESSE MUNDO" N02 — o rastro que fica mais longe (28/12/2026, 20h45, TikTok + YouTube)

Lenda: **Curupira**. O nome só aparece na última palavra da última fala: nada de nome, cabelo vermelho ou pé virado em título, capa, hashtag,
descrição, tag, primeiro comentário ou placa. Feito como "TESTE normal" (40–62 s) para 27/12; saiu em 28/12, dia par, e conta como "TESTE 60–75 s" (60,07 s).

- Composição `MundoCurupira` (`src/videos/mundoCurupira`), áudio `audio_curupira/`, 60,04 s (1802 quadros), 178 palavras, narrador "Voz 1".
- **A graça**: a pegada tem os dedos para um lado, então o Tonho segue para esse lado; só que o dono dela tem o pé virado para trás e foi para o
  outro. Quanto mais ele segue, mais longe fica. A 1ª frase só se explica no fim (54–56 s).
- **Segredo**: até 50,3 s ele é só par de olhos, vulto, tremor de moita e duas mãozinhas. **Cabelo vermelho só a partir de 50,15 (s43); pé só
  a partir de 52,3 (s44).** Mãozinhas dos s34–s38: sem mostrar cabelo, pé nem rosto (só os dois olhos).
- Diferente do Saci: mata grande de dia, entardecer e noite, no lugar do terreiro; quem resolve é um novelo de cipó.

## Falas (tempo da voz montada)
| # | s | Texto |
|---|---|---|
| 01 | 0,15–3,73 | Nesse mundo tem um rastro que, quanto mais você segue, mais longe fica. |
| 02 | 4,01–7,42 | Contam que ele aparece na mata, quando alguém vai lá tirar mais do que precisa. |
| 03 | 7,64–10,64 | O Tonho foi. De machado, atrás da árvore mais velha. |
| 04 | 10,99–15,52 | Na primeira machadada, veio um assobio. Da esquerda… da direita… de cima! |
| 05 | 15,87–17,43 | Na segunda, a trilha sumiu. |
| 06 | 17,73–21,27 | Na terceira, ele viu uma pegada de criança no barro. E foi atrás. |
| 07 | 21,67–24,68 | Andou, andou, andou… e saiu na mesma árvore. |
| 08 | 25,13–29,67 | Escureceu. O Zé achou o Tonho tonto: "Compadre, essa mata está rodando!" |
| 09 | 30,07–31,51 | "Quem está rodando é você, Tonho." |
| 10 | 32,11–36,81 | Aí o assobio chegou perto. O Zé pegou um cipó, fez um novelo… e escondeu a ponta. |
| 11 | 37,16–39,18 | Deixou no chão. E apagou a luz. |
| 12 | 40,23–45,68 | Duas mãozinhas puxaram o novelo para o escuro. Vira daqui, vira dali… e nada de achar a ponta. |
| 13 | 46,18–49,83 | E a trilha voltou. Os dois saíram de fininho… e só então o Zé viu. |
| 14 | 50,28–56,08 | Um cabelo vermelho feito brasa. E os pés… virados para trás. O Tonho tinha seguido o rastro ao contrário! |
| 15 | 56,50–58,89 | E aí? Você conhecia a história do Curupira? |

Segundo de cada palavra: `captions.json`; momentos-chave: `trajetos.ts` (`T`).

## Fatos da lenda e fontes (conferidos por busca em 27/12; as páginas não abrem direto desta máquina, a busca trouxe o trecho)
- **Pé virado para trás e pegada que engana**: "as pegadas ao contrário são o truque mais famoso do Curupira. Quem tenta segui-lo anda na direção
  errada e acaba perdido no mato" — todamateria.com.br/curupira; nationalgeographicbrasil.com (22/08/2025, origem do Curupira); significados.com.br/curupira.
- **Assobio e sumiço da trilha**: "emite sons e assovios agudos"; "faz com que as trilhas desapareçam" — todamateria.com.br/curupira; querobolsa.com.br.
- **Anda em círculos**: "percebe que está na verdade andando em círculos", passando "sempre pelos mesmos locais" — recantodasletras.com.br/artigos/1439068; "dando voltas no mato, retornando sempre ao mesmo lugar" — portalamazonia.com (lenda do Curupira).
- **Novelo de cipó com a ponta escondida**: "para escapar de suas armadilhas, a pessoa deve fazer um novelo com cipó e esconder bem a ponta"; curioso,
  ele "fica entretido tentando desenrolar a bola" e esquece a pessoa — recantodasletras.com.br/artigos/1439068, educamaisbrasil.com.br e todamateria.com.br; o nó no cipó também em preparaenem.com/folclore/curupira.htm.
- **Só pune quem abusa**: não castiga quem derruba árvore ou caça para sobreviver — querobolsa.com.br; "castiga quem derruba a mata além da conta" (Couto de Magalhães, *O Selvagem*, 1876) — ebiografia.com/curupira.
- **Cabelo vermelho**: Toda Matéria e National Geographic Brasil (em alguns lugares o povo conta que ele é careca — Prepara Enem). Registro mais antigo: carta de Anchieta, São Vicente, 31/05/1560 — preparaenem.com.
- **Nosso**: a fazenda, o Zé, o Tonho, as três machadadas em ordem, a árvore, "a mata está rodando", a trilha que volta enquanto ele se distrai.

## Quem faz o quê (contrato: `src/videos/mundoCurupira/contrato.ts`)
| Arquivo | Dono |
|---|---|
| `contrato.ts`, `trajetos.ts`, `planos.ts`, `MundoCurupira.tsx`, som | direção |
| `trilha.ts`, `clareira.ts`, `beira.ts` e `cen_*.ts` | agente do cenário; depois, agente do acabamento (`aca_*.ts`) |
| `elenco.ts` e `elenco_*.ts` | agente dos personagens |

**Do elenco** (cartões 2D): toda gente, o menino, as mãozinhas, os olhos no escuro, o vulto, o machado (na mão e preso no tronco no s15), a carroça, o feixinho,
o lampião na mão, o cipó depois de arrancado e **o novelo sempre** (na mão, no chão e arrastado, em `novelo(t)`), as folhas grudadas no Tonho.
**Do cenário** (3D): chão, plantas, árvores, cortes no tronco (`cortes(t)`), lascas voando, `PEGADAS`, o anel de botina, a trilha que fecha e abre (`fecha(t)`), as moitas que
tremem (`treme(t)`), o cipó pendurado (até `T.puxao`), folhas caindo, vaga-lumes, a luz do lampião (`lampiao(plano,t)`) e da brasa (`brasa(plano,t)`), lua, neblina.

## Planta (metros; câmera olha para -z; x para a direita). Hora de cada plano: `hora(plano)`
**beira** (tarde dourada; s46 é noite): a borda da mata. À direita (x > 0,8) um paredão de árvores enormes (12–18 m) com a boca escura da trilha em (1,5, 0, -0,8),
  larga de 1,4 m; à esquerda, pasto, cerca, casa do Zé com fumaça na chaminé, celeiro e serra ao longe. O chão da frente é estrada de terra com marca de roda.
  Livre: x -2,2..2,2, z -0,5..4,9. No s46 (noite): janela da casa acesa ao fundo, lua, mata preta à direita.
**trilha**: corredor comprido no eixo x (x de -13 a 21), chão de barro úmido e folha seca de z -1,2 a 1,3, com as pegadinhas de `PEGADAS` afundadas no barro, fundas e nítidas,
  com brilho molhado (5 dedos e calcanhar, dedos para +x): é a coisa mais importante do lugar, tem de se ler de longe. Atrás (z < -1,3): três camadas de mata até a neblina.
  Na frente (z > 1,5) só folhagem baixa (até y 0,35) e, de vez em quando, uma folha perto da câmera fora do centro. Lugares diferentes: x -13..-6 troncos finos e
  samambaia, com um tronco de raio 0,28 em (-9,05, 0, -0,7) (os olhos do s03 espiam do lado direito dele, em (-8,68, 0,85, -0,72)); x -3..4 poça e barro, mata aberta; x 4..8
  raízes atravessando; x 7..12 tronco caído de raio 0,24 deitado em `TRONCO_CAIDO` ao longo de z; x 14..19 árvores de raiz enorme, a parte mais escura.
**clareira**: chão de folha e terra; a **árvore velha** em `ARVORE`: tronco de raio 1,25 na altura do peito, sapopemas (raízes em tábua) altas, casca com musgo e
  cipó, copa a 9–14 m que cobre o céu (com buraco por onde se vê a lua no s22 e a copa redonda no s25). Nada de sapopema entre -80° e -10° (frente-esquerda): ali fica `MARCA`, onde os cortes
  aparecem um a um (cunha clara de madeira nova, 0,34 m de largura, bem visível). Uma raiz alta e larga à direita forma o assento `TRONO` (topo em y 0,85, x 1,1..1,65); embaixo dela, vão escuro.
  `MOITA_D`: moita alta e fechada com um buraco preto virado para a esquerda; `MOITA_E`: igual, menor. Boca da trilha em (-4,2, 0, 0,3), saindo para a esquerda, com
  claridade no fundo. `fecha(t)`: samambaia, galho e raiz crescem e tapam a boca. A volta toda da clareira é mata em camadas. Pinta de lua no chão em `NOVELO` do s32 ao s35 e
  no `TRONO` do s36 em diante (nos s36–s38 só um risco de lua nas mãos e no novelo; do s43 em diante, lua cheia nele). Anel de pegadas de botina em volta da árvore (raio 2,3 a 2,8, só do s21 em diante).
  Livre: x -3,4..2,0, z -0,9..5 (fora o que está dito aqui).

## Planos e ações (câmeras em `planos.ts`)
| id | s | Cenário | Elenco |
|---|---|---|---|
| s01 | 0,0 | trilha, noite, neblina baixa, pegadinhas com brilho molhado | **Tonho** de lado (x = `tonhoX`, z 0), agachado e curioso, lampião esticado na mão direita, segue as pegadas para a direita; já em movimento no 1º quadro |
| s02 | 1,62 | a câmera corre baixinho por cima das pegadas: poça, raiz, curva… não acaba | — |
| s03 | 2,78 | trilha, noite | Tonho de lado indo embora para a direita, ombro caído; em 3,1 dois olhos âmbar abrem no escuro do lado do tronco (-8,68, 0,85, -0,72), acompanham ele e apertam de riso em 3,6 |
| s04 | 3,95 | beira, tarde: a mata enorme, passarinhos saem voando em 4,3 | o Zé pequenininho sai da boca da trilha andando para a esquerda |
| s05 | 5,5 | beira | **Zé** de frente (-0,95, 0, -0,2) com um feixinho de graveto debaixo do braço; o **Tonho** passa na frente (z 0,5) da esquerda para a direita (x -2,2 → 1,2) puxando uma carroça de mão enorme e vazia, com serra, corda e machado; o Zé acompanha com a cabeça e ergue a sobrancelha |
| s06 | 7,5 | boca da trilha atrás | Tonho (1,35, 0, 0,1) de frente, peito estufado; em 8,5 joga o machado no ombro; em 8,85 a lâmina brilha; sorriso de esperto |
| s07 | 9,36 | clareira, tarde: a câmera sobe do pé à copa | Tonho (-1,2, 0, -0,2) pequeno, de lado, olhando para cima, segura o boné para não cair |
| s08 | 10,8 | 1º corte em 11,85, lasca voa | Tonho de lado (-2,0, 0, -1,15) virado para a direita: ergue o machado (11,2), desce e bate em `MARCA` em 11,85, o corpo treme |
| s09 | 12,2 | as folhas param | close do Tonho (-1,95, 0, -1,15): congela com o machado, a orelha mexe (12,6), o olho vai para um lado e para o outro |
| s10 | 13,4 | `MOITA_E` treme em 13,5 | Tonho (-2,5, 0, -0,7) vira de um tranco para a esquerda |
| s11 | 14,2 | `MOITA_D` treme em 14,3, ao fundo | Tonho em primeiro plano à esquerda (-1,9, 0, 0,5), de lado, olha para a direita, machado abraçado |
| s12 | 14,95 | a copa treme, chuva de folhas | Tonho (-1,9, 0, -0,7) olha para cima, boca aberta; uma folha cai na cara dele em 15,4; um vulto rápido pula de galho em galho lá no alto (só sombra) |
| s13 | 15,65 | 2º corte em 16,2 | Tonho à esquerda do quadro, com raiva e medo, bate de novo em 16,2 |
| s14 | 16,6 | a boca da trilha fecha (`fecha`, 16,72–17,3) | Tonho (-2,0, 0, 0,4) de costas ou de lado, vira para a trilha, o machado escorrega da mão |
| s15 | 17,55 | 3º corte em 18,0 | Tonho bate em 18,0, o machado **prende** no tronco; puxa com o pé na árvore, a mão escapa e ele cai sentado em 18,45, estrelinha não: só cara de bobo |
| s16 | 18,7 | trilha, tarde: a pegadinha em (0,0, 0, 0,35), molhada | Tonho de cócoras (-0,55, 0, -0,1), botina enorme ao lado da pegadinha; 19,1 arregala o olho; 19,7 mede a pegada com o palmo; 20,2 sorriso de quem achou a saída |
| s17 | 20,45 | trilha, tarde | Tonho de lado, lampião na mão, segue para a direita, passo animado |
| s18 | 21,6 | tarde, troncos finos | mesma passada, já suando |
| s19 | 22,22 | lusco-fusco, tronco caído | pula o tronco (x 9,0), língua de fora |
| s20 | 22,72 | noite, raiz enorme | arrastando o pé, corcunda, folha no boné |
| s21 | 23,4 | clareira, noite: os três cortes no tronco acesos pelo lampião | Tonho entra da esquerda (x -3,3 → -2,45, z 0,1), ergue o lampião; vê os cortes em 24,16: queixo cai |
| s22 | 25,0 | escurece de vez: lua entre as copas, estrela, coruja, vaga-lume | Tonho sentado (-0,9, 0, 0,2) no pé da árvore, pequeno, abraçado no joelho, lampião no chão |
| s23 | 26,1 | — | **Zé** entra da direita (x 1,7 → 0,35, z 0,1) com lampião; Tonho (-1,15, 0, 0,15) em pé, cambaleando, folhas no cabelo e no bigode, olho girando |
| s24 | 27,5 | — | Tonho de frente fala (boca pelo `mouth.json`, fala 08, de 27,58 a 28,85), roda o dedo no ar, corpo balança |
| s25 | 28,85 | olhando para cima: as copas em roda e a lua, a câmera gira | — |
| s26 | 29,95 | — | Zé de frente (0,35, 0, 0,1) fala (boca, fala 09, 30,07–31,15), seco, uma sobrancelha |
| s27 | 31,15 | visto do alto: o anel de botina em volta da árvore, bem marcado | Zé (0,3, 0, 0,1) aponta para o chão; Tonho (-1,15, 0, 0,15) olha para o próprio rastro, sem graça |
| s28 | 32,0 | `MOITA_D` treme 32,45–33,65; o lampião pisca | Tonho pula para trás do Zé e se agarra nele (32,6), os dois olham para a direita; Zé (0,2) com o dedo na boca em 33,1 |
| s29 | 33,85 | cipó pendurado em `CIPO` até 34,55 | Zé (0,15, 0, -0,1) agarra o cipó em 34,3 e puxa em 34,55: o cipó cai enrolado nos braços dele |
| s30 | 34,9 | fundo escuro e desfocado | só as mãos do Zé (manga laranja) em (0,15, 1,02, 0) enrolando rápido: o novelo cresce de 0,05 a 0,17 m de raio |
| s31 | 35,85 | — | as mãos: o dedo enfia a ponta para dentro (36,35–36,6) e dá um tapinha no novelo |
| s32 | 37,0 | pinta de lua no chão | os braços do Zé entram pela esquerda e deixam o novelo em `NOVELO` em 37,7; um tapinha e saem |
| s33 | 38,15 | — | Zé (-0,75, 0, 0,1) e Tonho (-1,35, 0, -0,05), rostos juntos; o Zé enche a bochecha e sopra em 38,95: tudo fica azul-escuro; os olhos dos dois piscam no escuro (39,15) |
| s34 | 39,4 | silêncio; a moita treme em 40,1 | o novelo em `novelo(t)`; em 40,35 duas mãozinhas pequenas (mão de criança, pele marrom) saem do buraco escuro da moita, param, apalpam e agarram em 40,75 |
| s35 | 41,1 | — | as mãozinhas puxam o novelo para o escuro (`novelo(t)`, 41,3–42,2); some |
| s36 | 42,5 | um risco de lua em (1,3, 1,25, -1,3), o resto é breu | as mãozinhas viram o novelo para um lado (42,97); atrás, só dois olhos âmbar curiosos |
| s37 | 43,55 | — | viram o novelo de ponta-cabeça (43,89), um dedo cutuca; os olhos chegam perto |
| s38 | 44,45 | — | encosta o novelo no ouvido (só sombra) e sacode (44,9); os olhos se apertam, confusos |
| s39 | 45,35 | raiz na frente, noite azul | Zé e Tonho agachados atrás de uma raiz (-1,6 e -1,1, 0, 0,1), só da barriga para cima, segurando o riso; o Zé aponta com o polegar: "vamos" |
| s40 | 46,1 | a boca da trilha abre (46,35–47,15), vaga-lumes acendem o caminho, luzinha da fazenda no fundo | — |
| s41 | 47,4 | — | os dois de lado, virados para a esquerda, na ponta do pé (Zé x -1,9 → -3,0, Tonho x -1,15 → -2,25, z 0,3), joelho alto, Tonho com o dedo na boca |
| s42 | 48,8 | reflexo quente vindo da direita (`brasa`) | Zé (-3,2, 0, 0,3) para, vira a cabeça para a direita (49,3), olho arregala em 49,55 |
| s43 | 50,15 | lua cheia e brasa no `TRONO` | **o menino** sentado no `TRONO`, de lado, virado para a esquerda, com o novelo na mão; o cabelo vermelho brilha feito brasa (faisquinha); ainda procurando a ponta, concentrado. Pés fora do quadro |
| s44 | 52,05 | a câmera desce | a perna balança; em 52,87 os **pés aparecem: calcanhar para a esquerda (para onde o joelho aponta), dedos para a direita**; os dedos mexem em 53,4 |
| s45 | 54,2 | trilha, noite; as pegadas nascem atrás dele | o menino anda para a **esquerda** (x = `meninoX`, z 0,35, corpo e rosto para a esquerda, dedos do pé para a direita), assobiando feliz; ao fundo (z -0,8) o Tonho anda para a **direita** seguindo as pegadas com o lampião |
| s46 | 55,55 | beira, noite | Tonho (-0,45, 0, 0,1) olha o próprio pé e dá um tapa na testa (55,75); o Zé (-1,1, 0, 0,1) ri |
| s47 | 56,3 | clareira, lua no `TRONO`, folhas em volta | o menino em pé em cima da raiz (pés em (1,35, 0,85, -1,35)), de frente, novelo debaixo do braço, sorriso esperto; cumprimenta com a cabeça; pés vistos de trás (calcanhar na frente) |
| s48 | 58,2 | folhas explodem em 59,35 | em 58,33 acha a ponta e puxa: o novelo desenrola em espiral no ar, ele vibra; 58,95 assobia com dois dedos; 59,35 pula para trás e some nas folhas; o resto do cipó cai |

**Legenda**: faixa entre 66% e 74% da altura da tela. Rosto, mão e o assunto do plano ficam fora dela.

**Desenho do menino** (com respeito, nunca caricatura): criança de uns 10 anos, 1,15 m, pele marrom bonita e bem iluminada, traço igual ao dos nossos bonecos (cabeça grande e redonda),
olhos grandes âmbar, espertos e curiosos; **cabelo vermelho-alaranjado, cheio e para cima, feito chama, que brilha feito brasa**; bermuda de fibra e folhas, um cipó
fininho amarrado no braço; **pés de tamanho normal, inteiros, com os dedos para trás**. Nada de cocar, pintura de guerra, dente verde ou pontudo, orelha pontuda, pelo no corpo ou cara de monstro. Alegre,
dono do lugar. Não parecido com desenho de outra obra (nem com o Sítio do Picapau Amarelo).

## Som (direção)
Mata viva de dia (passarinho, cigarra), viola lenta; machadada seca com eco; o **assobio** é a marca: agudo, duas notas, vindo da esquerda, da direita e de cima (panorama); drone quando a trilha some; baião torto
nos três "andou"; noite de grilo e coruja; respiro quase mudo de 39,2 a 40,3; kalimba curiosa nas mãozinhas; respiro antes de "E aí?"; baião alegre no fim e um assobio para fechar.

## Texto do post (28/12/2026, 20h45, TikTok + YouTube) — o dono posta à mão
- **Título**: `RASTRO DE QUEM?! #misterio #roça #historia #folclore #shorts` (no TikTok, `#aprendanotiktok` no lugar de `#shorts`)
- **Descrição**: Nesse mundo tem um rastro que, quanto mais você segue, mais longe fica. O Tonho entrou na mata de machado, ouviu um assobio que vinha de todo lado, seguiu uma pegada de criança… e saiu na
  mesma árvore. Quem passou por ali? Assista até o fim.
  Palavras-chave: lenda brasileira, história de mistério, causo da roça, mistério da mata, folclore brasileiro, pegada na mata, assobio na mata, desenho animado.
  O Zé e o Tonho são personagens; a lenda é do povo brasileiro, contada de boca em boca. Fontes: Toda Matéria, National Geographic Brasil e Prepara Enem.
- **Tags**: lenda brasileira, folclore brasileiro, mistério, história de mistério, causo da roça, mistério da mata, pegada misteriosa, assobio na mata, nesse mundo, roça, desenho animado, histórias do interior
- **Primeiro comentário**: Você já se perdeu no mato ou ouviu um assobio sem ver ninguém? Conta aqui! Siga o Roça Clips para mais histórias de "Nesse mundo".
