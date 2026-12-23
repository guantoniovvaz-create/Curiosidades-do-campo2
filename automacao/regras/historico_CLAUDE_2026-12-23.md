> **HISTÓRICO: não siga este arquivo.** É a cópia inteira do `CLAUDE.md` como estava em 23/12/2026, antes de ser enxugado. Serve só para
> consultar uma decisão antiga. O que vale hoje está no `CLAUDE.md` da raiz e em `automacao/regras/`.

# Curiosidades do campo — shorts 3D do Seu Zé e do Doutor Gustavo

Projeto Remotion + three.js que faz shorts verticais (1080x1920, 30 fps, **30 a 40 s**) no **modelo 2D aprovado pelo dono**:
bonecos 2D chapados (cartões virados para a câmera) dentro de um mundo 3D muito detalhado, câmera sempre andando,
closes grandes de rosto, narração rápida e **legenda palavra a palavra** (é a "dublagem" em português).
Medições do estilo: `ESTILO_2D.md`. Skill de apoio: `.claude/skills/desenho-animado`.

**NOME DO CANAL (decisão do dono, 15/12/2026): "ROÇA CLIPS"** (YouTube + TikTok do canal; a Bergvann no Instagram não muda).
A marca no rodapé das capas é "ROÇA CLIPS" (padrão de `scripts/thumb.py`); primeiro comentário termina com
"Siga o Roça Clips para mais curiosidades do campo." (nos causos: "Siga o Roça Clips para mais Causos do Zé.").

**"CAUSOS DO ZÉ" / "CONTOS ANTIGOS DO SEU ZÉ" FORA DO AR (dono, 22/12/2026: "Vamos tirar o tema causos do seu Zé do ar. Vamos
mudar o tema").** Não faça mais nenhum vídeo desse tema, nem use a fila `automacao/causos.md`, a tag #causosdoze ou o
"Siga o Roça Clips para mais Causos do Zé.". Os vídeos já publicados continuam no canal (não apagar). Ganha de tudo abaixo.
- **Formato novo das 20h45, EM PILOTO: "NESSE MUNDO"** (ideia do dono): o vídeo começa com as palavras "Nesse mundo…" e
  conta, como mistério, um causo/lenda que existe de verdade na boca do povo, **sem dizer de quem é**; só a última fala
  revela: "E aí? Você conhecia a história do Saci-Pererê?". Título, capa, hashtags, descrição e primeiro comentário também
  não podem entregar o nome antes da hora.
- **Reservado pelo dono: 20h45 de TODOS os dias, de 22/12/2026 até o piloto "Nesse mundo" ser aprovado e este aviso sair
  daqui. A rotina das 13h37 NÃO faz vídeo: registre "dia já ocupado" e encerre.**

**EQUIPE DE 5 AGENTES EM TODO CONTEÚDO (dono, 22/12/2026).** Primeiro pediu capa e revisor ("todo vez que for criar um
conteúdo, você vai usar um agente para a tumbler. Outro agente para revisar todo o conteúdo para ver se não tem falhas, não
pode passar nada!"); depois cenário, acabamento e personagens ("uma agente para fazer o design do cenário das animação, e
outro para fazer o refinamento do cenário… Mais um agente para fazer os personagens"), **"essa equipe eu quero para todos os
próximos vídeos"**. Vale para as 3 contas, a rotina automática e todo pedido avulso. O dono pediu os agentes: use a ferramenta
`Agent` (tipo `general-purpose`) mandando cada um ler e cumprir o seu arquivo. Ordem de trabalho:
0. **Quem conduz** fecha roteiro, fatos, voz e legenda, e escreve no `ROTEIRO.md` a lista de planos (segundo, o que a voz diz,
   o que aparece) e o **contrato**: que arquivo é de quem, nomes, medidas e posições. Dois agentes nunca mexem no mesmo arquivo.
1. **Cenário** → `automacao/agentes/cenario.md` e **Personagens** → `automacao/agentes/personagens.md`, ao mesmo tempo.
2. **Acabamento** → `automacao/agentes/acabamento.md`, depois que o cenário entregar.
3. **Capa** → `automacao/agentes/capa.md`, quando o roteiro estiver fechado (pode ser junto com o passo 1).
4. Quem conduz junta tudo (câmera, planos, som), tira os quadros de teste e chama o **Revisor** →
   `automacao/agentes/revisor.md`, sempre um agente novo, que não participou da produção:
   - **Rodada 1, antes do render** (roteiro, fatos, tema repetido e quadros de teste, incluindo o 1º quadro de cada cena):
     erro achado aqui custa minutos; depois do render custa horas.
   - **Rodada 2, com tudo pronto** (vídeo inteiro, legenda, som, capa e texto do post).
- **Post sem animação** (carrossel, arte): só capa/arte e revisor. **Se a sessão não tiver a ferramenta `Agent`**, faça você
  mesmo o papel de cada um, um por vez, cumprindo os arquivos, e avise no resumo.
- **Prazo**: não corte o revisor para ganhar tempo. Se apertar, encolha o acabamento; se ainda não der, atrase o post.
- **Nada é agendado sem "APROVADO" do revisor na rodada 2.** REPROVADO: conserte tudo o que ele apontou e chame um revisor
  novo. Se reprovar 3 vezes, **não agende**: deixe o horário vazio, registre o motivo e avise o dono. O revisor aprovar não
  substitui o ok do dono nos testes, pilotos e formatos novos, que continuam indo para ele antes de agendar.
- Confira você mesmo o que o revisor apontar antes de mexer, e conte no resumo ao dono o que ele achou e o que foi feito.
- Os agentes nunca publicam, agendam, cancelam nem apagam nada; isso é só de quem conduz o trabalho.
- **Tema repetido**: antes de escolher, compare com o `get_history` do Upload-Post, que é a lista de verdade (a fila do
  repositório pode estar atrasada). A borracha saiu duas vezes, em 16/12 e 21/12, por causa disso.

**REGRAS VIRAIS (pedido do dono, 15/12/2026, a partir do estudo `automacao/estudo_virais_2026-12-15.md`).
Valem em TODO vídeo dos dois horários e da série, e ganham de qualquer regra de duração/estrutura mais abaixo:**
1. **Duração 40–62 s** (alvo ~60 s, como o piloto aprovado "Manga com leite", 60,6 s; causo e episódio da série até
   ~65 s, só se for denso). Nossos vídeos de 38–63 s seguram 88–97%; os de 84–105 s caem para 46–49% e morrem com ~1 mil
   views. (Alterada pelo dono em 21/12/2026.)
   **TESTE DE DURAÇÃO 60–75 s (dono, 22/12/2026: "Pode testar vídeos de 60 a 75 s"), de 22/12/2026 a 04/01/2027, só no
   post das 20h45 (TikTok + YouTube):** se o DIA DO POST for **par**, o vídeo tem **60–75 s** (alvo ~68 s, ~185–215
   palavras); se for **ímpar**, fica na regra normal (40–62 s). O 12h10 e a Bergvann não entram no teste. O tempo a mais vai
   para história (uma escalada ou zombaria melhor), nunca para explicação: o corte a cada 1,5–2 s e o resto das regras
   continuam. Escreva "TESTE 60–75 s" ou "TESTE normal" na linha de `automacao/publicados.md`. Depois de 04/01, compare
   retenção e views dos dois grupos, mostre ao dono e só mude a regra fixa se ele decidir.
2. **Tema de massa**: mito ou fato do dia a dia que todo brasileiro já ouviu (ovo, leite, manga, galinha, porco, cachorro,
   vaca, cobra, mel, feijão, banana, café, chuva, lua). Nada de nome científico nem bicho/assunto de nicho no título.
3. **1º segundo = gancho paradoxal na voz, já com a ação na tela** (alterada pelo dono em 21/12/2026, no lugar da
   antiga "pergunta gigante escrita na tela"): o narrador abre com o fato absurdo numa frase ("Ele bebeu uma jarra
   inteira de manga com leite… e a vila inteira veio ver ele morrer.") e o 1º quadro já mostra a ação acontecendo.
   **Nada de texto gigante por cima da imagem**: o texto na tela fica só na legenda e em placas/letreiros que fazem
   parte do cenário (placa "MANGA COM LEITE MATA!", quadro-negro da padaria). A pergunta gigante fica só na capa.
   Nunca abrir com o narrador se apresentando ou "hoje eu vou contar".
4. **Corte a cada 1,5–2 s**; nenhum plano parado mais de 3 s (troca de ângulo, crash zoom, take de cara).
5. **Ciência em 1 frase + 1 imagem exagerada** (5–8 s no máximo). A FONTE vai só na descrição, nunca na voz.
6. **Regra de 3**: três escaladas (ex.: a vela → dez da noite → meia-noite), cada uma maior que a anterior, mostradas
   DENTRO da cena (relógio de parede, vela, calendário de folhinha na parede, gente chegando). Onomatopeia só no som,
   nunca escrita na tela. (Alterada pelo dono em 21/12/2026.)
7. **Fim no espetáculo**: o vídeo termina na última palavra do desfecho (a virada final em imagem grande), sem loop e
   sem "segue". (Alterada pelo dono em 21/12/2026; antes era fim em loop.)
8. **Sem CTA no meio parando a história**: no máximo um balãozinho de 1 s em cima da cena. "Segue/comenta" só no fim,
   numa frase que já faz parte da piada, ou no primeiro comentário.

**MODELO NOVO APROVADO (dono, 21/12/2026): piloto "Manga com leite"** — `src/videos/viralManga3` (composição
`ViralManga3`) + `audio_manga3/` + `episodios/piloto-manga3/ROTEIRO.md`. É o padrão de qualidade dos próximos vídeos:
- **História na fórmula dos vídeos de referência**: narrador único (Fish Audio "Voz 1", `85c87275502b4c86908117ae6832079e`,
  atempo 1.28), ~165–180 palavras em ~60 s, terceira pessoa. Gancho paradoxal → "Veja bem:" + contexto → aposta do Zé com
  o Tonho → escalada em três batidas (vela → dez da noite → meia-noite) com zombaria → "Então…" (virada) → segundo
  "Veja bem:" com o mecanismo numa comparação do dia a dia → desfecho com espetáculo, terminando na última palavra.
  Cada substantivo da narração aparece na tela no segundo em que é dito.
- **Cenários ricos e luz de cinema**: vários lugares por vídeo (quarto à noite com velas e relógio, quintal com estrelas,
  padaria de dia, flashback em sépia), cheios de detalhe (colcha de retalhos, cortina de chita, santinho, azulejo,
  prateleiras, bichos, figurantes), luz quente de vela/lampião contra noite azul, troca de luz noite → manhã.
- **Ações certas e sem atravessar cenário**: beber (jarra/copo/garrafa na mão e na boca), sentar, deitar na cama,
  entregar a corda da vaca de mão em mão; personagem nunca dentro de parede, cama ou móvel. Confira em quadros de teste
  antes do render completo.
- Personagens são os nossos (Zé, Tonho, vizinhos); nunca os do canal de referência.

**MODELO ATUAL DOS 3 CANAIS (dono, 22/12/2026: "Mude os estilos para os 3 canais. Insta, TikTok e YouTube"): piloto
"O Zé enterrou 30 moringas"** — `src/videos/viralMoringa` (composição `ViralMoringa`) + `audio_moringa/` +
`episodios/piloto-moringa/ROTEIRO.md`; estudo por trás em `automacao/estudo_metodo_viral.md`. Vale para o 12h10, o 20h45
(TikTok + YouTube) e o reel da Bergvann (Instagram), e ganha do "Manga com leite" e de tudo abaixo que disser outra coisa:
- **Formato "o doido que tinha razão"**: o Zé faz uma coisa que parece loucura (e é técnica de verdade), a vila ri, o
  Tonho aposta (o leitão com plaquinha "APOSTA"), três escaladas no calendário de folhinha (setembro → outubro → novembro),
  a virada, um corte que mostra o porquê por dentro (ex.: a terra cortada mostrando a água saindo pelo barro) com
  comparação do dia a dia, e o fim no espetáculo (a vila rendida, o Tonho entregando a aposta), ~59 s.
- **Visual**: mundo 3D de dia com luz de meio-dia, grade dourada só no amanhecer/noite, crash zoom nas viradas, 38 planos
  em ~60 s (corte a cada ~1,5 s), atores pisando dentro dos canteiros (nunca afundando nem flutuando), mergulhos em branco
  curtos para trocar de lugar, corte "raio-X" do chão sem fundo preto. Copie `horta.ts`, `set.ts` e `yard.ts`.
- **Som**: `audio_moringa/build.py` (baião, drone na seca, caixinha de música no corte, efeitos em cada ação, riser e
  stinger na virada, risada da vila), -14,5 LUFS, teto -1 dBFS. Voz: só o narrador "Voz 1" (atempo 1.28).
- **Bergvann**: mesmo formato; a "loucura" do Zé é a prática agronômica certa e o produto do catálogo entra como parte da
  solução em 1–2 falas, mantendo o fecho do rótulo + logo.

**ESTILO NOVO EM TODOS OS VÍDEOS (dono, 21/12/2026: "os próximos vídeos da agenda já desse jeito, para Insta, TikTok e
YouTube").** Vale para o 12h10 ("você sabia" e a série "A Fazenda do Zé"), para o 20h45 (Contos antigos do Seu Zé) e para
o reel da Bergvann no Instagram, e ganha de toda regra mais abaixo (e dos arquivos de `automacao/`) que disser outra coisa:
- **Copie o piloto aprovado** `src/videos/viralManga3` (cenários prontos para reaproveitar e ampliar: `set.ts` = casa por
  dentro com quarto, velas, relógio e oratório; `yard.ts` = quintal e vila à noite/dia, padaria, fazenda em sépia) e o
  som/voz de `audio_manga3/` (gen.py, align.py, assemble.py, caps.py, build.py). Pasta nova `src/videos/<slug>`.
- **Voz: só o narrador**, Fish Audio "Voz 1" `85c87275502b4c86908117ae6832079e` (atempo 1.28), ~165–180 palavras em
  ~15 falas, terceira pessoa. Zé, Tonho, Gustavo e os outros não falam com voz própria: atuam (boca e rosto pelo
  `mouth.json` só quando o narrador cita uma fala deles). As vozes N/Z/G antigas não são mais usadas nesses vídeos.
- **Roteiro na fórmula**: gancho paradoxal → "Veja bem:" + contexto com número → aposta/teimosia (Tonho) → três
  escaladas → zombaria → "Então…" (virada) → segundo "Veja bem:" (o porquê numa comparação do dia a dia; nos Contos,
  o que a história causou, sem lição de moral) → desfecho com espetáculo, terminando na última palavra.
- **Nada de texto por cima da imagem** além da legenda palavra a palavra: nada de pergunta gigante, onomatopeia escrita,
  plaquinha flutuante ou carimbo. Número e nome entram em objetos do cenário (placa, quadro-negro, calendário, rótulo).
- **Cenários ricos e luz de cinema, ações certas, ninguém atravessando nada**; quadros de teste de cada cena revisados
  antes do render completo (o piloto levou ~2 h de render para 60 s com `--gl=swangle`: comece o render cedo).
- **Por formato:** *você sabia* = o mito/fato de massa contado como a história do Zé; *A Fazenda do Zé* = a obra vira a
  aposta (o Tonho duvida), as 3 escaladas são os passos reais da construção feitos com as mãos na obra, na fazenda fixa
  de `src/videos/fazenda`; *Contos antigos* = a história real/lenda contada pelo narrador no lugar e na época dela
  (pode ter flashback em sépia), sem a moldura da varanda; *Bergvann* = o erro do Zé é o gancho, o produto do catálogo
  entra como saída da história em 1–2 falas, e o fim continua com "Consulte sempre o rótulo, a bula e um engenheiro
  agrônomo." + cartão curto da logo.
- **Capa** continua a capa 3D por IA com título gigante em forma de pergunta (a pergunta fica só na capa).

**Dois formatos por dia (pedido do dono, 07/12/2026):**
- **12h10 — explicativo**: molde curto com loop (30 a 40 s), tema de `automacao/ideias.md`. Modelos: joaninha e porco.
  **Decidido pelo dono (12/12/2026):** o post das 12h10 vai **alternar dia sim, dia não** entre o "você sabia" (este
  molde) e um formato novo **"como fazer"** (passo a passo: chiqueiro, galinheiro, horta…). O formato "como fazer" ainda
  NÃO existe: o dono vai mostrar um modelo. Até ele ser aprovado, a rotina das 7h37 segue só com o "você sabia".
  **Galinheiro V2 REPROVADO (13/12/2026):** o dono não gostou do esquema "o Zé vai errar tudo" + rebobinar a cada passo.
  Quer tema VIRAL que prenda (fato absurdo e verdadeiro, estilo dos reels de referência: "40 FRUTAS NUM PÉ?!",
  "LEITE NA ROÇA?!") e a animação no estilo novo (piloto `src/videos/causoCapim`). Não use mais o rebobinar.
  **MODELO NOVO APROVADO (13/12/2026):** o dono gostou da história e do modelo do piloto "CAPIM NO MILHO?!"
  (`src/videos/causoCapim` + `audio_capim_milho/` + `episodios/piloto-capim-milho/`, receita em `SCRIPT.md`): gancho com
  fato absurdo e verdadeiro, aposta com o vizinho Tonho, o teimoso perde, ciência com número e fonte, CTA engraçado no meio,
  piada no fim; cortes de 1–2 s, zoom macro, plaquinhas penduradas, calendário, botões, capa 3D por IA com título gigante.
  **Decidido pelo dono (13/12/2026): esse modelo passa a valer NOS DOIS HORÁRIOS.** 12h10 e 20h45 viram vídeos nesse estilo (**duração agora 40–62 s, ver REGRAS VIRAIS acima**) (história, animação, som e capa do piloto; copie `src/videos/causoCapim` e
  `audio_capim_milho/`): o 12h10 alterna dia sim, dia não "você sabia" e "como fazer" (passo a passo dentro da
  história, sem rebobinar), o 20h45 segue com os Causos do Zé. Isso substitui o "molde curto com loop" de 30–40 s e o
  conto de suspense onde as regras abaixo disserem outra coisa.
  **"COMO FAZER" SAI DA ROTINA (dono, 15/12/2026) → entra a série "A FAZENDA DO ZÉ"** no lugar dele, alternando dia
  sim, dia não com o "você sabia" no 12h10: uma área fixa da fazenda com a casa; a cada episódio o Zé (com o Doutor
  Gustavo, o Tonho dando palpite) constrói uma coisa nova ensinando o passo a passo de verdade (galinheiro, tanque de
  peixe, divisão de pasto, ordenha…), e tudo que já foi construído continua no cenário dos episódios seguintes. Regras e
  fila em `automacao/serie_fazenda.md`. **EP01 (galinheiro) APROVADO como modelo da série (15/12/2026)**: `src/videos/fazendaEp01` + `audio_fazenda01/`.
  A rotina só começa a alternar depois que o EP01 estiver publicado/agendado (ver o status no topo de `serie_fazenda.md`). A fila "COMO FAZER" (F01…) de `automacao/ideias.md` não é mais usada. A capa é a capa 3D por IA (vidIQ `image_generate`) +
  `scripts/thumb.py --art --ypos`, título gigante em forma de pergunta.
  **Causos do Zé = "CONTOS ANTIGOS DO SEU ZÉ" (pedido do dono, 13/12/2026):** histórias antigas que existem de verdade
  no mundo (fatos históricos de roça e lendas/fábulas tradicionais registradas), contadas pelo Zé em flashback, no modelo
  do capim. **Formato aprovado (15/12/2026): SÓ A HISTÓRIA, sem ensinamento e sem explicar o porquê** (modelo
  `src/videos/causoSapos` + `audio_sapos/`, varanda à noite + flashback sépia). Fila nova (H01…) e regras no topo de `automacao/causos.md`; a fila antiga (C01…) e os formatos "suspense",
  "teimoso" e "conto na varanda" abaixo ficam substituídos.
  **Reservado: 16/12/2026 12h10 = EP01 da "A Fazenda do Zé" (galinheiro, já agendado pelo dono). Nesse dia a rotina das
  7h37 NÃO faz vídeo: registre "dia já ocupado" e encerre. Em 17/12 o 12h10 é "você sabia" e daí alterna.**
  **Reservado: 13/12/2026 12h10 = piloto "CAPIM NO MILHO?!" (já agendado). Nesse dia a rotina das 7h37 NÃO faz vídeo:
  registre "dia já ocupado" e encerre.**
- **20h45 — "Causos do Zé"**: **conto de suspense** (pedido do dono, 11/12/2026): história da fazenda de **60 a 120 s**,
  tensa do começo ao fim (cena fria no momento mais tenso, escalada, vigília, revelação científica dentro da cena, fecho
  arrepiante ou piada seca); a curiosidade de verdade é a revelação do mistério. Tema de `automacao/causos.md` (agenda dia a dia: `automacao/agenda.md`); regras na seção
  "Causos do Zé" de `ESTILO_2D.md`; modelo de animação `src/videos/palha2d` (formato história).
  Cerca de 1 a cada 3 causos é um **"conto na varanda"**: o Zé conta a história (causo ou **lenda do folclore**,
  brasileiro ou de outros países) à noite na varanda para os netos Juca e Nina, os vizinhos ou o Doutor Gustavo,
  com flashback e a ciência de verdade por trás da lenda no "Veja só:" (regras em `ESTILO_2D.md` → "Conto na varanda").

**Episódio-modelo ATUAL (molde curto com loop, 05/12/2026):** `src/videos/joaninha2d/` ("Não mate esse bicho",
composição `Joaninha2D`) + `audio_joaninha/` + `episodios/03-joaninha/` — gancho em 2ª pessoa, dois ciclos
problema→solução, plaquinhas de ciência na tela, palavra-chave amarela na legenda e fim que emenda no começo.
Regras: seção "Molde curto com loop" de `ESTILO_2D.md`.
Episódio-modelo anterior (formato história longo, 04/12/2026): `src/videos/palha2d/` ("Por que o Seu Zé deixa a
palha no chão", composição `Palha2D`) + `audio_palha/` + `episodios/02-palhada/` — narrador conta uma história,
vários lugares, troca de luz (dia → tempestade à noite → manhã), figurantes, emotes, corte opaco no "Veja só:" e fim
na piada. Regras do formato: seção "Formato história" de `ESTILO_2D.md`.
Modelo anterior (Zé-pergunta/Gustavo-explica): `src/videos/vaca2d/` (`Vaca2D`) + `audio_vaca/`. Outro exemplo: `src/videos/campo2d/` (formigas, composição `Campo2D`) + `audio2d/`. O episódio 01 em 3D
(`src/videos/formigas/Formigas.tsx`) é antigo e só serve de referência histórica.

### Kit do mundo (reaproveite em todo episódio)
- `src/videos/formigas/props.ts`: casa de tábuas com varanda, celeiro, paiol, cerca de estacas, telha colonial,
  fardos, latões, baldes, lampião, sela, poço, carrinho, caixotes, barris, torrões.
- `src/videos/formigas/detail.ts`: árvores detalhadas (galhos, folhas pintadas, ipê florido), flores/mato/samambaia/
  folhas secas/gravetos/pedrinhas (`groundDetail`), madeira com veios (`grainTex`), milho, couve, cenoura.
- `src/videos/formigas/landscape.ts`: horizonte em camadas (lavouras, mata, morros, fazendas vizinhas, estrada,
  postes, serras, passarinhos). Nunca deixe o fundo vazio.
- `src/videos/formigas/animals.ts`: bichos 2D animados (galinha, pintinho, cachorro caramelo, gato, bem-te-vi,
  borboleta) — `new Zoo(parent, [...])` e `zoo.update(t, cam, tint)` todo quadro; ponha-os dentro do enquadramento.
- `src/videos/formigas/realism.ts`: sombras suaves (`softShadows(gl)`), luz de preenchimento, sombra de contato
  (`ao`), musgo, sujeira no telhado, feixes de luz com poeira, bebedouro com água, poças.
- `src/videos/pisa/toon.ts`: desenho dos bonecos (Zé: chapéu `straw`; Gustavo: boné `cap`). Para falar, alterne a
  expressão de base com a de fala que tem os MESMOS olhos (`smile`/`smile_talk`, `nervous`/`nervous_talk`,
  `angry`/`angry_talk`, `grin`/`happy_talk`) — olho trocando a cada sílaba parece piscar.
- Bicho principal do episódio: desenhe em 2D no mesmo traço (ver `src/videos/vaca2d/cow.ts`, com versão "raio-X").

## Personagens
- **Seu Zé**: dono da fazenda, chapéu de palha, bigode, camisa laranja, jeito caipira. É quem encontra o problema ou
  o mistério e fica bravo/assustado/curioso.
- **Doutor Gustavo**: engenheiro agrônomo de 30–45 anos que ajuda o Seu Zé na fazenda. Boné verde, polo cáqui, sem
  bigode e sem óculos (outfit `GUS` em `Campo2D.tsx`/`Vaca2D.tsx`). Explica com calma e conta curiosidades do mundo agrícola. O narrador
  e o Zé o chamam de "Doutor Gustavo". (O episódio 01 ainda foi feito com o antigo "Sr. Geraldo", que saiu do canal.)

## Rotina diária automática (quando a tarefa agendada pedir "faça o episódio de hoje")

O dono autorizou (03/12): gerar o episódio sozinho, commitar e dar push direto na branch `main` deste repositório, e
**publicar PÚBLICO, agendado, no TikTok e no YouTube**, todos os dias em dois horários fixos: **12h10 e 20h45** (pedido do dono, 09/12/2026; antes eram 12h30 e 19h30)
(horário de Brasília). A rotina roda às 7h37 (→ post das 12h10, **explicativo**) e às 13h37 (→ post das 20h45,
**Causos do Zé**). Nunca poste em outra conta/plataforma além das listadas aqui, nem fora desses dois horários.

**Quando a tarefa pedir "faça o Causos do Zé de hoje"** (rotina das 13h37), siga os mesmos passos abaixo com estas
trocas: tema = primeiro `[ ]` de `automacao/causos.md` que não esteja publicado nem agendado (use o
`episodios/causo-*/SCRIPT.md` "ROTEIRO PRONTO" quando houver); roteiro de **60 a 120 s (200 a 360 palavras em 18 a
30 falas)** no formato "Causos do Zé — conto de suspense" de `ESTILO_2D.md` (sem as batidas do molde curto e sem loop); animação a partir
de `src/videos/palha2d` (pasta `src/videos/causo<Slug>`, composição `Causo<Slug>`), com a plaquinha "CAUSOS DO ZÉ" no
1º segundo e meio; som a partir de `audio_palha/build.py`; capa com `--tag "CAUSOS DO ZÉ"`; título com `#causosdoze`
entre as no máximo 5 hashtags; primeiro comentário termina com "Siga para mais Causos do Zé."; `scheduledDate` =
20h45 (se já passou das 20h15, 20h45 do dia seguinte). Ao usar o último roteiro pronto de causo, escreva os 2
seguintes no mesmo formato. Registre em `automacao/publicados.md` com "Causos do Zé" no nome do episódio.
**Reservado pelo dono (11/12/2026), feitos fora da rotina e enviados ao dono antes de agendar: 11/12 20h45 = TESTE do
formato "teimoso que tinha razão" (`episodios/causo-16-coruja/`, C16); 12/12 20h45 = PILOTO do conto de suspense
(`episodios/causo-14-horta/`, C14). Nesses dois dias a rotina das 13h37 NÃO faz causo: registre "dia já ocupado" e encerre.**
Depois disso os Causos **alternam os dois sabores** (regras em `ESTILO_2D.md`): suspense (modelo `src/videos/causoHorta`)
e "teimoso que tinha razão" (modelo `src/videos/causoCoruja`, legenda em blocos de 1–2 palavras).

1. **Preparar a máquina** (container novo a cada execução):
   - `npm ci` (ou `npm install`) e `pip install scipy numpy pillow`
   - Render sem GPU: `--gl=swangle`, navegador
     `/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`,
     e `export REMOTION_TMP=$PWD/.rtmp TMPDIR=$PWD/.rtmp` (crie a pasta).
2. **Escolher a ideia**: a primeira `[ ]` de `automacao/ideias.md` que não esteja em `automacao/publicados.md`.
   Comece pela seção PRIORIDADE (temas virais V01–V12) e use o roteiro-base do tema em `automacao/roteiros.md`
   (gancho, história do Zé e do Gustavo, cenário e o fato a conferir).
   Pesquise o fato em fonte confiável (artigo científico, Embrapa, universidade, livro de referência). Se não
   confirmar, marque a ideia com `[descartada: motivo]` e pegue a próxima. Pode acrescentar ideias novas no fim.
3. **Roteiro — duração-alvo 30 a 40 s** (molde novo, 05/12/2026): português do Brasil → **100 a 135 palavras em
   9 a 13 falas curtas**, pausas ≤ 0,18 s. Se a voz montada ficar fora de 30–42 s, corte ou acrescente e gere de novo.
   **Molde curto com loop** (modelo `episodios/03-joaninha`): o narrador conduz; Zé e Gustavo têm 1–2 falas curtas
   cada. A câmera troca de plano a cada 1,5–3,5 s. Batidas:
   1. **Gancho em 2ª pessoa** (0–3 s): ameaça ou promessa para quem assiste ("Se você fizer X, sua roça Y."), com o
      assunto em close grande já no 1º quadro (o 1º quadro também serve de capa).
   2. **Problema 1** e o Zé erra (vai fazer o que parece certo e é errado).
   3. **Solução 1**: o Doutor Gustavo corrige e a curiosidade aparece EM AÇÃO na tela (contador, close, raio-X).
   4. **Falsa vitória** do Zé ("Ganhamos!") → narrador: **"Ainda não."** → **problema 2** (a reviravolta do tema).
   5. **"Veja só:"** — o Gustavo explica em 1–2 imagens, com comparação do dia a dia.
   6. **Dica prática** que o público leva para casa (1 frase).
   7. **Loop**: a última fala fica em aberto ("…lembra…" / "…porque…") e o último plano volta ao enquadramento do
      1º quadro, para o vídeo recomeçar no gancho e completar a frase. Sem "siga" nem pergunta na voz; a pergunta e
      o "Siga para mais curiosidades do campo." vão no texto do post e no primeiro comentário.
   Escolha 4–6 **plaquinhas** (2–4 palavras em MAIÚSCULAS, o número/fato-chave) e 6–10 **palavras-chave** da
   legenda (ficam amarelas). Adapte o roteiro-base de `automacao/roteiros.md` a essa estrutura.
   - **Roteiro pronto**: se o tema escolhido já tiver `episodios/<slug>/SCRIPT.md` marcado "ROTEIRO PRONTO" (a ideia
     aponta a pasta), use esse roteiro e o `lines.tsv` dele (plaquinhas, palavras-chave, cenário e capa já definidos):
     só confira os fatos de novo e ajuste a duração se precisar. Ao usar o último roteiro pronto, escreva os dos 2
     temas seguintes no mesmo formato, para a fila nunca ficar sem roteiro.
   - Só fatos verdadeiros; nada de número inventado. Escreva `episodios/<slug>/SCRIPT.md` com fatos + fontes + falas
     e `episodios/<slug>/lines.tsv` (id, speaker N/Z/G — G = Doutor Gustavo, texto). Tags `(excited)` no máximo em 2 falas.
4. **Vozes** (Fish Audio, `audio/gen.py` / `audio/asr.py` / `audio/assemble.py`; credencial já injetada pelo proxy):
   - N narrador `0ba1afd27db44eb2b4cb27fd331b93aa`, Z Seu Zé (caipira) `bafaf0466e80493f90b67c45ce8bbafc`,
     G Doutor Gustavo (calma e profissional, escolhida pelo dono) `d0a1020822f64d07905bd4f4cb37fba9`. Não troque as vozes.
   - Use `audio_vaca/gen.py` + `assemble.py` como modelo: atempo 1.18 (N) e 1.12 (Z, G), resample 48 kHz mono,
     cada fala a -18 LUFS, pausas de 0,10–0,18 s. Gere `captions.json` com as palavras do ROTEIRO nos tempos da
     transcrição (ver o passo no histórico de `audio_vaca`).
   - Confira a transcrição de cada fala contra o roteiro; regenere a fala que sair errada.
   - Episódio novo começa sem warp: não use `audio/warp.json`/`newToOld` (foi só um remendo do episódio 01); a linha do tempo da animação é a da voz.
5. **Animação (modelo 2D)**: copie `src/videos/joaninha2d` (molde curto: `SEGS` com câmera `glide`, `FLASH_T`,
   `TAGS`/`tagAt` + `TagCard` para as plaquinhas, `KEYWORDS` amarelas na legenda, palco macro para bicho pequeno,
   último plano voltando ao 1º quadro) para `src/videos/<slug>` e adapte; para luz que muda, chuva, figurantes e
   emotes extras, reaproveite de `src/videos/palha2d` (`LIGHTS`/`mixLight`, chuva/relâmpago, corte opaco): cenário novo do tema
   montado com o kit do mundo (sempre detalhado, com horizonte, bichos e luz de realismo), bonecos 2D do Zé e do
   Gustavo, bicho/objeto do tema desenhado em 2D, câmera contínua (`glide`) com closes grandes, flash só nas trocas
   de lugar, legenda palavra a palavra (Nunito Black, `public/fonts`). Registre a composição em `src/Root.tsx` e
   acrescente a pasta em `tsconfig.json`.
   Regras que o dono pediu e que valem para todo episódio:
   - Personagem mexendo em objeto (escada, enxada, martelo, pincel…) usa pose animada da ação, com pés/mãos no objeto e
     câmera de lado; nunca boneco parado ao lado do objeto (regras em `ESTILO_2D.md` → "Personagem mexendo em objeto").
   - Close de bicho pequeno: foco cravado no bicho (veja `antSubject`/`focusAt`) e desfoque baixo (`blurAt` 2–6).
   - Rosto nunca recebe sombra do chapéu/cabelo (`head.receiveShadow = false`); chapéu assentado na cabeça, cabelo em
     calota inteira escondida na copa (sem fresta nem "risca" entre cabelo e chapéu).
   - Lente: mantenha a linha que copia near/far da câmera para os `EffectPass` a cada quadro (`Formigas.tsx`).
     Sem ela, todo plano com câmera macro (near 0,02) sai inteiro desfocado.
   - Cenários no padrão aprovado: grama com manchas (`grassTex2`), nuvens, serra ao longe, campo de capim e flores
     (`meadow`, sempre deixando livres os caminhos dos personagens e dos bichos e a frente das câmeras), moitas, árvores
     cheias; subsolo com raízes e pedras. Confira em quadros de teste que nada tampa o assunto do plano.
   - Texto na tela: só a legenda da dublagem (palavra a palavra, palavras-chave em amarelo) e as plaquinhas de ciência
     do molde (`TagCard`, escondidas na capa com `thumb`); nada de copiar personagem de outra obra.
   - Revise com quadros de teste (`scripts/bridge-stills.mjs`, GL=swangle) antes do render completo.
6. **Som**: adapte `audio_joaninha/build.py` (molde curto: trilha que emenda no loop, sem batida final; trilha de baião original + efeitos sintetizados; música -26 LUFS com duck de
   -13 dB sob a fala, efeitos -30 LUFS, mix final -14,5 LUFS e teto -1 dBFS).
7. **Render + QA** (e depois o agente revisor, rodada 2 — ver "EQUIPE DE 5 AGENTES EM TODO CONTEÚDO" no topo): `npx remotion render src/index.ts <Comp> out/render/video.mp4 --codec h264 --crf 16 --gl=swangle
   --concurrency=4 --browser-executable=<chrome acima>` (≈2 h), junte o `audio/mix.wav` com ffmpeg (aac 192k,
   `-movflags +faststart`), rode `python3 scripts/short_qa.py <mp4> out/qa <shots.json>` e
   `python3 scripts/flicker_qa.py <mp4> out/qa` (chão/parede piscando, tremor quadro a quadro) e confira as folhas de
   quadros. Não poste vídeo com quadro preto/congelado, buraco de silêncio ou fala errada.
8. **Subir no Upload-Post** (perfil `default`):
   - `create_media_upload` → PUT do mp4 → `complete_media_upload` → `upload_video` com `platforms: ["tiktok","youtube"]`,
     `scheduledDate` = o **próximo horário de post livre** (fuso `America/Sao_Paulo`, passe `timezone`): se agora for
     antes das 11h40 → 12h10 de hoje; se antes das 20h15 → 20h45 de hoje; senão → 12h10 de amanhã. Antes de agendar,
     confira com `list_scheduled` que esse horário ainda não tem vídeo deste canal; se tiver, use o horário seguinte.
     Se o vídeo ficar pronto depois do horário (atraso), agende para daqui a 15 min e avise no resumo.
     `platformOptions: { tiktokPostMode: "DIRECT_POST", tiktokPrivacyLevel: "PUBLIC_TO_EVERYONE", youtubePrivacyStatus: "public", tiktokIsAiGenerated: true,
     youtubeContainsSyntheticMedia: true, youtubeSelfDeclaredMadeForKids: false, youtubeDefaultLanguage: "pt-BR",
     youtubeDefaultAudioLanguage: "pt-BR" }`.
   - **CAPA 3D POR IA — vale para as 3 contas (pedido do dono, 13/12/2026; modelo: capa do piloto "CAPIM NO MILHO?!",
     `out/capim/thumb.jpg`)**: 12h10, 20h45 (TikTok + YouTube) e o reel da Bergvann (Instagram) usam esta capa; o
     molde `Capa` abaixo só fica de reserva se a geração falhar.
     1. `vidiq_image_generate` (1 imagem, retrato 9:16) com um prompt em inglês neste padrão (o do piloto):
        "Vertical 3D cartoon render, Pixar-like but simple, bright saturated colors. <lugar e hora do tema>. Left: an old
        farmer with a thick dark mustache, straw hat, orange button shirt, <fazendo a coisa absurda do gancho>, confident
        grin. Right: <o outro personagem: o vizinho Tonho — chubby, red cap, blue button shirt, mustache — ou o Doutor
        Gustavo — no mustache, no glasses, green cap, khaki polo>, huge round eyes, jaw dropped in shock, pointing at
        <o assunto>. Big expressive eyes, round heads, soft lighting, <fundo detalhado do tema>. Characters in the upper
        two thirds; leave the lower third of the image as simple <chão do tema> with no important details. No text, no
        letters, no logos." Nos contos antigos, troque o fundo pelo lugar e época da história (o Zé pode aparecer com
        os personagens dela). Na Bergvann, Zé e Gustavo com a planta/sintoma do tema (sem desenhar embalagem nem texto).
     2. Baixe a imagem, redimensione para 1080x1920 e rode
        `python3 scripts/thumb.py --img <arte_1080.jpg> --art --text "LINHA 1|LINHA 2?!" --ypos 0.53 --out out/thumb.jpg`
        (Bergvann: + `--brand "BERGVANN"`). Título gigante de 2 a 4 palavras em forma de PERGUNTA ("CAPIM NO|MILHO?!").
     **VARIAR SEMPRE (pedido do dono, 14/12/2026):** o prompt acima é só a base; nunca repita a capa anterior. A cada
     vídeo troque: o **cenário** (lugar, hora do dia, clima, estação, época da história); as **emoções e fisionomias**
     (espanto, gargalhada, raiva, medo, desconfiança, orgulho, choro de rir, cara de nojo, olhar de esperto…); **quem
     aparece** (Zé, Tonho, Gustavo, netos, bichos, personagens da história/lenda — 1, 2 ou 3 pessoas) e a **composição**
     (close de rosto, corpo inteiro, de baixo pra cima, um na frente e outro ao fundo, o assunto gigante em primeiro plano).
     Antes de gerar, leia as 5 últimas linhas de `automacao/capas.md` e escolha combinações diferentes; depois acrescente
     uma linha (data, conta, título, cenário, quem, emoções, composição).
     3. Olhe a capa antes de usar: rostos inteiros, título sem cobrir rosto, nada de letra torta gerada pela IA.
        Se ficar ruim, gere de novo uma vez; se ainda falhar, use o molde `Capa` abaixo.
     4. Suba o jpg (`create_media_upload` → PUT → `complete_media_upload`) por ÚLTIMO, logo antes do `upload_video`,
        e passe o `media_url` em `youtubeThumbnailUrl` + `tiktokCoverImageUrl` (Bergvann: `instagramCoverUrl`).
   - **Melhorias pedidas pelo dono (pedido de 13/12/2026):** toda vez que o dono pedir uma mudança num vídeo, faça a
     mudança e PERGUNTE se é para salvar como regra para os próximos vídeos; só grave aqui (ou no arquivo de regras da
     conta) o que ele disser que é para salvar.
   - **Capa (thumbnail) RESERVA: molde antigo** (pedido do dono, 05/12/2026 — modelo: capa da joaninha): cartaz desenhado,
     não um quadro do vídeo. Composição `Capa` (`src/capa/Capa.tsx`): fundo de cor chapada com raios (`bg`:
     amarelo, vermelho, azul, verde ou roxo — alterne a cor a cada vídeo), o **bicho/objeto do tema bem grande** dentro
     de um círculo vermelho e o **Zé (ou o Gustavo) em close com emoção forte** (`expr`: `shock`, `angry`, `laugh`…)
     olhando para ele. Registre o desenho do assunto do episódio em `src/capa/subjects.ts` (o mesmo desenho 2D do
     vídeo, num canvas 512x512 com o "pé" em y = 500; use `flip: true` para a cabeça do bicho ficar à esquerda, longe
     do personagem). Passos:
     `npx remotion still src/index.ts Capa out/capa_art.png --props='{"subject":"<chave>","who":"ze","expr":"shock","bg":"amarelo","flip":true}' --gl=swangle --browser-executable=<chrome>`
     e `python3 scripts/thumb.py --img out/capa_art.png --art --text "LINHA 1|LINHA 2" --tag "VOCÊ SABIA?" --out out/thumb.jpg`
     (2 a 4 palavras em MAIÚSCULAS, a 2ª linha amarela, um título diferente da legenda; a marca "ROÇA CLIPS" entra sozinha no rodapé). Olhe a capa antes de usar: assunto inteiro e nítido, rosto inteiro, nada por
     cima do título. Suba o jpg com `create_media_upload` → PUT → `complete_media_upload` e passe o `media_url` em
     `youtubeThumbnailUrl` e em `tiktokCoverImageUrl` (a conta TikTok tem `cover_image`). Se a plataforma recusar a
     capa, o post segue e você registra o aviso.
   - **Título** (pedido do dono): **2 a 4 palavras fortes e relevantes, TODAS EM MAIÚSCULAS**, seguidas de **no
     máximo 5 hashtags**, sendo uma delas **#shorts** (no TikTok troque #shorts por #aprendanotiktok). Ex.:
     "PALHA SALVA A ROÇA #shorts #plantiodireto #erosao #agro #curiosidades". Sem #fyp/#viral.
   - **Descrição**: começa com **uma frase curta apresentando o conteúdo do vídeo**; depois **5 a 6 palavras-chave
     relevantes** (separadas por vírgula); depois "Seu Zé e o Doutor Gustavo são personagens; a ciência é de verdade."
     e "Fonte: ...". Ex.: "Por que deixar a palha no chão segura a terra na chuva forte. Palavras-chave: palhada,
     plantio direto, erosão do solo, chuva, conservação do solo, roça." No TikTok, `tiktokTitle` = título +
     descrição (as mesmas no máximo 5 hashtags).
   - **Tags** (`youtubeTags`): 10–15 termos do tema do vídeo primeiro (ex.: palhada, plantio direto, erosão, chuva
     forte, solo), depois os do nicho (roça, fazenda, agro, curiosidades, você sabia, ciência, desenho animado).
   - **Primeiro comentário** (`firstComment`): a pergunta que puxa conversa + "Siga o Roça Clips para mais curiosidades do campo."
   - Antes de subir, confira no vídeo final que a **legenda palavra a palavra** (dublagem) aparece do começo ao fim,
     sem palavra faltando nem atrasada.
   - Acompanhe com `get_status` até concluir. Se falhar, registre o erro; não repita o upload em loop.
9. **Registrar e salvar**: marque a ideia `[x]`, acrescente a linha em `automacao/publicados.md` (data, episódio,
   pasta, duração, request_id, status), `git add` (código, roteiro, lines.tsv; nada de `.wav`/`out/`), commit e
   `git push origin main`.
10. **Avisar o dono** com uma notificação curta: tema, duração e o horário em que o post vai ao ar (12h10 ou 20h45),
    público no TikTok e no YouTube.

Se algo travar de vez (crédito da Fish Audio, Upload-Post fora, render quebrando), não invente: registre em
`automacao/publicados.md` com status `falhou: motivo`, faça push e avise o dono.

## Reels da Bergvann (quando a tarefa agendada pedir "faça o reel da Bergvann de hoje")

O dono autorizou (03/12): **1 reel por dia, público, no Instagram @bergvann_**, às **18h30** de Brasília (pedido do dono, 08/12;
19h00 se já houver post da Bergvann às 18h30 naquele dia). A rotina roda às 22h37 e agenda para as 18h30 do dia seguinte.
Só Instagram nesses reels; nunca TikTok/YouTube nem outra conta.
**Novo foco (08/12/2026): só reels, nada de post de foto/carrossel no feed.** Temas: doenças da lavoura por cultura,
tipos de aplicação, tipos de bico, manejo e cuidados com a cultura, e produtos do catálogo Bergvann que podem ajudar
(`automacao/bergvann/catalogo.md` + páginas em `automacao/bergvann/catalogo_paginas/`). Regras em
`automacao/bergvann/roteiros.md` → "Novo foco" e "Produto no reel". A rotina das 22h37 é a mesma tarefa agendada dos
shorts (ela tem o Upload-Post); quando roda depois das 20h00, faz o reel da Bergvann.

- **Antes de começar**: confira `list_scheduled` e `automacao/bergvann/publicados.md`. Se o dia do post já tiver reel da
  Bergvann agendado ou reservado (pedido avulso do dono), **não faça outro**: registre "dia já ocupado" e encerre.
  Reservado pelo dono: **09/12/2026 18h30 → reel do SIGNUM** (feito fora da rotina); **10/12/2026 18h30 → reel do NETURE** (P01, aprovado 09/12).
- Tema: primeiro `[ ]` de `automacao/bergvann/ideias.md` que não esteja em `automacao/bergvann/publicados.md`.
  **Rodízio (pedido do dono, 09/12/2026): alterne 1 dia produto (seção PRIORIDADE, P02…) e 1 dia tema da fila programada
  (B03…: doença, aplicação/bico, manejo, plantio, defensivo)** — se o último reel em `publicados.md` foi produto, faça um
  tema B; se foi tema B, faça produto. Regra completa no topo de `ideias.md`.
  **Fila PRIORIDADE (09/12/2026)**: um reel por produto pedido pelo dono, roteiros em
  `automacao/bergvann/roteiros_produtos.md`, com a **embalagem do produto desenhada em 2D** (o Gustavo mostra para o Zé e o
  Zé usa) a partir da foto do dono em `public/bergvann/produtos/`.
  Fatos, registro, alvos e números com fonte de cada produto: `automacao/bergvann/pesquisa_produtos.md` (use só o que
  estiver marcado ✅; ⚠️ = dado do fabricante; ❌ = não usar).
- Regras de conteúdo, estrutura, visual e legenda do post: `automacao/bergvann/roteiros.md`.
- Capa, título, descrição e tags: mesmas regras do passo 8 da rotina diária (**capa 3D por IA** + `scripts/thumb.py
  --art --ypos 0.53 --brand "BERGVANN"` em `instagramCoverUrl`; título de 2–4 palavras em MAIÚSCULAS com no máximo 5 hashtags — no Instagram sem #shorts;
  descrição com frase curta + 5–6 palavras-chave).
- **REGRAS VIRAIS TAMBÉM NA BERGVANN (pedido do dono, 17/12/2026)**: 45–60 s, pergunta gigante no 1º segundo, corte a
  cada 1,5–2 s, regra de 3 com contador e onomatopeia, mecanismo em 1 frase + imagem exagerada, sem CTA no meio, regra
  prática que emenda no gancho antes do fecho do rótulo e da logo curta, hashtags #Bergvann + assunto + cultura + #agro +
  #vocesabia. Detalhes no topo de `automacao/bergvann/roteiros.md` ("REGRAS VIRAIS NA BERGVANN"); valem por cima do
  "60 a 90 s" logo abaixo.
- **Modelo aprovado pelo dono (08/12/2026): o reel da inoculação V2** — `src/videos/bergvann` (composição `BergvannInoculacao`)
  + `audio_bergvann_inoc2/` + `episodios/bergvann-inoculacao/ROTEIRO_V2.md`. Formato: **causo do Zé de 60 a 90 s na linha
  @arquivoagro** (o Zé erra de um jeito concreto → o Gustavo explica o mecanismo no quadro "raio-X" com comparação do dia a
  dia → Zé: "alguém mediu?" → número de fonte confiável → produto do catálogo como saída → piada de fecho na safra
  seguinte → regra prática + pergunta para comentar → fecho do rótulo → logo). Detalhes em `automacao/bergvann/roteiros.md`
  → "Linha editorial NOVA". **Boca pelo volume da voz**: `assemble.py` grava `mouth.json` (RMS por quadro de cada fala) e a
  boca abre/fecha junto com o som; mantenha isso em todo reel.
- Produção: os mesmos passos 1, 3–7 da rotina diária acima (mesmo modelo 2D, mesmas vozes, legenda palavra a palavra, QA),
  mas copiando o modelo acima em vez do molde curto, com pasta `episodios/bergvann-<slug>/` e composição `Bergvann<Slug>`.
  Texto do quadro raio-X nunca na faixa da legenda (terço de baixo do quadro).
- Fecho obrigatório na voz do narrador: "Consulte sempre o rótulo, a bula e um engenheiro agrônomo."
- Fim do reel: ~2 s de cartão com a logo da Bergvann (`public/bergvann/logo.png`) — modelo `src/videos/bergvann`.
- Post: `upload_video` com `platforms: ["instagram"]`, `instagramMediaType: "REELS"`, `instagramShareToFeed: true`,
  `timezone: "America/Sao_Paulo"`; acompanhe com `get_status`.
- Registro: marque `[x]` em `automacao/bergvann/ideias.md`, linha em `automacao/bergvann/publicados.md`, commit e
  push na `main`, e avise o dono (tema, duração, horário).
