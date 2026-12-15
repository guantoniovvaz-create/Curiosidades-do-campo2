# Série "A FAZENDA DO ZÉ" — desenho aprovado (dono, 15/12/2026)

## Intenção
Série no 12h10 (dia sim, dia não com o "você sabia"), no lugar do "como fazer". Uma área fixa da fazenda, já com a
casa; a cada episódio o Zé constrói uma coisa nova que ajuda a fazenda, ensinando o passo a passo de verdade, e tudo que
já foi construído continua lá nos episódios seguintes. Objetivo: o público acompanhar a fazenda crescendo e voltar
para o próximo episódio.

## Metas / não-metas / o que não pode
- Metas: passo a passo real com medidas de fonte confiável (Embrapa, Sebrae, universidade); construção aparecendo na tela
  peça por peça; cenário idêntico entre episódios; mesmo estilo do piloto "CAPIM NO MILHO?!" (animação, som, capa).
- Não-metas: história/curiosidade absurda (isso é o "você sabia"); contos (20h45).
- Não pode: rebobinar; "o Zé vai errar tudo"; número sem fonte; fazenda mudando de lugar/forma de um episódio pro outro.

## Abordagens
1. **Uma fazenda só, montada pelo programa (ESCOLHIDA pelo dono).** Módulo único `src/videos/fazenda/` com terreno,
   casa e cada construção como peça com progresso 0..1 por etapa; `built.ts` lista o que já está pronto. Cada episódio
   monta tudo da lista e constrói a peça nova pelos passos.
2. Copiar o episódio anterior e acrescentar a obra — rejeitada: erros acumulam e a fazenda deriva.

## Episódio (60–90 s)
1. Abertura (~3 s): vista do alto do terreno com o que já existe, plaquinha "EP. N — <OBRA>", lugar vazio piscando.
2. Zé anuncia a obra; Tonho (voz do narrador) duvida/dá palpite.
3. 5 a 7 passos, cada um com plaquinha "PASSO N" + medida; a peça surge/monta na tela no momento falado; bonecos com
   pose de trabalho (martelo, serrote, carrinho).
4. CTA engraçado no meio (~35–40 s), como no piloto.
5. Tonho faz do jeito dele e se dá mal (piada), sem rebobinar.
6. Final: vista do alto com a obra nova + "o que a gente constrói no próximo?" (pergunta também no primeiro comentário).

## Decisões
- Personagens: Zé, Doutor Gustavo, Tonho (voz do narrador). Vozes fixas do CLAUDE.md.
- EP01 = Galinheiro, com os fatos já pesquisados em `episodios/como-01-galinheiro/SCRIPT.md`; reaproveitar o desenho
  do galinheiro de `src/videos/comoGalinheiro2/world.ts` dentro da fazenda nova.
- Fila e "já construído" em `automacao/serie_fazenda.md`. O EP01 é teste: enviado ao dono antes de agendar.

## Fica para o construtor
Layout do terreno (onde cada obra futura vai ficar, reservando espaço), câmeras, trilha e efeitos, capa.
