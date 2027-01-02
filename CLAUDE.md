# Roça Clips e Bergvann — shorts animados do Seu Zé e do Doutor Gustavo

Projeto Remotion + three.js que faz shorts verticais (1080x1920, 30 fps): bonecos 2D chapados (cartões virados para a câmera) dentro de
um mundo 3D muito detalhado, câmera sempre andando, closes de rosto, narração rápida e **legenda palavra a palavra**.
Este arquivo tem só o que vale em todo vídeo. O detalhe fica em arquivos à parte: **abra o que a tarefa pedir, não todos.**

| Quando | Leia |
|---|---|
| Produzir um vídeo (preparo, voz, animação, som, render, QA, registro) | `automacao/regras/producao.md` (passos 1–7, 9 e 10) |
| Fazer capa, texto do post e entregar ao dono | `automacao/regras/publicar.md` (é o "passo 8", com a CAPA 3D POR IA) |
| Reel da Bergvann | `automacao/regras/bergvann.md` + `automacao/bergvann/roteiros.md` |
| Série "A Fazenda do Zé" | `automacao/serie_fazenda.md` |
| "Nesse mundo" (20h45): receita e fila | `automacao/nesse_mundo.md` |
| **Posts de 24 e 25/12/2026 (Natal)** | `automacao/natal_2026.md` |
| **Vídeo longo do YouTube (deitado, 8–10 min)** | `automacao/video_longo.md` |
| **Roteiros aprovados da semana (molde da carpa)** | `automacao/semana_2027-01-02.md` + `automacao/molde_curto_12h10.md` |
| Comédia da roça (piloto C1 em 29/12, 20h45; C2 e C3 guardadas) | `automacao/comedia_roca.md` |
| **Escolher tema e fazer variações do vídeo campeão** | `automacao/metodo_outlier.md` |
| Escolher tema do "você sabia" | `automacao/ideias.md` (REGRA DE ESCOLHA DE TEMA e fila MITOS DE MASSA) |
| **Canal Planeta Sem Noção (outro canal do dono; estilo padrão 2D desenhado)** | `automacao/canais_novos.md` |
| **Conversa nova: o que estava em andamento** | `automacao/passagem_conversa.md` |
| Papel de cada agente | `automacao/agentes/{produtor,capa,revisor}.md` (os outros três viraram consulta do produtor) |
| Pose de ação, medidas do traço | `ESTILO_2D.md` (os formatos antigos dele não valem mais) |
| Estudo por trás do modelo | `automacao/estudo_metodo_viral.md` |
| Instalar ou copiar skill/plugin de fora | `scripts/examina_skill.sh <pasta>` antes, e `automacao/pesquisa_skills_2026-12-23.md` (o que já foi olhado) |
| Decisão antiga, só para consulta | `automacao/regras/historico_CLAUDE_2026-12-23.md` |

**Este arquivo ganha de qualquer outro do repositório que disser diferente.** Nos arquivos de `automacao/`, o bloco "ESTILO NOVO" do topo
ganha do resto do arquivo.

## Decisões do dono em vigor
- **NADA DE POST AUTOMÁTICO: O DONO POSTA À MÃO NAS 3 CONTAS (27/12/2026, dito duas vezes: "Começa a me enviar aqui os vídeos e eu vou postar
  manualmente" e "você vai tirar os post automático do agendamento, você vai criar o vídeo e eu vou postar manual! Nas 3 contas você tem que mandar o
  conteúdo aqui").** Vale até ele dizer o contrário e ganha de tudo que falar em agendar ou publicar, em qualquer arquivo ou tarefa. **Não chame `upload_video` nem agende nada.** Vídeo pronto = mandar na conversa
  com ele: vídeo 1080p, capa e texto do post (`automacao/regras/publicar.md`, "Entregar ao dono"). Vídeo postado à mão não aparece no
  `get_history`: a lista de temas já usados passa a ser `get_history` **mais** `automacao/publicados.md` e `automacao/bergvann/publicados.md`.
- **NOME DO CANAL (15/12/2026): "ROÇA CLIPS"** (YouTube + TikTok). A Bergvann (Instagram) não muda. Marca no rodapé das capas:
  "ROÇA CLIPS". Primeiro comentário termina com "Siga o Roça Clips para mais curiosidades do campo.".
- **"CAUSOS DO ZÉ" / "CONTOS ANTIGOS DO SEU ZÉ" FORA DO AR (22/12/2026: "Vamos tirar o tema causos do seu Zé do ar").** Não faça mais
  vídeo desse tema nem use a fila `automacao/causos.md`, a tag #causosdoze ou o "Siga… para mais Causos do Zé". Os já publicados ficam.
- **UM CONTEÚDO DIFERENTE PARA CADA CANAL (dono, 28/12/2026, fim da tarde: "vamos ter que criar um vídeo para o TikTok com mais de 1min para buscar a
  monetização", "No YouTube o estilo que já estamos fazendo", "vão ser dois conteúdo diferente para se criar uma para cada canal"; Insta parado "até restaurar
  o limite"):** ganha do que vier abaixo dizendo "TikTok + YouTube" para o mesmo vídeo.
  - **YouTube**: 1 por dia, semana da carpa (molde curto).
  - **TikTok**: vídeo próprio, **sempre com mais de 1 minuto: 62 a 75 s no arquivo final** (nunca 60 s cravados), história completa, sem fim em loop, conteúdo
    original e sem propaganda. **Folclore fora** (dono, 28/12: "os vídeos do
    folclore estão flopando"). **APROVADO** (dono, 28/12: "Vamos seguir esses modelos um para cada dia"):
    1 por dia a partir de 02/01, roteiros T1–T7 em `automacao/tiktok_1min.md`, entregue junto com o do YouTube. YouTube e TikTok nunca com o mesmo vídeo.
  - **Instagram (Bergvann)**: volta em 01/01, depois da renovação.
  - **29/12/2026 (dono, 28/12: "solta os vídeos amanhã, o do YouTube e do TikTok")**: YouTube = milho; TikTok = T1 "O velho e a chuva", só se couber
    no limite depois do milho (até 97% da semana). Não coube: T1 fica para 02/01 e o milho vai também no TikTok nesse dia. Ganha das linhas abaixo.
  - **O que é igual e o que muda (dono, 28/12: "muda o tempo do vídeo e a história, desfecho e modelo, mas segue mesma animação e até mesmos personagem
    se preferir, pode criar outros tbm, mas o nome do canal é o tema são os mesmo")**: IGUAL nos dois = animação 3D, nome Roça Clips e tema de roça.
    MUDA = duração, história, desfecho e modelo de roteiro. Zé, Tonho e os cenários podem ser reaproveitados; personagem novo (nosso) é permitido.
  - **Ritmo a partir de 02/01**: 22h37 faz o do TikTok de amanhã; 3h37 faz o do YouTube de hoje; 12h37 entrega os dois juntos. Reel da Bergvann (volta
    em 01/01) e vídeo longo só depois dos dois, se o limite deixar: 3 por dia não cabem no gasto medido até hoje. Até 01/01 só sai vídeo do canal
    (milho em 29/12, TikTok + YouTube, e o que couber no limite). Se este item bater com outra linha deste arquivo, vale este.
  - Situação do TikTok em 28/12: 82 seguidores e 16,4 mil views em 30 dias. O programa de recompensas pede, segundo sites de fora, 10 mil seguidores
    e 100 mil views em 30 dias. Regra sobre vídeo feito com IA: as fontes se contradizem; conferir no TikTok Studio.
- **2 VÍDEOS CURTOS POR DIA, A PARTIR DE 01/01/2027:** 1 do canal às **20h45** (TikTok + YouTube) e 1 reel da Bergvann às **18h30** (Instagram). O post das
  12h10 acabou (dono, 28/12: "deixar só 2 vídeos mesmo"). **Até a renovação do limite (01/01, 11h) não tem reel da Bergvann**, só o do canal (dono, 28/12:
  "Vamos tirar o vídeos programando para o insta e deixamos o do short só" e, logo depois, "O vídeo do insta volta no dia 1 quando renovar o limite
  semanal"). Em 01/01 o reel (P09, Nuello Azo) começa às 11h07; não ficou pronto até as 17h: avise o dono e ele fica para 02/01, 18h30.
- **SEMANA DA CARPA, 7 VÍDEOS (dono, 28/12/2026: "os roteiros para o próximos dias está okey"):** o vídeo do canal sai de `automacao/semana_2027-01-02.md`,
  na "ORDEM NOVA" do fim daquele arquivo, no **MOLDE CURTO** (35 a 42 s, fim que emenda no começo; ganha das REGRAS VIRAIS 1, 6 e 7 e do teste de duração). Roteiro já
  aprovado: só ajuste o que a conferência de fato ou a voz exigir. O "Nesse mundo" está PARADO (dono, 28/12: folclore flopando) e não volta sem ordem dele.
  **Sobrou limite, adianta a agenda** (dono, 28/12: "Se sobrar os limite a gente adianta a a agenda"): depois de cada vídeo entregue até 01/01, com a
  semana em 90% ou menos, faça o próximo roteiro da fila para o dia seguinte (30/12 arroz, 31/12 ímã…), e a fila anda.
- **[PARADO em 28/12/2026: folclore flopando; não produzir sem ordem do dono] 20h45 = "NESSE MUNDO" (aprovado em 23/12/2026).** Era todo dia, no TikTok e no YouTube: o vídeo começa com "Nesse
  mundo…" e conta, como mistério, uma lenda que existe de verdade na boca do povo, **sem dizer de quem é**; só a última fala revela: "E aí?
  Você conhecia a história do Saci-Pererê?". Título, capa, hashtags, descrição, tags e primeiro comentário também não entregam o nome.
  Receita e fila em `automacao/nesse_mundo.md`; modelo `src/videos/mundoSaci` + `audio_saci/`. A rotina das 3h37 faz um por dia.
- **ENTREGA ENTRE 12h30 E 17h, TODO DIA (dono, 28/12/2026: "vale para todos os dias, quero que você me entregue entre 12:30 e 17h o prazo de
  entrega dos vídeos, e são 2 vídeos"):** os vídeos do dia chegam ao dono nessa janela. A hora do post não muda (18h30 e 20h45). Ficou pronto
  antes das 12h30: guarde e entregue às 12h30. Vai passar das 17h: avise antes, dizendo o que falta.
- **SHORTS PRIMEIRO, VÍDEO LONGO DEPOIS (dono, 28/12/2026: "cria os shorts na primeiras horas já deixa os dois prontos, aí o tempo restante
  trabalha no vídeo mais longo"):** os 2 vídeos do dia são feitos na madrugada; das 12h37 às 20h, uma etapa do vídeo longo. O longo nunca atrasa os
  Shorts. Divisão e etapas em `automacao/video_longo.md`.
- **29/12/2026, 20h45 = PILOTO DA COMÉDIA, C1 "QUEM COMEU O MILHO?!" (dono, 28/12: "Vamos com o milho"),** no lugar do "Nesse mundo" só nesse
  dia. Receita e exceções em `automacao/comedia_roca.md`. Depois vem a semana da carpa.
- **PAUSA ENCERRADA em 01/01/2027, 11h07:** o limite da semana renovou (0%). Voltam os vídeos do dia (TikTok + YouTube, a partir de 02/01) e o reel da
  Bergvann (01/01). O vídeo longo segue parado até o dono decidir (ver `automacao/video_longo.md`).
- **SEM DESFOQUE DE FUNDO nos vídeos novos (dono, 28/12/2026):** metade do tempo de render. Já está no código (`src/videos/pisa/desfoque.ts`).
- **27/12/2026: os posts das 12h10 (carpas) e das 18h30 (drone, Bergvann) já foram entregues ao dono.** Não faça outro para esses horários.
- **NATAL, 24 e 25/12/2026 (dono, 23/12: "para o conteúdo de amanhã 24 e do dia 25, busque por história de natal, para todos os canais"):**
  os posts das 12h10, 18h30 (Bergvann) e 20h45 desses dois dias saem de `automacao/natal_2026.md`, que tem a história, o rascunho e as fontes
  de cada um e **fura todas as filas**. Vale também para a rotina das 22h37 de 23 e de 24/12. No dia 26 tudo volta ao normal.
- **JEITO DE PRODUZIR FIXO (23/12/2026: "Vamos seguir agora tudo que acrescentamos para os próximos vídeos"):** vale em todo vídeo, das 3
  contas e da rotina: conferência do roteiro antes de gravar, render com `scripts/render_paralelo.sh`, junção com
  `scripts/junta_trechos.py`, os 4 exames (com `movimento_qa.py`) e agente da capa no modelo mais barato. Se o texto da tarefa agendada
  citar o jeito antigo (render de ~2 h, contos antigos, "passo 8"), vale o que está aqui e em `automacao/regras/`.
- **Testes, pilotos e formatos novos vão para o dono como teste**, sempre, antes de virar vídeo de verdade. Aprovação do revisor não substitui o ok do dono.
- **Mudança que o dono pedir num vídeo**: faça e PERGUNTE se é para salvar como regra. Só grave o que ele disser que é para salvar.

## EQUIPE DE 3 AGENTES (dono, 28/12/2026: "valso tirar o desfoque e ver quais agentes da para tirar"; antes eram 5)
Vale para as 3 contas, a rotina e todo pedido avulso, e **ganha de qualquer texto que ainda fale em 5 agentes**. Os papéis estão em `.claude/agents/`; se
o tipo não aparecer na sessão, use `general-purpose` e mande ler o arquivo de `automacao/agentes/`.
1. **Produtor** (`produtor.md`): um agente novo por vídeo curto, ou por etapa do vídeo longo. Faz do roteiro ao render. Cenário, personagens e
   acabamento **saíram como agentes**: viraram conferência dele.
2. **Capa** (`capa.md`), com `model: "sonnet"`, quando o roteiro estiver fechado.
3. **Revisor** (`revisor.md`), agente novo, **uma vez, com tudo pronto** (vídeo inteiro, legenda, som, capa, texto). A rodada 1, antes do render,
   é feita pelo produtor.
- **Nada é entregue sem "APROVADO".** REPROVADO: o mesmo produtor conserta só o que foi apontado e o **mesmo revisor** (`SendMessage`) confere só os
  trechos mexidos. Reprovou 3 vezes: conte os defeitos ao dono e pergunte se ele quer o vídeo assim mesmo.
- **Quem conduz quase não trabalha na conversa principal**: ela é comprida e é relida inteira a cada passo. Chame o agente, espere, entregue.
- Os agentes nunca publicam, agendam, cancelam nem apagam nada. Post sem animação: só capa/arte e revisor.

## LIMITE DE USO DA CONTA (medido em 28/12/2026)
- Do jeito antigo, cada vídeo gastava perto de 16% da semana. Para caberem 14 curtos e o longo, a meta é **até 5% por curto**.
- Para ver o uso: `list_events` desta própria sessão, `kinds: ["rate_limit_event"]`, limite 100; o valor é `seven_day.utilization`. Se não vier nenhum,
  escreva "uso não medido"; não invente. Anote antes e depois de cada vídeo em `automacao/uso_limite.md`.
- **Semana em 70% ou mais: o vídeo longo espera a renovação. Em 90% ou mais: faça só o vídeo do canal e avise o dono.**

## REGRAS VIRAIS (dono, 15/12/2026; alteradas em 21 e 22/12)
1. **Duração 40–62 s** (alvo ~60 s; episódio da série até ~65 s se for denso). Nossos vídeos de 38–63 s seguram 88–97%; os de 84–105 s caem
   para 46–49%. **Exceção: 12h10 de 26/12/2026 a 04/01/2027 = 35–42 s (MOLDE CURTO).** **TESTE DE DURAÇÃO, de 22/12/2026 a 04/01/2027, só no post das 20h45:** DIA DO POST **par** = 60–75 s (alvo ~68 s,
   ~185–215 palavras); **ímpar** = 40–62 s. O tempo a mais vai para história, nunca para explicação. Escreva "TESTE 60–75 s" ou "TESTE
   normal" em `automacao/publicados.md`. Depois de 04/01 compare os dois grupos, mostre ao dono e só mude a regra se ele decidir.
2. **Tema de massa**: mito ou fato que todo brasileiro já ouviu (ovo, leite, manga, galinha, porco, cachorro, vaca, cobra, mel, feijão,
   banana, café, chuva, lua). Nada de nome científico nem assunto de nicho no título.
3. **1º segundo = gancho paradoxal na voz, com a ação já na tela** ("Ele bebeu uma jarra inteira de manga com leite… e a vila inteira
   veio ver ele morrer."). Nunca abrir com apresentação ou "hoje eu vou contar".
4. **Corte a cada 1,5–2 s**; nenhum plano parado mais de 3 s.
5. **Ciência em 1 frase + 1 imagem exagerada** (5–8 s no máximo). A FONTE vai só na descrição, nunca na voz.
6. **Regra de 3**: três escaladas, cada uma maior, mostradas DENTRO da cena (relógio, vela, folhinha, gente chegando).
7. **Fim no espetáculo**: termina na última palavra do desfecho, sem loop e sem "segue". (Exceção: o teste do MOLDE CURTO no 12h10.)
8. **Sem CTA parando a história.** "Segue/comenta" só no primeiro comentário.
9. **Tema nunca repetido**: compare com o `get_history` do Upload-Post, que é a lista de verdade (a borracha saiu duas vezes, em 16 e 21/12).
10. **Só fato verdadeiro**, confirmado em fonte confiável. Lenda é dita como lenda ("contam que").

## MODELO ATUAL DOS 3 CANAIS (dono, 22/12/2026: "Mude os estilos para os 3 canais. Insta, TikTok e YouTube")
Piloto "O Zé enterrou 30 moringas": `src/videos/viralMoringa` (composição `ViralMoringa`; `horta.ts`, `set.ts`, `yard.ts`) +
`audio_moringa/` + `episodios/piloto-moringa/ROTEIRO.md`. Para noite, vela, padaria ou sépia: `src/videos/viralManga3`.
- **Formato "o doido que tinha razão"**: o Zé faz uma coisa que parece loucura e é técnica de verdade, a vila ri, o Tonho aposta, três
  escaladas num objeto da cena, a virada, um corte que mostra o porquê por dentro, e o fim no espetáculo.
- **Visual**: 38 planos em ~60 s, crash zoom nas viradas, pés no chão (nunca afundando nem flutuando), branco curto para trocar de lugar.
- **Som**: baião, drone na tensão, caixinha de música na explicação, efeito em cada ação, riser e stinger na virada; -14,5 LUFS, teto -1 dBFS.

## ESTILO NOVO EM TODOS OS VÍDEOS (dono, 21/12/2026)
- **Voz: só o narrador**, Fish Audio "Voz 1" `85c87275502b4c86908117ae6832079e`, atempo 1.28, ~165–180 palavras em ~15 falas, terceira
  pessoa. Os personagens não têm voz: atuam, com a boca pelo `mouth.json` só quando o narrador cita uma fala deles.
- **Roteiro**: gancho paradoxal → "Veja bem:" + contexto com número → aposta/teimosia (Tonho) → três escaladas → zombaria → "Então…"
  (virada) → segundo "Veja bem:" (o porquê numa comparação do dia a dia) → desfecho com espetáculo na última palavra. Cada coisa que a
  voz cita aparece na tela no segundo em que é dita. (O "Nesse mundo" tem fórmula própria, acima.)
- **Nada de texto por cima da imagem** além da legenda: nem pergunta gigante, nem onomatopeia escrita, plaquinha flutuante, carimbo ou
  balão. Número e nome entram em objetos do cenário (placa, quadro-negro, folhinha, rótulo). A pergunta gigante fica só na capa.
- **Cenários ricos e luz de cinema**: vários lugares por vídeo, muito detalhe, luz quente contra noite azul, horizonte sempre cheio.
- **Ações certas**: copo na boca, objeto de mão em mão; ninguém atravessando parede, cama ou móvel, e nada tampando o rosto.
- **Quadros de teste de cada cena revisados antes do render completo.**
- **Por formato**: *você sabia* = o mito contado como história do Zé; *A Fazenda do Zé* = a obra vira a aposta e as 3 escaladas são os passos
  reais da construção, na fazenda fixa de `src/videos/fazenda`; *Bergvann* = ver `automacao/regras/bergvann.md`.
- **Capa**: 3D por IA, título gigante em forma de pergunta, sempre diferente da anterior (`automacao/regras/publicar.md`).

## Personagens (só os nossos; nunca os de outro canal)
- **Seu Zé**: dono da fazenda, chapéu de palha, bigode, camisa laranja, jeito caipira.
- **Doutor Gustavo**: engenheiro agrônomo de 30–45 anos, boné verde, polo cáqui, sem bigode e sem óculos. Sempre "Doutor Gustavo".
- **Tonho**: vizinho, boné vermelho, bigode, camisa azul; é quem aposta e zomba. Vila: roupas `OUT` de `ViralMoringa.tsx`.

## Rotina diária automática
O dono autorizou (03/12) gerar sozinho, commitar e dar push na `main`. **Desde 27/12/2026 a rotina não publica: entrega o vídeo na conversa e o
dono posta à mão.** Horários de Brasília (a hora do post é a que o dono usa para postar):

| Rotina (começa a produzir) | Post | Onde |
|---|---|---|
| 22h37 | 18h30 do dia seguinte: seção **Reels da Bergvann** | só Instagram @bergvann_ |
| 3h37 | 20h45 do mesmo dia: "Nesse mundo" | TikTok + YouTube |
| 12h37 | entrega os dois; depois, uma etapa do vídeo longo (até 20h) | YouTube |

Os dois são entregues ao dono entre 12h30 e 17h do dia do post. Nunca publique nem agende. Antes de começar, veja `automacao/publicados.md`, `automacao/bergvann/publicados.md` e `get_history` (só leitura): horário já
entregue ou reservado = registre "dia já ocupado" e encerre. Depois siga `automacao/regras/producao.md` e, na hora de entregar,
`automacao/regras/publicar.md`. Render: `scripts/render_paralelo.sh` (~42 min; o antigo levava ~2 h).
**Travou de vez** (crédito da voz, Upload-Post fora, render quebrando): não invente. Registre `falhou: motivo` em
`automacao/publicados.md`, faça push e avise o dono.

## Reels da Bergvann
1 reel por dia, só no Instagram, às 18h30. Regras completas em `automacao/regras/bergvann.md`. Fim obrigatório na voz: "Consulte sempre o
rótulo, a bula e um engenheiro agrônomo." + cartão da logo.

## Repositório
- Nunca vão para o Git: `.wav`, `out/`, `.rtmp/`, chave ou dado pessoal do dono (o repositório é **público**).
- Vídeo novo = pasta nova em `src/videos/<slug>`, registrada em `src/Root.tsx` e `tsconfig.json`. Código usado por vídeo antigo
  (`toon.ts`, `props.ts`…) só recebe acréscimo, nunca mudança no que já desenha.
- `npx tsc --noEmit -p .` sem erro antes de cada commit.
