# Curiosidades do campo — shorts 3D do Seu Zé e do Doutor Gustavo

Projeto Remotion + three.js que faz shorts verticais (1080x1920, 30 fps, **45 s a 1min10**) no **modelo 2D aprovado pelo dono**:
bonecos 2D chapados (cartões virados para a câmera) dentro de um mundo 3D muito detalhado, câmera sempre andando,
closes grandes de rosto, narração rápida e **legenda palavra a palavra** (é a "dublagem" em português).
Medições do estilo: `ESTILO_2D.md`. Skill de apoio: `.claude/skills/desenho-animado`.

**Episódio-modelo (formato história, aprovado em 04/12/2026):** `src/videos/palha2d/` ("Por que o Seu Zé deixa a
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
**publicar PÚBLICO, agendado, no TikTok e no YouTube**, todos os dias em dois horários fixos: **12h30 e 19h30**
(horário de Brasília). A rotina roda às 7h37 (→ post das 12h30) e às 13h37 (→ post das 19h30).
Nunca poste em outra conta/plataforma além das listadas aqui, nem fora desses dois horários.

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
3. **Roteiro — duração-alvo 45 s a 1min10** (pedido do dono): português do Brasil, ~3,4 palavras/s → **150 a 230
   palavras em 16 a 24 falas curtas**, pausas < 0,3 s. Se a voz montada ficar fora de 45–70 s, corte ou acrescente
   falas e gere de novo. **Formato história** (aprovado pelo dono em 04/12/2026; modelo `episodios/02-palhada`):
   o narrador conta a história e cita as falas dos outros; Zé e Gustavo têm só 1–3 falas próprias curtas. A
   curiosidade vira **o motivo** de alguém fazer algo que parece errado (ou de um bicho/planta agir de um jeito
   estranho). Batidas (cada uma num lugar/luz diferente, para a câmera nunca parar):
   1. **Gancho** (0–4 s): o Zé (ou o bicho) faz algo que parece errado/absurdo.
   2. **Alguém duvida/ri** (vizinho, figurantes, emotes). 3. **O "jeito certo"** de quem duvida.
   4. **Tensão + troca de luz** (chuva, noite, seca, tempo passando; o Gustavo só diz "espera").
   5. **Resultado** que vira o jogo. 6. **"Veja só:"** — o Doutor Gustavo explica em 3 passos visuais (corte opaco,
   raio-X, zoom) com uma comparação do dia a dia. 7. **Virada/piada final** — o vídeo **termina na piada**, sem
   "siga" nem pergunta na voz (o vídeo dá loop); a pergunta e o "Siga para mais curiosidades do campo." vão no
   texto do post e no primeiro comentário. Adapte o roteiro-base de `automacao/roteiros.md` a essa estrutura.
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
5. **Animação (modelo 2D)**: copie `src/videos/palha2d` (formato história: luzes `LIGHTS`/`mixLight`, figurantes,
   emotes, chuva/relâmpago, corte opaco) para `src/videos/<slug>` e adapte: cenário novo do tema
   montado com o kit do mundo (sempre detalhado, com horizonte, bichos e luz de realismo), bonecos 2D do Zé e do
   Gustavo, bicho/objeto do tema desenhado em 2D, câmera contínua (`glide`) com closes grandes, flash só nas trocas
   de lugar, legenda palavra a palavra (Nunito Black, `public/fonts`). Registre a composição em `src/Root.tsx` e
   acrescente a pasta em `tsconfig.json`.
   Regras que o dono pediu e que valem para todo episódio:
   - Close de bicho pequeno: foco cravado no bicho (veja `antSubject`/`focusAt`) e desfoque baixo (`blurAt` 2–6).
   - Rosto nunca recebe sombra do chapéu/cabelo (`head.receiveShadow = false`); chapéu assentado na cabeça, cabelo em
     calota inteira escondida na copa (sem fresta nem "risca" entre cabelo e chapéu).
   - Lente: mantenha a linha que copia near/far da câmera para os `EffectPass` a cada quadro (`Formigas.tsx`).
     Sem ela, todo plano com câmera macro (near 0,02) sai inteiro desfocado.
   - Cenários no padrão aprovado: grama com manchas (`grassTex2`), nuvens, serra ao longe, campo de capim e flores
     (`meadow`, sempre deixando livres os caminhos dos personagens e dos bichos e a frente das câmeras), moitas, árvores
     cheias; subsolo com raízes e pedras. Confira em quadros de teste que nada tampa o assunto do plano.
   - Legenda só a da dublagem (palavra a palavra); nenhum outro texto desenhado; nada de copiar personagem de outra obra.
   - Revise com quadros de teste (`scripts/bridge-stills.mjs`, GL=swangle) antes do render completo.
6. **Som**: adapte `audio/build.py` (trilha de baião original + efeitos sintetizados; música -26 LUFS com duck de
   -13 dB sob a fala, efeitos -30 LUFS, mix final -14,5 LUFS e teto -1 dBFS).
7. **Render + QA**: `npx remotion render src/index.ts <Comp> out/render/video.mp4 --codec h264 --crf 16 --gl=swangle
   --concurrency=4 --browser-executable=<chrome acima>` (≈2 h), junte o `audio/mix.wav` com ffmpeg (aac 192k,
   `-movflags +faststart`), rode `python3 scripts/short_qa.py <mp4> out/qa <shots.json>` e confira as folhas de
   quadros. Não poste vídeo com quadro preto/congelado, buraco de silêncio ou fala errada.
8. **Subir no Upload-Post** (perfil `default`):
   - `create_media_upload` → PUT do mp4 → `complete_media_upload` → `upload_video` com `platforms: ["tiktok","youtube"]`,
     `scheduledDate` = o **próximo horário de post livre** (fuso `America/Sao_Paulo`, passe `timezone`): se agora for
     antes das 12h00 → 12h30 de hoje; se antes das 19h00 → 19h30 de hoje; senão → 12h30 de amanhã. Antes de agendar,
     confira com `list_scheduled` que esse horário ainda não tem vídeo deste canal; se tiver, use o horário seguinte.
     Se o vídeo ficar pronto depois do horário (atraso), agende para daqui a 15 min e avise no resumo.
     `platformOptions: { tiktokPostMode: "DIRECT_POST", tiktokPrivacyLevel: "PUBLIC_TO_EVERYONE", youtubePrivacyStatus: "public", tiktokIsAiGenerated: true,
     youtubeContainsSyntheticMedia: true, youtubeSelfDeclaredMadeForKids: false, youtubeDefaultLanguage: "pt-BR",
     youtubeDefaultAudioLanguage: "pt-BR" }`.
   - **Capa (thumbnail) boa e chamativa** (pedido do dono, 04/12/2026): escolha o quadro mais expressivo (rosto
     grande com emoção forte — susto, raiva, riso — e o resultado do tema atrás), renderize-o sem legenda com
     `npx remotion still src/index.ts <Comp> out/thumb_raw.png --frame=<N> --props='{"thumb":true}' --gl=swangle
     --browser-executable=<chrome>` e monte a capa com `python3 scripts/thumb.py --img out/thumb_raw.png
     --text "LINHA 1|LINHA 2" --out out/thumb.jpg [--tag "VOCÊ SABIA?"] [--circle x,y,r]` (2 a 4 palavras em
     MAIÚSCULAS, contorno preto, 2ª linha amarela). Olhe a capa antes de usar. Suba o jpg com `create_media_upload`
     → PUT → `complete_media_upload` e passe o `media_url` em `youtubeThumbnailUrl` e, se a conta TikTok tiver a
     capacidade `cover_image` em `list_users`, em `tiktokCoverImageUrl` (senão `tiktokCoverTimestamp` = ms do quadro
     da capa). Se a plataforma recusar a capa, o post segue e você registra o aviso.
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
   - **Primeiro comentário** (`firstComment`): a pergunta que puxa conversa + "Siga para mais curiosidades do campo."
   - Antes de subir, confira no vídeo final que a **legenda palavra a palavra** (dublagem) aparece do começo ao fim,
     sem palavra faltando nem atrasada.
   - Acompanhe com `get_status` até concluir. Se falhar, registre o erro; não repita o upload em loop.
9. **Registrar e salvar**: marque a ideia `[x]`, acrescente a linha em `automacao/publicados.md` (data, episódio,
   pasta, duração, request_id, status), `git add` (código, roteiro, lines.tsv; nada de `.wav`/`out/`), commit e
   `git push origin main`.
10. **Avisar o dono** com uma notificação curta: tema, duração e o horário em que o post vai ao ar (12h30 ou 19h30),
    público no TikTok e no YouTube.

Se algo travar de vez (crédito da Fish Audio, Upload-Post fora, render quebrando), não invente: registre em
`automacao/publicados.md` com status `falhou: motivo`, faça push e avise o dono.

## Reels da Bergvann (quando a tarefa agendada pedir "faça o reel da Bergvann de hoje")

O dono autorizou (03/12): **1 reel por dia, público, no Instagram @bergvann_**, às **18h00** de Brasília (18h30 se
já houver post da Bergvann às 18h00 naquele dia). A rotina roda às 22h37 e agenda para as 18h00 do dia seguinte.
Só Instagram nesses reels; nunca TikTok/YouTube nem outra conta.

- Tema: primeiro `[ ]` de `automacao/bergvann/ideias.md` que não esteja em `automacao/bergvann/publicados.md`.
- Regras de conteúdo, estrutura, visual e legenda do post: `automacao/bergvann/roteiros.md`.
- Capa, título, descrição e tags: mesmas regras do passo 8 da rotina diária (capa com `scripts/thumb.py` em
  `instagramCoverUrl`; título de 2–4 palavras em MAIÚSCULAS com no máximo 5 hashtags — no Instagram sem #shorts;
  descrição com frase curta + 5–6 palavras-chave).
- Produção: os mesmos passos 1, 3–7 da rotina diária acima (mesmo modelo 2D, mesmas vozes, legenda palavra a
  palavra, QA), com pasta `episodios/bergvann-<slug>/` e composição `Bergvann<Slug>`.
- Fecho obrigatório na voz do narrador: "Consulte sempre o rótulo, a bula e um engenheiro agrônomo."
- Post: `upload_video` com `platforms: ["instagram"]`, `instagramMediaType: "REELS"`, `instagramShareToFeed: true`,
  `timezone: "America/Sao_Paulo"`; acompanhe com `get_status`.
- Registro: marque `[x]` em `automacao/bergvann/ideias.md`, linha em `automacao/bergvann/publicados.md`, commit e
  push na `main`, e avise o dono (tema, duração, horário).
