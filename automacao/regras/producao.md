# Produção do vídeo, do preparo ao QA (são os antigos passos 1 a 7 do `CLAUDE.md`)

Leia quando for produzir um vídeo. As regras de história e estilo estão no `CLAUDE.md`; aqui está o "como fazer".

## 1. Preparar a máquina (container novo a cada execução)
- `npm ci` e `pip install scipy numpy pillow`; pasta `.rtmp` na raiz; `export REMOTION_TMP=$PWD/.rtmp TMPDIR=$PWD/.rtmp GL=swangle`.
- Navegador: `/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell` (variável `CHROME`).

## 2. Escolher o tema
- Filas: `automacao/ideias.md` ("você sabia": MITOS DE MASSA M01… primeiro), `automacao/serie_fazenda.md` (série),
  `automacao/nesse_mundo.md` (20h45),
  `automacao/bergvann/ideias.md` (Bergvann). Primeiro `[ ]` que não esteja no `get_history` do Upload-Post nem agendado.
- Confirme o fato em fonte confiável (artigo, Embrapa, universidade, livro). Não confirmou: `[descartada: motivo]` e pega a próxima.

## 3. Roteiro
- `episodios/<slug>/ROTEIRO.md` (fatos + fontes + falas + lista de planos + contrato dos agentes) e `lines.tsv` (id, N, texto, e uma 4ª
  coluna opcional com o texto **falado**, quando a pronúncia pede outra grafia). ~165–180 palavras em ~15 falas; `(excited)` em até 2.
  **12h10 de 26/12/2026 a 04/01/2027: ~100–120 palavras, 35–42 s, fim que emenda no começo — `automacao/molde_curto_12h10.md`.**
- **Conferência antes de gravar** (inspirada na skill `viral-youtube-shorts`, MIT, adaptada às nossas regras; os números são deles, sem
  fonte, servem só de referência):
  - a 1ª frase cabe em ~1,5 s e já traz o absurdo? O 1º quadro mostra a ação, sem apresentação nem logo?
  - entre 5 e 8 s a aposta fica mais alta? Se as views caem devagar no meio, falta escalada; se caem no fim, a virada demorou.
  - alguém com o celular no mudo entende pela imagem e pela legenda?
  - ao analisar um vídeo publicado, olhe "assistiu x deslizou" e a curva de retenção, não só views.

## 4. Voz e legenda (Fish Audio; credencial já injetada pelo proxy)
- Só o narrador "Voz 1" `85c87275502b4c86908117ae6832079e`, modelo `s2.1-pro-free`, atempo 1.28, 48 kHz mono, pausas de 0,10–0,18 s. As
  vozes antigas N/Z/G não são mais usadas.
- Copie `audio_moringa/` (gen → align2 → assemble → caps → build). Use `align2.py`, não o `align.py` antigo. `assemble.py` grava
  `mouth.json`: a boca abre com o volume da voz.
- Confira a transcrição de cada fala. Se a ASR não estiver disponível (já deu erro 402), diga no resumo "voz não conferida por transcrição".
- **Pronúncia do nome de que a história depende**: ouça ou meça. O "Saci" saiu "saki" e o dono pegou. Grave várias tomadas, mude a grafia na
  4ª coluna do `lines.tsv` e escolha a que tem o som certo.

## 5. Animação
- Copie o modelo atual (`src/videos/viralMoringa`) para `src/videos/<slug>`; registre em `src/Root.tsx` e em `tsconfig.json`. Cenas de
  noite, vela ou sépia: `src/videos/viralManga3`. Noite de assombração, vento e poeira: `src/videos/mundoSaci`.
- **Kit do mundo**: `src/videos/formigas/props.ts` (casa, celeiro, cerca, poço, lampião, barris…), `detail.ts` (árvores, flores, chão, madeira
  com veio, milho, couve), `landscape.ts` (horizonte em camadas; nunca deixe o fundo vazio), `animals.ts` (`new Zoo(parent, [...])` e
  `zoo.update(t, cam, tint)` todo quadro), `realism.ts` (`softShadows(gl)`, sombra de contato, poeira na luz, poças). Bonecos:
  `src/videos/pisa/toon.ts`. Bicho principal: 2D no mesmo traço (ver `src/videos/vaca2d/cow.ts`).
- Regras do dono que valem em todo vídeo:
  - quem mexe em objeto usa a pose da ação, com pés e mãos no objeto e câmera de lado (`ESTILO_2D.md` → "Personagem mexendo em objeto");
  - vídeo novo não tem desfoque de lente (28/12/2026): close de bicho pequeno se destaca pela luz e por um fundo calmo;
  - rosto nunca recebe sombra do chapéu (`head.receiveShadow = false`); chapéu assentado, sem fresta entre cabelo e chapéu;
  - ao falar, alterne a expressão com a de fala que tem os MESMOS olhos (`smile`/`smile_talk`…), senão parece que pisca;
  - a cada quadro copie near/far da câmera para os `EffectPass` (`Formigas.tsx`), senão o plano macro sai todo desfocado;
  - grama com manchas (`grassTex2`), nuvens, serra ao longe, `meadow` sem tampar caminho nem câmera;
  - nada na tela além da legenda palavra a palavra e de texto em objeto do cenário; nada copiado de personagem de outra obra.
- **Truques que deram certo no Saci** (`src/videos/mundoSaci`):
  - vento, poeira e fumaça na camada `NOINK`; com `userData.veu` e `fx.ink.veu` ligado, o contorno preto do que está atrás da poeira também
    fica coberto por ela (`MundoSaci.tsx`, `vento.ts`);
  - `afina: 1` no `Sopro` de `vento.ts`: as fitas de vento afinam onde dobram, em vez de acabar numa linha reta;
  - legenda com `CONTORNO` redondo (48 sombras em 2 raios), sem bico nas letras.
- **Ação importante** (jogar, entregar, cair, bater): tem preparo, ação e reação, e a troca de pose é suave, nunca de um quadro para o outro
  (só no susto cômico). Confira em tira de quadros de 0,2 em 0,2 s, ampliada. Objeto que troca de mão passa de uma palma para a outra.
- **Quadros de teste** de cada cena, incluindo o 1º quadro de cada uma (`scripts/bridge-stills.mjs`), revisados antes do render. Movimento
  inteiro em rascunho: `scripts/rascunho.mjs`.

## 6. Som
- Copie `audio_moringa/build.py`: baião na aposta e no desfecho, drone na parte tensa, caixinha de música na explicação, efeito em cada ação,
  riser e stinger na virada. Voz -16, música -25, efeitos -26, mix -14,5 LUFS, pico até -1 dBFS.
- O dono já reclamou de fim sem som: a música vai até a última palavra e some aos poucos.
- **Respiro antes da virada** (23/12/2026): logo antes da virada e da última revelação, a música some por 0,3 a 0,5 s e fica só o ambiente
  (vento, grilo, fogo) — nunca silêncio total. O 1º som depois do respiro é o mais importante do vídeo.
- **Som que puxa a cena**: pelo menos 2 vezes por vídeo, o som do lugar seguinte entra um pouquinho antes do corte.
- `audio_saci/build.py` abaixa música e efeitos **palavra por palavra**, só onde cobrem a voz (faixa de 500 a 4000 Hz). Use em vídeo com muito efeito.

## 7. Render e QA
- **Render completo em 4 navegadores ao mesmo tempo** (42 min para 52 s; o jeito antigo levava ~2 h). Rode em segundo plano:
  `scripts/render_paralelo.sh <Comp> out/<slug>/final <total de quadros>`. Se cair, rode a mesma linha: ela refaz só o que falta.
- **Conserto depois da revisão**: renderize só os quadros que mudaram, em pasta nova
  (`node scripts/render_trechos.mjs <Comp> out/<slug>/cons <a-b,a-b>`), e nunca o vídeo inteiro.
- **Juntar e pôr a trilha**: `python3 scripts/junta_trechos.py out/<slug>/final.mp4 <audio>/mix.wav <total> out/<slug>/final [out/<slug>/cons …]`.
- **QA, tudo ao mesmo tempo**: `short_qa.py` (preto, congelado, volume, silêncio), `flicker_qa.py` (piscando, tremendo), `movimento_qa.py`
  (pedaço da imagem que parou do nada) e `folhas_revisao.py` (folhas para o revisor), todos em `scripts/`.
- Não poste com quadro preto/congelado fora do planejado, buraco de silêncio, fala errada ou personagem atravessando o cenário.

## 8. Entregar ao dono, que posta à mão → `automacao/regras/publicar.md`

## 9. Registrar e salvar
- Marque o tema `[x]`; linha em `automacao/publicados.md` (data, episódio, pasta, duração, plataformas, request_id, status) e em
  `automacao/capas.md`. Commit do código, roteiro, `lines.tsv` e json (nada de `.wav` nem `out/`) e `git push origin main`, **antes** de agendar.

## 10. Avisar o dono
- Resumo curto: tema, duração, horário, o que o revisor achou e o que foi consertado, e o que não deu para conferir.
- Travou de vez (crédito da voz, Upload-Post fora, render quebrando): não invente. Registre `falhou: motivo`, faça push e avise.

## Gastar menos do limite de uso
- Caro é agente relendo muita coisa. Dê a cada um só os arquivos dele e o trecho do roteiro que interessa.
- Agente da capa: chame com `model: "sonnet"` (fixo desde 23/12/2026; se a capa piorar, avise o dono e volte ao modelo da sessão). O produtor e o revisor
  ficam no modelo da sessão.
- Revisor chamado de novo depois de conserto pequeno: diga o que mudou e o que já foi conferido, para ele não reabrir tudo.
- Erro achado no quadro de teste custa minutos; depois do render, custa horas e mais uma revisão.
