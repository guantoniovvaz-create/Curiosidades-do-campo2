# Vídeo longo do YouTube (deitado, 8 a 10 min) — como dividir sem atrapalhar os Shorts

Pedido do dono em 28/12/2026: "divirdir para não bater o limite e atrapalhar os shorts, ent você cria os shorts na primeiras horas já deixa os dois
prontos, aí o tempo restante trabalha no vídeo mais longo". Objetivo dele: monetizar no YouTube.

## Regras
1. **Os 2 vídeos do dia vêm sempre primeiro.** Só trabalhe no longo depois que os dois estiverem prontos e entregues (12h30–17h).
2. **Uma etapa por dia**, das 12h37 até no máximo 20h00. Depois disso, pare: o limite da noite é do reel da Bergvann (22h37).
3. Aviso de limite, ou Short atrasado: pare a etapa, salve o que tem e continue no dia seguinte. O longo não tem prazo fixo.
4. Fim de cada etapa: commit e push do código, marque `[x]` aqui e conte ao dono em 2 linhas. `out/` e `.wav` não vão para o Git e podem sumir
   com a máquina: o render de cada parte é refeito pelo código, se precisar.
5. Nada de voz nem animação antes do ok do dono no roteiro. O 1º vídeo é teste: a parte 1 pronta vai para ele ver antes de animar o resto.
6. Um produtor novo por etapa; revisor uma vez por bloco (etapas 4, 5, 6 e 7) e no fim; capa no fim. Não monte o vídeo com Shorts prontos: o YouTube não paga conteúdo repetido.

## DECIDIDO (dono, 01/01/2027, 23h40: "Vamos começar com o de peixe")
O 1º vídeo longo é o de PEIXE; "Dormir na roça" fica guardado (roteiro e vozes). Começa em 02/01, depois da entrega dos vídeos do dia, uma etapa por dia.

## Em produção: L1 PEIXE NA ROÇA (8 a 10 min, deitado)
Ideia combinada: por que tem gente que cria peixe no meio do arroz e bota carpa para comer capim. Base: `episodios/peixe-arroz`, `episodios/voce-sabia-carpas`,
`src/videos/peixeArroz` e `src/videos/carpas` (cenário pronto; cena e texto novos, sem montar com Short pronto).
- [ ] 0. Roteiro escrito, com fontes, e **mandado ao dono para o ok** (nada de voz antes disso)
- [ ] 1. Voz, legenda e tempo de cada fala
- [ ] 2. Lista de planos e contrato; cenários
- [ ] 3. Personagens, objetos e acabamento
- [ ] 4. Parte 1: animar, renderizar e **mostrar ao dono**
- [ ] 5 a 7. As outras partes
- [ ] 8. Som, junção, revisor e consertos
- [ ] 9. Capa, texto do post e entrega (arquivo grande: combinar com o dono como mandar)

## GUARDADO: 01 "Por que dormir na roça antigamente…" (`episodios/longo-01-dormir-na-roca/ROTEIRO.md`)
- [x] 0. Roteiro escrito (28/12/2026)
- [x] 0b. Ok do dono no roteiro (28/12/2026: "Vamos seguir a sua ordem")
- [ ] 1. Conferir as fontes que faltam; voz, legenda e tempo de cada fala
  (28/12: fontes conferidas; 82 falas geradas em `audio_dormir/lines/`, que não vai ao Git: `python3 gen.py` refaz. Falta conferir a voz,
  alinhar, juntar e fazer a legenda. PAUSADO até 01/01/2027, 11h, quando o limite da semana renova.)
- [ ] 2. Lista de planos e contrato; cenários (quarto, cozinha, terreiro, varanda)
- [ ] 3. Personagens, objetos e acabamento
- [ ] 4. Parte 1: animar, renderizar e **mostrar ao dono**
- [ ] 5. Partes 2 e 3
- [ ] 6. Partes 4 e 5
- [ ] 7. Partes 6 e 7
- [ ] 8. Som, junção, revisor e consertos
- [ ] 9. Capa, texto do post e entrega (o arquivo passa do tamanho dos Shorts: combinar com o dono como mandar)

São umas 9 etapas, ou seja, perto de 9 a 12 dias por vídeo. Medir no primeiro antes de prometer data.

## Ideias guardadas (texto que o dono colou em 28/12/2026; ordem aprovada por ele: L2, depois L3, depois L4)
- [ ] L2 **Quem está roubando o milho da fazenda?** O fazendeiro acusa a galinha; interrogatório do porco, do boi (dormindo) e do pato (nervoso);
  armadilha de noite com farinha no chão e sininho; virada: era o próprio fazendeiro, sonâmbulo. A galinha vira a detetive da fazenda.
- [ ] L3 **A galinha que salvou a fazenda na seca.** O boi patrão raciona a água e expulsa a galinha; ela acha pegada úmida e uma nascente atrás das
  pedras, ajuda um pintinho, ninguém acredita, ela leva o fazendeiro; festa, o boi pede desculpa. Vira a guardiã da água.
- [ ] L4 **O boi que quis ser cantor sertanejo.** Rádio, ensaio desastroso, porco empresário, trava no palco, a galinha canta junto. Pede música própria.
- Conferido no vidIQ em 28/12: não apareceram os vídeos brasileiros de "galinha humilhada" com 400 mil a 1,2 milhão que o texto cita; os parecidos com
  muita view são infantis, da Índia ou em inglês. Risco: vídeo classificado como infantil perde comentário e anúncio personalizado.

## Pesquisa de 28/12/2026: como gastar menos (aprovada pelo dono em 28/12; começa em 01/01/2027)
- Medido no `MundoSaci`, 12 quadros, 4 navegadores ao mesmo tempo (inclui a abertura do navegador): completo 37–43 s; sem desfoque de lente
  18–21 s; sem desfoque, contorno e suavização 12–14 s (feio: some o contorno). `SCALE` 0,75 ou 0,5 NÃO acelera (o 3D continua no tamanho cheio).
- Fundo pronto (imagem do cenário já renderizada) + figura por cima: 240 quadros em 31 s em um navegador. É teste simples, sem boneco de verdade.
- Render gasta tempo, quase não gasta limite. O limite vai em agente, rodada de revisão e conversa comprida (cada passo relê a conversa toda).
- Método proposto, "teatro de bonecos": cenário 3D vira fundo pronto por câmera; bonecos 2D com poses prontas por cima; 30–40 planos repetindo
  os mesmos fundos; um agente por etapa, revisor uma vez por bloco, conversa nova por etapa. Imagem parada com voz por cima NÃO serve para monetizar.
- Primeiro só a parte 1 (~1 min), anotando o uso antes e depois. Só siga se couber junto com os Shorts.

## Monetização do YouTube, conferida em 28/12/2026 (ganha de número mais antigo neste arquivo)
- **Muda em 01/02/2027** (Ajuda do YouTube, support.google.com/youtube/answer/12843009, lida por busca): anúncio passa a pedir 1.000 inscritos e
  8.000 horas em 365 dias OU 20 milhões de views válidas de Shorts em 90 dias. Até lá: 4.000 horas ou 10 milhões.
- Degrau menor (apoio dos fãs), segundo guias de fora: 500 inscritos, 3 vídeos em 90 dias e 3.000 horas ou 3 milhões de views de Shorts; não mudaria.
- Canal em 28/12: 440 inscritos; 111 mil views válidas de Shorts em 90 dias, ainda sem contar a carpa. Views válidas são perto da metade das que aparecem.
- Conta (suposição: 4 min assistidos por pessoa): 8.000 h = 120 mil views de vídeo longo; 3.000 h = 45 mil. Por isso o longo é o caminho do dinheiro
  e o Short serve para trazer inscrito.
- IA não é proibida; conteúdo repetitivo ou feito em massa fica fora. Cada vídeo com história própria.
