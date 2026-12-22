# Estudo de animação — canal "Gui, o Duende" (@duendeescondido)

Data: 22/12/2026. Objetivo: copiar a **técnica e o ritmo**, nunca os bonecos, nomes ou cenas deles. Tudo aqui vira
regra para os nossos (Seu Zé, Tonho, Doutor Gustavo).

## Como foi feito o estudo (e os limites)

- **A rede desta máquina bloqueia o youtube.com** (yt-dlp deu "403 – host não permitido"). Por isso **não deu para
  baixar os vídeos nem tirar quadros com ffmpeg**. O estudo foi feito com o vidIQ:
  - lista dos shorts mais vistos do canal (`channel_videos`);
  - **7 shorts assistidos do começo ao fim** pela análise de vídeo do vidIQ (`watch_shortform_content`), com
    perguntas de diretor de animação (técnica, boneco, câmera, cortes com minutagem, legenda, som, 1º quadro, final);
  - **capas e quadros reais** em tamanho cheio (720×1280) olhados por mim (`get_images`, grátis).
- A minutagem dos cortes vem da análise automática do vidIQ: é **aproximada** (±0,5 s). O único vídeo com contagem
  fina de cortes (décimos de segundo) foi o do tomate (sMtAxexVeuI). O que eu vi com os próprios olhos nos quadros
  (formato do boneco, legenda, cores, desfoque) está marcado como **[visto no quadro]**.
- **Créditos do vidIQ gastos: 75** (de 80 permitidos): 5 da lista + 7 × 10 das análises. Imagens: 0.

### Vídeos analisados

| # | Vídeo | Views | Duração | ID |
|---|---|---|---|---|
| 1 | Cimentou o quintal pra não varrer folha e a conta de luz subiu R$ 224 | 3,19 mi | 1:11 | LTDENk_Ya30 |
| 2 | Esse gringo aumentou a produção SERRANDO AS ÁRVORES | 3,09 mi | 1:06 | ICxR8hRfBmE |
| 3 | Toco podre no meio da roça fez o maracujá vingar quase o dobro | 1,74 mi | 1:01 | S7jGAFbsaKQ |
| 4 | Galinha bota ovo sem galo? O que a Embrapa responde | 1,66 mi | 0:57 | cw9hyvv7dc0 |
| 5 | Ela jogou PEDRA no milho da galinha e calou o vizinho | 1,44 mi | 1:08 | sxLENnz0Asw |
| 6 | Tomate caro por causa da chuva. Ele parou de regar… | 1,33 mi | 1:05 | sMtAxexVeuI |
| 7 | O velho maluco do peixe colheu mais que todos da vila! | 1,05 mi | 0:57 | -glVxM28pxg |

Capas vistas também: "Ele DERRUBOU as mangas verdes…" (_wKlAiyrwlg) e o avatar do canal.

---

## 1. Técnica

- **Bonecos 2D chapados (recorte / "billboard") dentro de um mundo 3D** — exatamente a mesma família do nosso estilo.
  Não é vídeo gerado por IA: os bonecos são sprites com troca de peças (boca, olhos), e o mundo é um cenário 3D
  renderizado com câmera de verdade. Os bichos às vezes são **3D de verdade** (galinhas com pena, no vídeo 5) e às
  vezes 2D chapados (galos e pintinhos no vídeo 4).
- **Ferramenta provável**: motor 3D com render bonito — Unreal Engine ou Blender (Eevee) — com bonecos em planos de
  imagem. Sinais: grama 3D folha por folha, **desfoque de fundo forte (profundidade de campo de lente)**, raios de
  sol (god rays), sombra de contato macia, bloom leve. O desenho dos bonecos tem cara de ilustração vetorial (talvez
  rascunhada com IA de imagem e limpa à mão — o avatar do canal tem cara de imagem gerada por IA), mas a animação é
  de recorte, não de vídeo IA.
- **Proporção 9:16, 1080×1920 (capas em 720×1280)**. Fps aparente 30. Nitidez alta nos bonecos; fundo bem desfocado.
- Estética do boneco lembra "Cyanide & Happiness": cabeça redonda, palitinhos, corpo de pílula.

## 2. Personagens

**[visto no quadro]** (capas de 2, 6 e 7):
- **Cabeça**: círculo quase perfeito, **grande** (≈ 45–50 % da altura total do boneco; largura ≈ 40 % da tela no
  plano médio). Cor de **pele** (bege, caramelo, marrom, marrom escuro — cada personagem tem um tom), com **degradê de
  volume**: mais claro no alto, mais escuro embaixo e numa meia-lua na borda (sombra de "bola").
- **Contorno preto grosso** (≈ 6–8 px a 720 de largura → ~10–14 px em 1080), um pouco irregular, como tinta.
- **Olhos**: **dois pontinhos pretos pequenos** (ovais, sem brilho), bem separados, no meio da cara. Riso = olhos
  em arco "^ ^". Surpresa = pontos menores + boca em "O".
- **Sobrancelhas**: traços pretos curtos e grossos; fazem quase toda a expressão (preocupado, debochado, bravo).
- **Boca**: pequena — risquinho, sorriso curto, "O", ou boca aberta grande (vermelho-escuro com dentes brancos e
  língua) na risada. Bigode preto grosso e barba como mancha de cor na parte de baixo da cabeça.
- **Cabelo/chapéu**: peças grandes por cima do círculo (chapéu de palha com faixa marrom, boné vermelho/azul com
  botão branco, coque grisalho, cabelo espetado, lenço xadrez). **Têm vista de costas** (no vídeo 6 o velho aparece
  de costas: nuca com cabelo grisalho cacheado).
- **Corpo**: pílula / feijão pequeno (≈ 25 % da altura), roupa chapada com sombreado leve, costura e detalhes
  (botões brancos, bolso, gola, xadrez, avental, regata). Pescoço não existe.
- **Braços e pernas**: **palitos pretos finos e compridos** (~5 px a 720), em curva, com **bolinha** de cor de pele na
  mão. Pernas compridas e finas (o boneco fica alto e magro: pernas ≈ 35 % da altura), pés sem sapato ou chinelinho.
- **Elenco por vídeo**: 2 principais (o "teimoso" e o vizinho que debocha) + 1–3 figurantes (amigos do vizinho,
  comprador, funcionário). Tipos fixos que se repetem entre vídeos: **vizinho de boné vermelho e bigode**, **vizinho
  de chapéu de palha e camisa xadrez vermelha**, **senhora de coque grisalho e avental**.
- **Boca**: abre-fecha com 3–4 desenhos (fechada, aberta, "O", sorriso), **só enquanto o personagem fala** — sem
  lip sync de fonema.
- **Olhos piscam** (troca rápida para traço) de vez em quando.
- **Corpo quica/balança** levemente no ritmo da fala.
- **Andar**: **desliza** pelo chão com pulinho (bobbing) e pernas que balançam em arco — não tem ciclo de passo real.
- **Poses de ação** com objeto: serrando com motosserra, alisando cimento agachado, puxando tronco com corda, regando,
  varrendo, martelando com marreta, carregando caixas. O boneco SEMPRE faz alguma coisa no plano.
- **Viram de lado** trocando o desenho (frente / 3/4 / costas) ou espelhando (flip X) no corte.
- **Sombra no chão**: sim, escura e nítida, projetada pela luz do sol do cenário.

## 3. Cenários

- **Mundo 3D estilizado bem renderizado**: texturas pintadas (chão de terra com folhas secas, tijolo, cimento),
  grama 3D folha por folha, árvores redondas ao fundo, céu azul limpo.
- **Profundidade de campo forte [visto no quadro]**: fundo muito desfocado (bokeh) nos planos médios; às vezes o
  **primeiro plano também desfocado** (vídeo 7: corte do chão mostrando terra e água por dentro, borrado na frente).
- **Luz de sol quente e dura**: sombras nítidas, raios de luz, tarde dourada. Noite azulada com luz quente de casa
  (vídeo 1). Chuva cinza no final do vídeo 6.
- **Cores saturadas**: verde vivo, terra laranja, céu azul, roupas primárias (vermelho, azul, amarelo, branco).
- **Cortes "por dentro"**: corte do chão mostrando terra e raiz (vídeo 7), **raio-X da galinha** mostrando a moela
  moendo milho com pedra (vídeo 5, 00:27–00:41 e 00:51–00:54).
- **Lugares por vídeo**: 4–7 (quintal do herói, quintal do vizinho separado por muro/cerca, cozinha, vila/mercado,
  vista aérea). O **muro/cerca dividindo os dois quintais** aparece em quase todos — é o cenário-símbolo da
  comparação "eu x vizinho".
- **Texto dentro do cenário** (diegético): placa da fazenda que troca de nome, saco "RAÇÃO AVES 20 kg", calendário
  "MAIO", lousa "3 GALOS x 3 KG = 9 KG", placas de preço "R$/KG", termômetro.

## 4. Câmera e montagem

- **Só cortes secos** quase sempre; às vezes **chicote (whip pan) com "whoosh"** e **zoom rápido**. Nada de flash
  branco nem tela preta.
- **Duração média do plano**:
  - Vídeo 6 (contagem fina 0–15 s): cortes em 1,2 / 2,8 / 3,8 / 5,5 / 7,9 / 11,2 / 12,8 / 14,1 → **9–10 planos em
    15 s = 1,5–1,7 s por plano** (o mais longo: 3,3 s, a fala do vizinho "eu como meu chapéu").
  - Vídeo 4: ~24 planos em 56 s = **2,3 s**. Vídeo 3: ~19 em 61 s = 3,2 s. Vídeos 1, 2, 5, 7: 17–21 planos em
    56–71 s = **2,8–4 s** (contagem grossa do vidIQ, que junta planos curtos; o real deve ficar perto de 2 s).
  - **Regra prática: plano de 1,2 a 3,5 s, média ~2 s; um plano mais longo (3–5 s) só na fala de deboche ou na
    explicação.**
- **Câmera quase sempre andando** dentro do plano: travelling lateral ao longo da cerca, recuo (o boneco puxando o
  tronco e a câmera indo para trás, vídeo 3, 0–2 s), dolly-in lento no rosto de quem debocha (vídeo 6, 7,9–11,2 s),
  descida vertical (tilt) para revelar placa, aproximação leve no 1º plano. Alguns planos curtos ficam parados.
- **Tipos de plano que se repetem**:
  - plano médio do herói fazendo a ação estranha (abre o vídeo);
  - plano do(s) vizinho(s) rindo no muro/cerca (sempre 0:03–0:08);
  - **vista aérea / de cima** (top-down) para mostrar os dois terrenos, a passagem do tempo e o "antes x depois";
  - **close-detalhe** do objeto da curiosidade (ninho, tronco furado, bico, flor com abelha, termômetro);
  - **plano dividido pela cerca**: lado seco/feio do vizinho x lado verde do herói (final);
  - **close de reação** do vizinho (olhos arregalados, boca "O", nojo).
- **Closes**: menos gigantes que os nossos; o normal é **plano médio da cintura para cima** (cabeça ocupando 35–45 % da
  largura). Close de rosto só nas reações.

## 5. Texto na tela

**Legenda [visto no quadro]**:
- **1 a 3 palavras por vez**, **MAIÚSCULAS**, fonte sem serifa **muito grossa** e um pouco arredondada (tipo
  Montserrat Black / "The Bold Font"; a nossa Nunito Black serve).
- **Branca** com **palavra-chave amarela** (#ffd400 aprox.) — ex.: "O **CONTRÁRIO**", "PEDRA", "MOELA", "FOME".
- **Contorno preto grosso + sombra** curta para baixo.
- **Tamanho menor que o nosso**: altura da letra ≈ 3,5–4 % da tela (~70 px em 1920; a nossa usa 88 px). Cabe numa
  linha só, nunca duas.
- **Posição**: centralizada, **≈ 62–68 % da altura** (fica em cima do corpo do boneco, abaixo do rosto).
- **Entrada com "pop"** (escala ~90 % → 100 % com leve quique) a cada bloco.
- **Título fixo no topo só nos primeiros ~3 s** (vídeos 5 e 6): caixa branca de cantos arredondados com texto preto
  grosso — ex.: "CASCALHO NO MILHO!", "TOMATE CARO / POR CAUSA DA CHUVA". Depois some.
- **Etiqueta de nome** [visto no quadro, vídeo 7]: caixinha branca arredondada, contorno preto, texto preto em
  maiúsculas ("VIZINHO", "VIZINHO E AMIGOS • INVENTADOS"), no alto, perto da cabeça do personagem, na 1ª vez que ele
  aparece. Note o "INVENTADOS": eles avisam quando os personagens são ficção.
- **Números e gráficos animados** (1–4 por vídeo, quase sempre perto do fim): contador "💧14 NASCENTES",
  "+92% FRUTO VINGADO", "x6", "68% MENOS", "33% MENOS", termômetros "18° x 48°", conta de luz "R$ 224" em vermelho,
  calendário "ANO 1 / FEV / JUL", números grandes "40" e "8" caixas.
- **Etiquetas com linha-guia** (caixa vermelha, texto branco) apontando partes no raio-X: "MOELA", "LISA",
  "RAÇÃO MOÍDA", "MILHO INTEIRO".
- **Sem emojis soltos**, sem setas grandes, sem onomatopeia escrita (o único ícone visto: gotinha no contador).

## 6. Som

- **Narrador** principal com voz de IA neural masculina, português neutro, clara, ritmo de "contador de história de
  rede social", **2,5–3 palavras/s** (mais lento que o nosso de 3,3–3,7), sem pausas longas.
- **Diálogo de verdade**: o vizinho e o herói **têm vozes próprias** (IA), com **sotaque caipira/interiorano**
  carregado e atuação cômica — "Ô doido! Toco podre só dá cupim!", "Tá passando fome, Dona Zefa?", "Eita, que fedô!".
  São 3–6 falas curtas por vídeo, misturadas com a narração.
- **Risada debochada** do vizinho como efeito (sempre no começo).
- **Música**: violão/banjo country-caipira leve e animada, contínua, **baixa sob a voz (ducking)**. Muda de clima só em
  momentos (calor, chuva).
- **Efeitos (foley) em toda ação**: motosserra, colher de pedreiro, bip do termômetro, vento e folhas, ar-condicionado,
  marreta quebrando chão, cacarejo, galo cantando, panela fervendo, casca de ovo quebrando, "nojo" cômico, zumbido de
  abelha, água/splash, bicada "toc-toc", trovão e chuva; **whoosh nos chicotes**; "clique/impacto" quando entra
  número na tela.
- Silêncio: praticamente não existe.

## 7. Primeiro quadro e primeiros 3 s

Padrão nos 7: **o 1º quadro já mostra o herói FAZENDO a coisa estranha do título**, em plano médio, com a 1ª palavra
da legenda já na tela. Nada de logo, nada de paisagem vazia.
- V1: Arnaldo agachado alisando cimento fresco no quintal (plongée) — "No calorão, cimentou o quintal de terra…".
- V2: o gringo de perfil com motosserra no tronco; em 0–3 s a árvore cai — "Duas vezes por ano, o gringo serrava as
  próprias árvores…".
- V3: o herói puxando um tronco podre com corda; o vizinho ao fundo aponta e ri: "Ô doido! Toco podre só dá cupim!".
- V4: a senhora segurando o galo na frente do galinheiro; em 2 s o vizinho no muro avisa que vai faltar ovo.
- V5: close da galinha engolindo pedra + título no topo; em 3 s o vizinho debocha no muro.
- V6: o velho cortando a água da mangueira com a mão + título no topo.
- V7: o velho soltando peixes no arrozal; 1 s depois vista de cima dos peixes nadando.
- **Em ≤ 3 s sempre entra o vizinho que duvida** (a "aposta" do vídeo).

## 8. Final

- Termina **na virada/vingança visual**, com corte seco, sem pedir inscrição e sem "parte 2" (só alguns vídeos têm
  "(parte 1)" no título):
  - o vizinho quebrando o próprio cimento com marreta (V1);
  - o vizinho carregando as caixas e arrastando o mesmo toco podre (V3);
  - o vizinho jogando pedrinha para as galinhas dele (V5);
  - placa da fazenda trocando de nome + herói sorrindo, frase-moral curta (V2: "Ele nunca brigou com o mato. Plantou
    junto.").
- Não é loop perfeito, mas a última imagem "rima" com a primeira (o mesmo objeto/ação, agora do lado do vizinho),
  o que convida a assistir de novo.

## 9. Capa / thumbnail

- O 1º quadro do vídeo é a capa no feed (fica com a legenda da 1ª palavra). Nas capas 16:9 que o YouTube mostra
  [visto no quadro]:
  - **Título grande no alto**, 2–4 linhas, MAIÚSCULAS, branco com **1–2 palavras em amarelo**, contorno preto
    ("QUINTAL LIMPO, CONTA **SUJA**", "ELE TROUXE **TRONCO PODRE** PRO MEIO DO **MARACUJÁ**",
    "GALINHA SEM GALO **bota igual**");
  - o personagem que **ri/debocha** ou o que tem o problema, grande e no centro;
  - às vezes um **círculo com o rosto de um personagem rindo** (borda branca) no canto de baixo, por cima da cena;
  - fundo do próprio cenário 3D desfocado.
- O título do vídeo segue a fórmula "**Ele/Ela fez X estranho e [resultado contra o vizinho]**".

---

## 10. Como fazer igual no nosso projeto (do mais importante ao menos importante)

| # | Item | O que já temos | O que falta | Como fazer |
|---|---|---|---|---|
| 1 | **Diálogo com vozes próprias e sotaque** | N, Z, G na Fish Audio; os outros falam pela boca do narrador | Tonho (o vizinho que debocha) com **voz própria caipira**; 3–6 falas curtas de personagem por vídeo; risada de deboche | Criar voz "T" na Fish Audio (homem, caipira, debochado). No roteiro: 1ª fala do Tonho em ≤ 3 s. Boca de quem fala abre só nas falas dele (`mouth.json` por personagem) |
| 2 | **Ritmo de cortes ~2 s** | Molde joaninha: 1,5–3,5 s; causos: planos longos | Aplicar em todo episódio: plano 1,2–3,5 s, média 2 s, ~25–30 planos por minuto | Lista de planos em `story.ts` com duração alvo; script que confere a média (`ffmpeg -vf select='gt(scene,0.3)'` no render) |
| 3 | **Boneco no padrão deles** | `toon.ts`: cabeça de ovo creme, olhos ovais com brilho, corpo de feijão, braços grossos | Cabeça **redonda cor de pele** (tons diferentes por personagem) com degradê de bola; **olhos de pontinho** sem brilho; boca pequena; **palitos finos** compridos com bolinha na mão; pernas longas; **vista de costas** | Novo modo em `toon.ts` (ex.: `style: "palito"`): `drawHead` com círculo + gradiente radial (claro em cima/escuro embaixo), `eyes: "dot"`, `limbWidth` ~0,35 do atual, `legLen` +40 %. Desenho de costas (`bodyBack`) com nuca e cabelo |
| 4 | **Ação estranha no 1º quadro + vizinho em 3 s** | Regra "ação estranha na 1ª frase" no formato teimoso | Garantir que o 1º quadro mostra a ação (não o narrador) e que o Tonho ri/aponta até 3 s | Primeiro plano do `story.ts` = ação do Zé; segundo plano = Tonho no muro rindo (`emote: laugh`) |
| 5 | **Legenda igual** | Nunito Black, branca, amarelo nas palavras-chave, contorno, pop, 64–70 % | Diminuir (88 → ~72 px), **MAIÚSCULAS**, 1–3 palavras numa linha só, 62–68 % da altura; pop 0,9 → 1,0 com quique | Ajustar o componente de legenda (`CausoCoruja.tsx` linha ~197): `textTransform: "uppercase"`, `fontSize: 72`, `WebkitTextStroke: 12px` |
| 6 | **Título no topo nos 3 primeiros segundos** | Plaquinha "CAUSOS DO ZÉ" de 0 a 1,5 s | Caixa branca arredondada com o título do vídeo em preto ("CIMENTO NO QUINTAL!") de 0 a ~3 s | Reaproveitar a plaquinha; texto = título curto do episódio |
| 7 | **Etiqueta de nome** | — | "TONHO • VIZINHO" na 1ª aparição | Caixinha branca com contorno preto acima da cabeça, 1,5 s, pop |
| 8 | **Muro/cerca dividindo os dois quintais** | FarmWorld com cerca | Cenário fixo "quintal do Zé x quintal do Tonho" e plano aéreo de antes x depois | Montar um `world.ts` com muro no meio; plano top-down com câmera alta (`fov` 35, olhando para baixo) |
| 9 | **Números e gráficos animados** | `TAGS` / `TagCard` (pílula amarela), `SKIPS` (salto de tempo) | Contador que sobe ("14 NASCENTES"), "+92%", termômetro, conta de luz em vermelho, calendário | `interpolate` no número + pop; 1–4 por vídeo, quase todos no fim (a prova) |
| 10 | **Profundidade de campo forte e luz de sol dura** | `lensblur.ts`, bloom, vinheta, sombra de contato | Desfoque de fundo mais forte nos planos médios; sombra projetada nítida do boneco | Aumentar o raio do `lensblur` nos planos médios; `DirectionalLight` com `castShadow` e o cartão do boneco com `alphaTest` para sombra recortada |
| 11 | **Câmera andando + chicote com whoosh** | Câmera contínua, chicote, tremor suave | Dolly-in lento em quem debocha; travelling lateral na cerca; recuo quando o boneco puxa algo | Curvas de câmera por plano em `story.ts`; whoosh no áudio em todo chicote |
| 12 | **Corte "por dentro" (raio-X, chão aberto)** | Corte do subsolo, "Veja só:" | Raio-X do bicho com etiquetas vermelhas e linha-guia | Camada semitransparente sobre o bicho + órgão desenhado; etiquetas vermelhas "MOELA" |
| 13 | **Foley em toda ação + música caipira baixa** | `audio_causo/tension.py`, baião leve | Efeito para cada ação na tela (serrote, bip, marreta, cacarejo); música com ducking forte; risada de deboche | Lista `SFX` com tempo por plano; ducking −12 dB sob a voz |
| 14 | **Narração um pouco mais lenta** | 3,3–3,7 palavras/s | 2,8–3,0 palavras/s quando houver diálogo | atempo do narrador 1,05–1,10 |
| 15 | **Final que "rima" com o começo** | Loop pela fala | Última imagem = mesma ação/objeto do 1º quadro, agora com o vizinho | Último plano repete o enquadramento do 1º com o Tonho no lugar do Zé |
| 16 | **Capa** | `capas.md` | Título 2–4 linhas em cima, 1–2 palavras amarelas; círculo com rosto do Tonho rindo no canto | Quadro de capa no Remotion (`Still`) com o círculo de rosto e borda branca |

### O que NÃO copiar
- Os bonecos deles (boné vermelho com bigode, senhora de coque, "Gui"), os nomes (Arnaldo, Zilda, Zefa, Valdir) e as
  histórias. Usamos o Zé, o Tonho, o Gustavo e a Dona Cida, desenhados por nós, só com a **técnica** (cabeça redonda,
  palitos, pontinhos) — que é um estilo genérico de desenho, não um personagem.
