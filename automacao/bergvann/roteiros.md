# Reels da Bergvann — regras e roteiros-base

## O que é
Reels verticais (1080x1920, **30 a 40 s**, molde curto com loop de 05/12/2026) no **mesmo modelo 2D** do Curiosidades do campo (Seu Zé + Doutor
Gustavo, bonecos 2D num mundo 3D detalhado, legenda palavra a palavra), mas com **conteúdo agronômico** para o
Instagram da Bergvann (soluções em agricultura). Tom: educativo, prático, do produtor rural — igual aos posts que a
Bergvann já publica (fósforo, salinidade, enraizamento, bioinsumos).

## Estrutura — mesmo molde do Curiosidades do campo (9–13 falas, 100–135 palavras; modelo `episodios/03-joaninha`)
1. **Gancho em 2ª pessoa (N, 0–3 s):** ameaça ou promessa para o produtor ("Se você adubar assim, seu milho passa
   fome.") com o sintoma em close no 1º quadro.
2. **Problema 1 e o Zé erra:** vê o sintoma na roça (folha roxa, planta murcha, fruto com fundo preto) e faz o que
   parece certo (mais adubo, mais água…).
3. **Solução 1:** o Doutor Gustavo corrige e a causa aparece em ação na tela (corte do solo, raio-X da raiz/folha).
4. **Falsa vitória** do Zé → N: **"Ainda não."** → **problema 2** (o 2º fato verdadeiro do tema, Embrapa/universidade).
5. **"Veja só:"** a explicação em 1–2 imagens, com comparação do dia a dia.
6. **Manejo certo** (análise de solo, calagem, inoculação, bioinsumo, momento de aplicação). Pode citar a categoria de
   produto (bioestimulante, inoculante, condicionador de solo) e **só cite nome de produto que a própria Bergvann já
   divulga** nos posts dela (ex.: RIZOFOS, RETROSAL, RADIFARM), descrevendo-o apenas com o que está no site/rótulo do
   fabricante. Nunca prometa porcentagem de ganho de produtividade que não esteja numa fonte.
7. **Fecho obrigatório (N):** "Consulte sempre o rótulo, a bula e um engenheiro agrônomo." — dito sobre o último plano,
   que volta ao enquadramento do 1º quadro (loop). "Siga a Bergvann" vai só na legenda e no primeiro comentário.
- 4–6 plaquinhas de ciência na tela e 6–10 palavras-chave amarelas na legenda; zoom só em close de emoção (regra de
  zoom do `ESTILO_2D.md`).

## Visual
- Cenários de lavoura com o kit do mundo: talhão de soja/milho/tomate/hortaliças em fileiras, terra com palhada,
  pivô ou carreador ao fundo, galpão de insumos, horizonte em camadas (`landscape`), bichos (`Zoo`), luz de realismo.
- Corte do solo com raízes, nódulos, bactérias/fungos desenhados em 2D no mesmo traço (versão "raio-X").
- Texto na tela: só a legenda da dublagem e as plaquinhas de ciência do molde. Sem logo; não desenhe embalagem/marca
  de produto.

## Post no Instagram
- Perfil Upload-Post `default`, plataforma **`instagram`** apenas (conta @bergvann_). Nada de TikTok/YouTube nestes.
- `upload_video` com `platforms: ["instagram"]`, `platformOptions: { instagramMediaType: "REELS",
  instagramShareToFeed: true }`, `scheduledDate` = **18h00 de hoje se ainda faltar > 1 h, senão 18h00 de amanhã**
  (`timezone: "America/Sao_Paulo"`). Antes, `list_scheduled`: se já houver um post da Bergvann às 18h00 nesse dia,
  use **18h30**.
- Capa no molde do canal (composição `Capa` + `scripts/thumb.py --art`, ver passo 8 do `CLAUDE.md`), com a planta/
  raiz/sintoma do tema registrado em `src/capa/subjects.ts` e a marca da Bergvann no rodapé:
  `--brand "BERGVANN"`. Suba com `create_media_upload` e passe em `instagramCoverUrl`.
- Legenda (caption), no tom da Bergvann (regras do dono de 04/12/2026):
  - Linha 1 = **título: 2 a 4 palavras fortes em MAIÚSCULAS** (ex.: "FÓSFORO PRESO NO SOLO").
  - Frase curta apresentando o conteúdo do vídeo + 1–3 linhas curtas com o problema e a solução.
  - **5 a 6 palavras-chave** relevantes (ex.: "fósforo, solo ácido, adubação, milho, raiz, bioinsumos").
  - "Seu Zé e o Doutor Gustavo são personagens; a agronomia é de verdade."
  - "⚠️ Consulte sempre o rótulo, a bula e um engenheiro agrônomo."
  - Pergunta para comentário ("Já viu isso na sua lavoura? Conta aqui 👇").
  - **No máximo 5 hashtags**: #Bergvann #agro #agronomia + 2 do tema (no Instagram não use #shorts).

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
