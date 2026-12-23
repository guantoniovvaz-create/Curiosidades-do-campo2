# Piloto "NESSE MUNDO" — o menino que corda nenhuma segura (22/12/2026)

Formato novo do dono para as 20h45: começa com "Nesse mundo…", conta uma lenda de verdade como mistério e só a última fala diz
de quem é. **Piloto: vai para o dono ver antes de qualquer agendamento.** O nome da lenda só pode aparecer na última fala:
nem placa, nem capa, nem título, nem hashtag, nem descrição, nem primeiro comentário entregam antes.

- Composição `MundoSaci` (`src/videos/mundoSaci`), áudio `audio_saci/`, 52,0 s, 150 palavras, narrador "Voz 1".
- Tom: mistério de noite de roça, gostoso de medo, com humor (o Zé e o Tonho). Nada de terror.
- **Regra de ouro do segredo:** até o segundo 45 o "menino" só aparece como redemoinho, vulto, sombra, par de olhos ou riso no
  escuro. **Gorro vermelho, cachimbo e perna única não aparecem antes da hora** (brasa 43,9 s; gorro 45,9 s; perna 47,0 s).

## Falas (tempo da voz montada)
| # | s | Texto |
|---|---|---|
| 01 | 0,15–2,5 | Nesse mundo tem um menino que corda nenhuma segura. |
| 02 | 2,8–6,7 | Ele nasce dentro de um bambu… e passa sete anos lá dentro, esperando. |
| 03 | 7,0–10,6 | Quando sai, escolhe uma fazenda. Dessa vez, escolheu a do Zé. |
| 04 | 11,0–14,7 | Na primeira noite, sumiram o dedal, a tesoura e a chave do paiol. |
| 05 | 15,0–17,5 | Na segunda, o feijão queimou sozinho na panela. |
| 06 | 17,7–22,0 | Na terceira, a crina do cavalo amanheceu toda trançada. E ninguém desfazia o nó. |
| 07 | 22,3–24,5 | O Tonho riu: "Isso é rato, compadre!" |
| 08 | 24,7–26,9 | E o Zé: "Rato que faz trança, Tonho?" |
| 09 | 27,3–31,3 | Aí o vento rodou no terreiro. E de dentro do redemoinho… veio uma risada. |
| 10 | 31,6–34,3 | O boné do Tonho subiu. E o Tonho foi atrás. |
| 11 | 34,6–38,2 | O Zé não correu. Pegou a peneira, esperou… e jogou em cima. |
| 12 | 38,7–39,3 | Silêncio. |
| 13 | 40,1–42,7 | Enfiou uma garrafa por baixo e tampou com rolha. |
| 14 | 43,1–47,7 | Lá dentro, acendeu uma brasinha de cachimbo. Um gorro vermelho. Uma perna só. |
| 15 | 48,2–50,8 | E aí? Você conhecia a história do Saci-Pererê? |

O segundo de cada palavra está em `src/videos/mundoSaci/captions.json`; os momentos-chave, em `trajetos.ts` (`T`).

## Fatos da lenda e fontes (só na descrição do post, sem dizer o nome)
- Nasce em gomo de bambu (taquara) e passa sete anos lá dentro antes de sair: todamateria.com.br/saci-perere,
  infoescola.com/folclore/a-lenda-do-saci-perere.
- Travessuras: esconde objetos, queima a comida na panela, dá nó/trança na crina dos cavalos, assobia e ri; anda dentro do
  redemoinho de vento: mesmas fontes + significados.com.br/saci-perere.
- Pega-se com peneira jogada no redemoinho e prende-se em garrafa com rolha; o gorro vermelho guarda o poder: mesmas fontes.
  A rolha (com a cruz riscada) e os sumiços de tesourinha e dedal vêm da versão popularizada por Monteiro Lobato, "O Saci" (1921):
  portalsaofrancisco.com.br/folclore/saci-perere.
- "Corda nenhuma segura": ele desfaz qualquer nó de corda (portalsaofrancisco.com.br/folclore/saci-perere).
- A fazenda do Zé, o Tonho e a ordem das noites são a nossa história.

## Quem faz o quê (contrato: `src/videos/mundoSaci/contrato.ts`)
| Arquivo | Dono |
|---|---|
| `contrato.ts`, `trajetos.ts`, `planos.ts`, `MundoSaci.tsx`, som | direção (quem conduz) |
| `bambuzal.ts`, `terreiro.ts`, `cozinha.ts`, `estabulo.ts`, `garrafa.ts`, `vento.ts`, `objetos.ts` | agente do cenário; depois, agente do acabamento |
| `elenco.ts` e arquivos `elenco_*.ts` | agente dos personagens |

O vento (redemoinho), a peneira voando e a garrafa no chão são **objetos do cenário** e seguem os caminhos de `trajetos.ts`. O boné
voando, os olhos/riso no escuro, o vulto, o cavalo e o menino são **do elenco**. Objeto na mão de alguém é desenhado pelo elenco
no próprio cartão do boneco.

## Planta dos lugares (metros, câmera olha para -z)
**terreiro** (noite de lua; copie/reaproveite `viralMoringa/yard.ts` sem as hortas): chão de terra em volta de (-2,-2); casa do Zé
  com varanda e lampião em z ≤ -3,6, janelas acesas. Livre de objeto na frente da câmera: |x| ≤ 5,5 e -2,2 ≤ z ≤ 6,5, fora o mourão.
  - Mourão (poste) em (-2,05, 0, 0,95), 1,7 m, com lampião pendurado no alto (luz quente dos planos s25–s38) e a **peneira**
    pendurada num prego a y 1,2, do lado de +z; a peneira some do prego em 36,04 s (`T.peneira`).
  - Laço (s01–s02): corda grossa em volta do redemoinho em (0, 0–1, 2), com nós e a ponta indo para fora do quadro pela esquerda,
    esticada; em `T.corda` (1,25 s) os nós se soltam sozinhos, a corda afrouxa e cai vazia no chão até 1,9 s.
  - Porteira em (-2, 0, 8), larga, abrindo para dentro (bate e abre em 9,3–9,9 s), arco de madeira com a tábua **"FAZENDA DO ZÉ"** a
    y ≈ 2,3, legível para quem olha de z = 12. Estrada em x = -16 vindo de z = 15 (s08, vista do alto: fazendas com janela acesa).
**bambuzal** (noite, lua azul, névoa): o bambu do menino em (0,0,0), raio 0,11, gomos de 0,45 m (nós em y = 0,45·k), 4 m de altura; o
  gomo dele vai de y 0,90 a 1,35 e brilha em âmbar por dentro. Touceira em volta: hastes em z < -0,6 e |x| > 0,9; corredor livre para a
  câmera em |x| < 0,85 e z de 0,4 a 7. `nosAcesos(t)`: sete nós acendem de baixo para cima, um por ano (s05). s06: a parede da
  frente do gomo abre como corte (janela) e mostra o oco escuro. s07: em 7,35 s o gomo estala, abre em lascas, sai luz + folhas +
  ventinho indo para a direita da câmera.
**cozinha** (noite; copie/reaproveite `viralMoringa/set.ts`): cama em x -2,95..-1,0 / z -1,75..-0,7 (tampo 0,58); mesa em (1,15, 0,25),
  tampo 0,78, **limpa**, com dedal (0,87, 0,78, 0,42), tesoura (1,15, 0,78, 0,45) e chave grande de ferro com etiqueta
  "PAIOL" (1,43, 0,78, 0,42), bem maiores que o natural (≈ 0,16–0,24 m) e fáceis de reconhecer: cada um some com um puf de poeira
  em `T.dedal`, `T.tesoura`, `T.chave`. Fogão a lenha na direita do fundo; panela de ferro com feijão em (2,62, 0,85, -2,1): tampa
  tremendo (s14), em `T.queimou` a tampa pula, sobe fumaceiro preto com brasa e o feijão aparece torrado (s15). Livre: Zé em pé em
  (1,15,-0,55) e (1,75,-1,35). Nada tampando a vista das câmeras de s11 a s16. Relógio e luar pela janela.
**estabulo** (amanhecer; feixes de luz dourada com poeira): chão de terra e palha y 0; paredes de tábua em z -2,2 e x ±3,3; meia-porta
  aberta no fundo mostrando o céu do amanhecer; o cavalo (cartão do elenco) fica em (0,0,-0,4) virado para a esquerda, cabeça em
  x ≈ -1,0 / y 1,75, crina de (-0,75, 1,9) a (-0,3, 1,5). Livre: x -2,4..2,4, z -0,6..4,8. Baia, cocho, fardos, sela, rédeas, lampião apagado.
**garrafa** (noite, macro; escala de boneca: 1 unidade ≈ 20 cm): mesa de tábua velha com tampo em y 0, de z -1,0 a 1,8; garrafa de
  vidro na origem: raio 0,42, corpo até 1,05, ombro até 1,3, gargalo raio 0,13 até 1,62, rolha 1,56–1,8 (pula em `T.poc` 50,95 s, sai um
  sopro de vento). Vidro transparente de verdade, com reflexo, sem escurecer nem tampar o menino (cartão do elenco em (0, 0,05, 0), altura
  0,9). Atrás da mesa: varanda e noite desfocadas, lampião fraco. A luz da brasa (âmbar) nasce em 43,85 s dentro da garrafa e
  ilumina mesa e rostos. Os rostos gigantes do Zé (-0,95) e do Tonho (1,0) em z -1,5 são do elenco.

## Planos e ações (câmeras em `planos.ts`)
| id | s | Cenário acontece | Elenco faz |
|---|---|---|---|
| s01 | 0,0 | redemoinho pequeno laçado, corda esticando e tremendo | — |
| s02 | 1,3 | os nós se desfazem, a corda cai vazia, o vento foge para o fundo | — |
| s03 | 2,72 | bambuzal ao luar, um gomo brilhando | — |
| s04 | 3,68 | o gomo aceso de perto, pulsando | dentro, um vulto pequeno encolhido se mexe (só sombra) |
| s05 | 4,6 | sete nós acendem um a um | — |
| s06 | 5,9 | o oco do gomo por dentro | vulto encolhido, abraçado nos joelhos; em 6,07 abre dois olhos brilhantes e pisca |
| s07 | 6,95 | o gomo estala e abre, folhas e ventinho | — |
| s08 | 8,05 | do alto: fazendas à noite, o vento corre na estrada | — |
| s09 | 9,0 | a porteira bate e abre, a placa balança, o vento entra | — |
| s10 | 10,15 | varanda ao fundo | Zé em (-0,9, 0, -1,8) com lampião na mão, levanta a luz, olha para um lado e para o outro, desconfiado |
| s11 | 10,95 | cozinha/quarto ao luar | Zé dormindo na cama (de pijama, respirando, boca abre no ronco); um vulto de criança passa pela parede do fundo, só cabeça e tronco (sem gorro e sem mostrar as pernas) |
| s12 | 12,85 | dedal, tesoura e chave somem um a um | uma mãozinha-sombra passa rápido a cada sumiço |
| s13 | 14,38 | mesa vazia | Zé em (1,15, 0, -0,55): procura, levanta as mãos, cara de "ué" → espanto |
| s14 | 15,0 | panela tremendo, tampa batendo | — |
| s15 | 16,1 | a tampa pula, fumaça preta, feijão torrado | — |
| s16 | 16,95 | fumaça no fundo | Zé em (1,75, 0, -1,35) com a cara preta de fuligem, colher de pau na mão, pisca duas vezes (olhos brancos na cara preta) |
| s17 | 17,68 | estábulo no amanhecer | cavalo de lado, respira, balança o rabo, mexe a orelha |
| s18 | 19,3 | — | close: a crina toda em tranças finas e firmes, com nós na ponta; o cavalo olha para a câmera de rabo de olho |
| s19 | 20,85 | palha voando do esforço | Zé (-1,55, 0, 0,35) puxa uma trança com as duas mãos, pé escorregando; Tonho atrás puxa o Zé pela cintura; o cavalo nem liga |
| s20 | 22,25 | — | Tonho (1,35, 0, 0,45) dá gargalhada segurando a barriga |
| s21 | 23,3 | — | Tonho fala (boca pelo `mouth.json`, fala 07) e abana a mão, todo sabido |
| s22 | 24,6 | — | Zé (-1,45, 0, 0,35) parado, olhar sério de lado, uma sobrancelha sobe |
| s23 | 25,4 | — | Zé fala (boca, fala 08) e mostra a ponta da trança na mão, na frente do focinho do cavalo; o cavalo concorda com a cabeça |
| s24 | 26,3 | luz piscando, primeira folha no ar | o riso do Tonho murcha: sorriso → boca torta → olho arregalado |
| s25 | 27,15 | noite; lampião balança, folhas correm no chão | Zé (-1,25, 0, 0,9) e Tonho (1,15, 0, 0,7) de costas um para o outro, olhando em volta |
| s26 | 28,15 | o redemoinho nasce e cresce em (0, 0, -0,9) | os dois encolhem, pontas do quadro |
| s27 | 29,2 | a câmera entra no redemoinho | dois olhos amarelos acendem lá dentro (29,6 s) |
| s28 | 30,35 | poeira girando | olhos apertados de riso + boca de riso em meia-lua, tremendo com a gargalhada (30,5–31,0) |
| s29 | 31,05 | vento forte | Zé e Tonho abraçados, olhos esbugalhados, cabelo e roupa voando |
| s30 | 31,65 | vento puxando para cima | Tonho segura o boné com as duas mãos, o boné escapa em 32,4 (`bone(t)`), careca aparece, ele olha para cima |
| s31 | 33,1 | — | Tonho corre atrás do boné (x 1,2 → 4,4), braços esticados, pulinhos |
| s32 | 34,55 | o redemoinho vem chegando ao fundo | Zé parado na frente, segurando o chapéu, calmo; ao fundo o Tonho passa correndo para o outro lado atrás do boné |
| s33 | 35,55 | a peneira sai do prego em 36,04 | Zé estica o braço, pega a peneira do mourão e traz para o peito |
| s34 | 36,45 | poeira passando | Zé mira com um olho fechado, língua no canto da boca, peneira erguida para trás |
| s35 | 37,3 | a peneira voa e cai em cima do redemoinho (37,86), nuvem de poeira, a peneira pula e treme | Zé arremessa com o corpo todo (antecipa → joga → acompanha) |
| s36 | 38,2 | poeira baixa, uma folha cai devagar, tudo para | Zé e Tonho (sem boné) chegam na ponta do pé dos dois lados e se abaixam para espiar |
| s37 | 39,95 | garrafa deitada entra por baixo da peneira | o braço do Zé (manga laranja e mão) empurrando a garrafa |
| s38 | 41,55 | — | Zé (-0,5, 0, 0,9) com a garrafa na mão enfia a rolha com o polegar (42,24) e ergue contra a luz; dentro só poeirinha girando |
| s39 | 42,95 | garrafa no escuro; em 43,85 nasce a brasa e a luz âmbar | rostos do Zé e do Tonho atrás do vidro, colados, iluminados pela brasa; dentro só a silhueta e a brasinha |
| s40 | 45,55 | luz sobe | o gorro vermelho aparece (45,9), ele ajeita o gorro |
| s41 | 46,75 | — | a câmera desce: uma perna só, dando um pulinho |
| s42 | 48,05 | — | ele inteiro, mãos na cintura, sorriso maroto, cumprimenta quem assiste; Zé e Tonho de queixo caído |
| s43 | 49,95 | em 50,95 a rolha pula, sopro de vento | ele pisca o olho para a câmera (50,4) e sobe girando em 50,95; Zé e Tonho acompanham com a cabeça |

**Desenho do menino:** menino negro de uns 10 anos, esperto e simpático, traço igual ao dos nossos bonecos (cabeça grande e redonda, olhos de
ponto), pele marrom bonita e bem iluminada, dignidade e graça de herói travesso, bermuda vermelha simples, gorro vermelho mole, **uma perna no centro
do corpo, inteira e bem desenhada (com pé)**. O cachimbo é só uma **brasinha acesa** com um cabinho perto da mão: ele não fuma, não
solta fumaça pela boca. Nada de caricatura, lábio exagerado, dente pontudo ou cara de monstro. Nada parecido com o desenho do Sítio do Picapau
Amarelo (personagem de outra obra).

## Som (direção)
Moda de viola lenta e misteriosa no começo, grilos e vento, chocalho/kalimba nos sumiços, cuíca/assobio agudo do menino, baque da peneira,
silêncio de verdade em 38,7–39,9 s, virada alegre de baião na última fala, "poc" da rolha no fim.
