# Reels da Bergvann — regras e roteiros-base

> **ESTILO NOVO (dono, 21/12/2026) — vale por cima de tudo abaixo:** Todo reel da Bergvann segue o bloco "ESTILO NOVO EM TODOS OS
> VÍDEOS" do `CLAUDE.md` (modelo `src/videos/viralManga3` + `audio_manga3/`): só o narrador "Voz 1", fórmula das
> referências (gancho paradoxal → "Veja bem:" → aposta → 3 escaladas → "Então…" → segundo "Veja bem:" → desfecho na
> última palavra), ~60 s, cenários ricos com luz de cinema, ações certas, sem pergunta gigante/onomatopeia/plaquinha
> escrita na tela (texto só na legenda e em objetos do cenário), sem loop.
> Na Bergvann: o erro do Zé é o gancho, o número da pesquisa aparece num objeto do cenário (quadro, placa, rótulo), o produto entra como saída da história em 1–2 falas, e o fim continua com "Consulte sempre o rótulo, a bula e um engenheiro agrônomo." + cartão curto da logo. Os itens 3, 6 e 8 (pergunta gigante, onomatopeia escrita, loop) abaixo ficam substituídos.

## REGRAS VIRAIS NA BERGVANN (pedido do dono, 17/12/2026: "joga as melhorias dos vídeos do canal para o Instagram")
Valem para TODO reel novo e ganham das regras mais abaixo (duração 60–90 s, ritmo de 2–4 s, hashtags) onde elas
disserem outra coisa. O modelo de causo aprovado (inoculação V2: Zé erra → Gustavo explica no raio-X → número com
fonte → produto do catálogo → regra prática) continua, só que mais curto e mais rápido:
1. **Duração 45–60 s** (≈ 150–200 palavras em 13–18 falas). Mais longo só se o tema for denso, até ~65 s.
2. **Tema que todo produtor já viu** (lagarta no milho, ferrugem na soja, mato que rebrota, chuva logo depois de
   aplicar, ureia que "some", formiga no plantio). Título e pergunta em linguagem de roça, sem nome científico
   (nome técnico/ingrediente ativo só dentro do vídeo, numa plaquinha).
3. **1º segundo = o Zé fazendo o erro, com perigo, + PERGUNTA GIGANTE escrita na tela** (a mesma da capa, ex.:
   "CHUVA LAVOU O VENENO?!"). Nada de "hoje vamos falar de…". Gancho falando com quem assiste ("Você já…?").
4. **Corte a cada 1,5–2 s**, nenhum plano parado mais de 3 s (crash zoom, chicote, take de cara do Zé).
5. **Mecanismo em 1 frase + 1 imagem exagerada** no raio-X (5–8 s no máximo). O número da pesquisa aparece numa
   plaquinha com a fonte curta (ex.: "EMBRAPA"); a fonte completa vai só na legenda do post.
6. **Regra de 3** com relógio/contador/calendário mexendo (0h → 1h → 24h, DIA 0 → DIA 7 → DIA 14) e
   **onomatopeia escrita** (GLUP!, CRÉC!, TUM!, CHHH!).
7. **Produto como saída da história, não como anúncio**: entra depois da virada, em 1–2 falas, com a embalagem 2D.
8. **Sem CTA no meio.** Fim: regra prática em 1 linha que emenda no gancho (loop) → fecho obrigatório "Consulte
   sempre o rótulo, a bula e um engenheiro agrônomo." → cartão da logo curto (1,5–2 s).
Recursos prontos para copiar: overlays do modelo viral `src/videos/viralManga` (pergunta gigante, onomatopeias,
folhinha/relógio das 3 escaladas, carimbo) e o som de `audio_manga/build.py` (baião, glup, tique-taque, carimbo).
**Capa**: capa 3D por IA variando sempre (cenário, emoções, quem aparece, composição; ver `automacao/capas.md`),
título = a mesma pergunta do 1º segundo, `--brand "BERGVANN"`.
**Legenda do post**: linha 1 = a PERGUNTA do título; depois o resto das regras de "Post no Instagram" abaixo;
pergunta de comentário com duas opções ("Comenta: aplica antes ou depois da chuva?").
**Hashtags (pesquisa de 16/12, `automacao/hashtags.md`) — no máximo 5:** #Bergvann + 1 do ASSUNTO
(#lagartadocartucho, #ferrugemasiatica…) + 1 da CULTURA (#milho, #soja…) + #agro + #vocesabia. Sem #shorts,
#fyp ou #viral.

## Linha editorial NOVA (pedido do dono, 08/12/2026) — referência: reels da @arquivoagro
O dono pediu: "conteúdo igual" ao reel https://www.instagram.com/reel/DgqZgVwgoHj/ ("Seca rápido e rebrota?",
glifosato + diquat na touceira, 2 min) e "na mesma linha dessa conta". O que a conta faz (12 reels de 27/11 a
07/12/2026; os que mais rodaram: dessecar à noite 147 mil, chuva depois da aplicação 126 mil, fungo que é inseticida
110 mil):
- **Um erro comum de campo, explicado pelo mecanismo.** Gancho com cena real do produtor e um paradoxo: "Você
  dessecou e em 2 dias estava tudo palha. 3 semanas depois, a touceira voltou." / "Você sabia que o herbicida que
  seca mais rápido pode salvar a touceira?" — sempre "Você..." e uma pergunta.
- **Como funciona por dentro:** folha, célula, raiz, gema, semente em corte; produto viajando dentro da planta;
  **cronômetro/contador de dias e horas** na tela (DIA 0 → DIA 2, 0h / 1h / 24h).
- **Uma metáfora do dia a dia** que fica na cabeça (pôr fogo na ponte antes do caminhão atravessar).
- **"Alguém mediu isso?"**: um experimento de verdade com a fonte na tela (UFV, Unesp, Embrapa, universidade de fora)
  e o número principal (ex.: 92% de manhã × 17% à noite). Comparação lado a lado (vaso A × vaso B).
- **"Então todo X é erro? Não."**: a exceção/nuance (quando funciona e quando não funciona).
- **Bula/registro:** confere o que a bula diz (na nossa versão, o produto do catálogo Bergvann que resolve, com a
  página do catálogo; e o lembrete do rótulo).
- **Regra prática em uma linha** ("Na touceira: 1º glifosato → 2º queimador") + **pergunta de comentário com duas
  opções** ("Comenta: junto ou espera?").
- Legenda do post: "Você sabia que …? 🌱" + 2–3 linhas com o mecanismo e o número da pesquisa + a fonte.
- Ritmo: plano novo a cada 2–4 s, rótulos na tela em quase todo plano (nome do produto, órgão da planta, número).
- Duração da conta: 95–130 s. **Para a Bergvann: 60 a 90 s** (≈ 200–300 palavras em 18–28 falas), mais longo
  que o molde do canal; sem loop (termina na regra prática + pergunta + cartão com a logo).
Como fica no nosso desenho: o **Doutor Gustavo** conduz a explicação técnica (é o "narrador técnico"), o **Seu Zé**
é o produtor que fez o "erro comum" e faz as perguntas do público ("Mas alguém mediu isso?", "Então nunca pode?");
o narrador abre com o gancho e fecha com a regra. O "raio-X" (tela do corte, `src/videos/bergvann/board.ts`) é onde
entram o mecanismo, o cronômetro, a metáfora e o experimento lado a lado.
Exemplo pronto nesse formato — **modelo APROVADO pelo dono (08/12/2026), "gostei do modelo e da história"**: `episodios/bergvann-inoculacao/ROTEIRO_V2.md` (vídeo: `src/videos/bergvann`, som: `audio_bergvann_inoc2`). Todo reel novo da Bergvann segue esse modelo.
Regras que continuam: só fato conferido em fonte confiável (número só com a fonte na tela e no SCRIPT.md), produto só
do catálogo, sem dose/preço, fecho do rótulo/bula/agrônomo e logo no fim. Nomes comerciais de defensivos de outras
empresas: só quando a explicação precisa e sem juízo de valor; prefira o ingrediente ativo.

## O que é
Reels verticais (1080x1920, **30 a 40 s**, molde curto com loop de 05/12/2026) no **mesmo modelo 2D** do Curiosidades do campo (Seu Zé + Doutor
Gustavo, bonecos 2D num mundo 3D detalhado, legenda palavra a palavra), mas com **conteúdo agronômico** para o
Instagram da Bergvann (soluções em agricultura). Tom: educativo, prático, do produtor rural — igual aos posts que a
Bergvann já publica (fósforo, salinidade, enraizamento, bioinsumos).

## Estrutura antiga (molde curto, 9–13 falas, 100–135 palavras; modelo `episodios/03-joaninha`) — só para temas que não rendem a linha nova
1. **Gancho em 2ª pessoa (N, 0–3 s):** ameaça ou promessa para o produtor ("Se você adubar assim, seu milho passa
   fome.") com o sintoma em close no 1º quadro.
2. **Problema 1 e o Zé erra:** vê o sintoma na roça (folha roxa, planta murcha, fruto com fundo preto) e faz o que
   parece certo (mais adubo, mais água…).
3. **Solução 1:** o Doutor Gustavo corrige e a causa aparece em ação na tela (corte do solo, raio-X da raiz/folha).
4. **Falsa vitória** do Zé → N: **"Ainda não."** → **problema 2** (o 2º fato verdadeiro do tema, Embrapa/universidade).
5. **"Veja só:"** a explicação em 1–2 imagens, com comparação do dia a dia.
6. **Manejo certo** (análise de solo, calagem, inoculação, monitoramento, rotação, bico e condição de aplicação certos,
   momento de aplicação). Quando a linha da fila indicar, o Doutor Gustavo cita **um produto do catálogo**
   (ver "Produto no reel" abaixo). Nunca prometa porcentagem de ganho.
7. **Fecho obrigatório (N):** "Consulte sempre o rótulo, a bula e um engenheiro agrônomo." — dito sobre o último plano,
   que volta ao enquadramento do 1º quadro (loop). "Siga a Bergvann" vai só na legenda e no primeiro comentário.
- 4–6 plaquinhas de ciência na tela e 6–10 palavras-chave amarelas na legenda; zoom só em close de emoção (regra de
  zoom do `ESTILO_2D.md`).

## Novo foco (pedido do dono, 08/12/2026)
**Só reels, 1 por dia** (nada de post de foto/carrossel no feed), sobre: **doenças da lavoura por cultura**, **tipos
de aplicação**, **tipos de bico**, **manejo e cuidados com a cultura** e **produtos do catálogo que podem ajudar**.
Fila em `ideias.md` (rodízio dos pilares [DOENÇA] [APLICAÇÃO/BICO] [MANEJO] [PRODUTO]).
- **[DOENÇA]**: nome popular + agente, sintoma em close (folha, vagem, raiz), condição que favorece (clima, palhada,
  semente), como monitorar e o manejo integrado (cultivar, rotação, época, vazio sanitário). Controle químico só como
  "fungicida/inseticida registrado para a cultura, indicado pelo agrônomo", sem nome comercial de defensivo. Produto
  do catálogo só se a linha indicar e o alvo estiver na página do catálogo E no registro (Agrofit).
- **[APLICAÇÃO/BICO]**: mostrar em imagem (pulverizador de barra, bico desenhado em corte, leque × cone, gotas finas
  × grossas, deriva com vento, drone, fertirrigação, tratamento de sementes). Números (pressão, gota, vento) só com
  fonte.
- **[MANEJO]**: um cuidado prático por reel (hora de aplicar, calibração, água da calda, EPI, tríplice lavagem).
- **[PRODUTO]**: o problema primeiro; o produto entra na batida 6 como uma das ferramentas, nunca como a única
  saída.

### Produto no reel (regras)
- Só produtos de `catalogo.md` (37 produtos; páginas em `catalogo_paginas/`). Antes de citar, abra a página do produto
  e confira no site do fabricante; biológico/defensivo, confira também o registro para a cultura e o alvo (Agrofit).
- Na voz: nome do produto + categoria + para que serve, com as palavras do catálogo ("o RADIFARM, um promotor
  radicular, ajuda a muda a soltar raiz nova depois do transplante"). **Sem dose, sem preço, sem "o melhor", sem
  porcentagem de ganho.** Associação de dois produtos só se estiver na lista do fim do `catalogo.md`, e falada como
  funções que se completam (não como mistura que rende mais).
- Na tela: o nome do produto pode aparecer numa plaquinha (TagCard); não desenhe embalagem.
- **Logo no fim (pedido do dono, 08/12/2026):** depois do fecho, ~2 s de cartão com a logo da Bergvann
  (`public/bergvann/logo.png`, recortada do catálogo) sobre fundo azul-marinho, com "@bergvann_" embaixo. O cartão
  quebra o loop de propósito; o último plano antes dele continua voltando ao 1º quadro.
- Na legenda do post: o nome do produto + "(fabricante: …)" e o lembrete do rótulo/bula/agrônomo.

## Visual
- Cenários de lavoura com o kit do mundo: talhão de soja/milho/tomate/hortaliças em fileiras, terra com palhada,
  pivô ou carreador ao fundo, galpão de insumos, horizonte em camadas (`landscape`), bichos (`Zoo`), luz de realismo.
- Corte do solo com raízes, nódulos, bactérias/fungos desenhados em 2D no mesmo traço (versão "raio-X").
- Texto na tela: só a legenda da dublagem e as plaquinhas de ciência do molde (o nome do produto pode ir numa
  plaquinha). Logo da Bergvann só no cartão final; não desenhe embalagem/marca de produto.
- Pulverizador de barra, bicos, gotas, drone, caixa d'água de fertirrigação e semente tratada: desenhe em 2D no mesmo
  traço (novo kit de "tecnologia de aplicação" — guarde num arquivo reaproveitável, ex. `src/videos/bergvann/kit.ts`).

## Post no Instagram
- Perfil Upload-Post `default`, plataforma **`instagram`** apenas (conta @bergvann_). Nada de TikTok/YouTube nestes.
- `upload_video` com `platforms: ["instagram"]`, `platformOptions: { instagramMediaType: "REELS",
  instagramShareToFeed: true }`, `scheduledDate` = **18h30 de hoje se ainda faltar > 1 h, senão 18h30 de amanhã**
  (`timezone: "America/Sao_Paulo"`; horário pedido pelo dono em 08/12). Antes, `list_scheduled`: se já houver um post
  da Bergvann às 18h30 nesse dia, use **19h00**.
- **Capa 3D por IA (pedido do dono, 13/12/2026)**: mesmas regras de `automacao/regras/publicar.md` ("CAPA 3D POR IA"), com
  Zé e Gustavo e a planta/sintoma do tema, `--brand "BERGVANN"`. Reserva, se a IA falhar: molde antigo abaixo.
- Capa no molde do canal (composição `Capa` + `scripts/thumb.py --art`, ver `automacao/regras/publicar.md`), com a planta/
  raiz/sintoma do tema registrado em `src/capa/subjects.ts` e a marca da Bergvann no rodapé:
  `--brand "BERGVANN"`. Suba com `create_media_upload` e passe em `instagramCoverUrl`.
- Legenda (caption), no tom da Bergvann (regras do dono de 04/12/2026):
  - Linha 1 = **título: 2 a 4 palavras fortes em MAIÚSCULAS** (ex.: "FÓSFORO PRESO NO SOLO").
  - Frase curta apresentando o conteúdo do vídeo + 1–3 linhas curtas com o problema e a solução.
  - **5 a 6 palavras-chave** relevantes (ex.: "fósforo, solo ácido, adubação, milho, raiz, bioinsumos").
  - "Seu Zé e o Doutor Gustavo são personagens; a agronomia é de verdade."
  - "⚠️ Consulte sempre o rótulo, a bula e um engenheiro agrônomo."
  - Pergunta para comentário ("Já viu isso na sua lavoura? Conta aqui 👇").
  - **No máximo 5 hashtags**: fórmula nova do topo (REGRAS VIRAIS NA BERGVANN): #Bergvann + assunto + cultura + #agro + #vocesabia.

## Roteiros-base
- **B01 Fósforo preso:** Zé jogou adubo e o milho está com folha arroxeada. G: em solo ácido e argiloso o fósforo
  se prende ao ferro e ao alumínio e a raiz não alcança; corte do solo mostra o P "grudado". Solução: análise de
  solo, calagem, adubo no sulco perto da raiz, bactérias solubilizadoras. Conferir: Embrapa (fixação de P; BiomaPhos).
- **B02 Solo salino:** horta irrigada com pé molhado e planta murcha. G: o sal "puxa" a água e a raiz não consegue
  beber (osmose). Solução: qualidade da água, lâmina de lavagem, matéria orgânica, produtos para estresse salino.
- **B03 Transplante:** mudas de tomate murcham depois do plantio. G: no transplante quebram as raízes finas que
  bebem água; pegamento depende de raiz nova. Solução: muda boa, irrigação, horário fresco, enraizador.
- **B04 Soja e nódulos:** Zé arranca um pé e acha "bolinhas" na raiz. G: são nódulos com Bradyrhizobium que tiram
  N do ar; nódulo cor-de-rosa por dentro está trabalhando. E tem mais: a inoculação poupa ao Brasil bilhões em adubo
  nitrogenado (conferir número Embrapa Soja).
- **B05 Azospirillum:** coinoculação; bactéria que estimula mais raiz (conferir Embrapa Soja).
- **B06 Fundo preto do tomate:** podridão apical = falta de cálcio no fruto, muitas vezes por água irregular.
- **B07 Trichoderma:** fungo que ocupa a raiz e atrapalha fungos de doença (Embrapa; bioinsumos registrados).
- **B08 Micorrizas:** fungos que estendem a raiz e trazem fósforo e água.
- **B09 Compactação:** raiz entortada em "L" ao bater na camada dura; plantas de cobertura, subsolagem.
- **B10 Calagem:** pH baixo trava nutrientes e solta alumínio tóxico; calcário antes, com antecedência.
- **B11 Nematoide:** manchas em reboleira, raiz com galhas; análise de nematoides, rotação, controle biológico.
- **B12 Calor e seca:** estômatos fecham, a planta para de crescer; bioestimulantes e manejo da água.
- **B13 Matéria orgânica:** esponja de água e nutrientes; palhada, plantio direto.
- **B14 Bacillus solubilizador:** BiomaPhos (Embrapa) — Bacillus que soltam fósforo do solo.
- **B15 Boro:** pouco móvel na planta; falta derruba flor e deforma fruto; cuidado que o excesso é tóxico.
