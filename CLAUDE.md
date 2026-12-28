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
| Comédia da roça (piloto C1 em 29/12, 20h45; C2 e C3 guardadas) | `automacao/comedia_roca.md` |
| Escolher tema do "você sabia" | `automacao/ideias.md` (REGRA DE ESCOLHA DE TEMA e fila MITOS DE MASSA) |
| **Conversa nova: o que estava em andamento** | `automacao/passagem_conversa.md` |
| Papel de cada agente | `automacao/agentes/{cenario,personagens,acabamento,capa,revisor}.md` |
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
- **SÓ 2 VÍDEOS POR DIA (dono, 28/12/2026: "Vamos mudar e deixar só 2 vídeos mesmo"):** 1 do canal às **20h45** ("Nesse mundo", TikTok +
  YouTube) e 1 reel da Bergvann às **18h30** (Instagram). **O post das 12h10 acabou**, e com ele o "você sabia", a série "A Fazenda do Zé" e o
  teste do MOLDE CURTO ficam guardados (filas e receitas continuam nos arquivos, para se o dono pedir). Esta linha ganha de qualquer texto que
  ainda fale em 12h10. Motivo: o limite de uso da conta acabava todo dia. Pela mesma razão: pedido curto para os agentes, menos rodada de
  teste e conserto pequeno feito sem chamar agente; a revisão final não diminui.
- **20h45 = "NESSE MUNDO", FORMATO FIXO (aprovado pelo dono em 23/12/2026).** Todo dia, no TikTok e no YouTube: o vídeo começa com "Nesse
  mundo…" e conta, como mistério, uma lenda que existe de verdade na boca do povo, **sem dizer de quem é**; só a última fala revela: "E aí?
  Você conhecia a história do Saci-Pererê?". Título, capa, hashtags, descrição, tags e primeiro comentário também não entregam o nome.
  Receita e fila em `automacao/nesse_mundo.md`; modelo `src/videos/mundoSaci` + `audio_saci/`. A rotina das 3h37 faz um por dia.
- **ENTREGA ENTRE 12h30 E 17h, TODO DIA (dono, 28/12/2026: "vale para todos os dias, quero que você me entregue entre 12:30 e 17h o prazo de
  entrega dos vídeos, e são 2 vídeos"):** os 2 vídeos do dia chegam ao dono nessa janela. A hora do post não muda (18h30 e 20h45). Ficou pronto
  antes das 12h30 (o da Bergvann, feito de madrugada): guarde e entregue às 12h30. Vai passar das 17h: avise antes, dizendo o que falta.
- **SHORTS PRIMEIRO, VÍDEO LONGO DEPOIS (dono, 28/12/2026: "cria os shorts na primeiras horas já deixa os dois prontos, aí o tempo restante
  trabalha no vídeo mais longo"):** os 2 vídeos do dia são feitos na madrugada; das 12h37 às 20h, uma etapa do vídeo longo. O longo nunca atrasa os
  Shorts. Divisão e etapas em `automacao/video_longo.md`.
- **29/12/2026, 20h45 = PILOTO DA COMÉDIA, C1 "QUEM COMEU O MILHO?!" (dono, 28/12: "Vamos com o milho"),** no lugar do "Nesse mundo" só nesse
  dia. Receita e exceções em `automacao/comedia_roca.md`. Em 30/12 volta o "Nesse mundo" (N03).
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

## EQUIPE DE 5 AGENTES EM TODO CONTEÚDO (dono, 22/12/2026: "essa equipe eu quero para todos os próximos vídeos")
Vale para as 3 contas, a rotina automática e todo pedido avulso. O dono pediu os agentes: use a ferramenta `Agent` e mande cada um ler e
cumprir o seu arquivo. Os cinco também estão em `.claude/agents/` (`cenario`, `personagens`, `acabamento`, `capa`, `revisor`); se esses
tipos não aparecerem na sessão, use `general-purpose`. Ordem de trabalho:
0. **Quem conduz** fecha roteiro, fatos, voz e legenda, e escreve no `ROTEIRO.md` a lista de planos (segundo, o que a voz diz, o que
   aparece) e o **contrato**: que arquivo é de quem, nomes, medidas e posições. Dois agentes nunca mexem no mesmo arquivo.
1. **Cenário** e **Personagens**, ao mesmo tempo.
2. **Acabamento**, depois que o cenário entregar.
3. **Capa**, com o roteiro fechado (pode ser junto com o passo 1).
4. Quem conduz junta tudo (câmera, planos, som), tira os quadros de teste e chama o **Revisor**, sempre um agente novo que não
   participou da produção: **rodada 1 antes do render** (roteiro, fatos, tema repetido, quadros de teste com o 1º quadro de cada cena);
   **rodada 2 com tudo pronto** (vídeo inteiro, legenda, som, capa e texto do post).
- **Nada é entregue sem "APROVADO" na rodada 2.** REPROVADO: confira você mesmo o que ele apontou, conserte e chame um revisor novo.
  Reprovou 3 vezes: conte os defeitos ao dono e pergunte se ele quer o vídeo assim mesmo.
- **Prazo**: nunca corte o revisor. Se apertar, encolha o acabamento; se ainda não der, entregue mais tarde e avise.
- Os agentes nunca publicam, agendam, cancelam nem apagam nada. Conte ao dono o que o revisor achou e o que foi consertado.
- Post sem animação: só capa/arte e revisor. Sem a ferramenta `Agent`: faça você o papel de cada um, um por vez, e avise no resumo.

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
