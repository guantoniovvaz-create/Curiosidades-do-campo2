# Curiosidades do campo — shorts 3D do Seu Zé e do Doutor Gustavo

Projeto Remotion + three.js que faz shorts verticais (1080x1920, 30 fps, ~55–70 s) no estilo da skill
`desenho-animado` (está em `.claude/skills/desenho-animado`, use o estilo **3D**). O episódio de referência, com tudo
que já foi acertado com o dono do canal, é `src/videos/formigas/` + `audio/` + `SCRIPT.md`.

## Personagens
- **Seu Zé**: dono da fazenda, chapéu de palha, bigode, camisa laranja, jeito caipira. É quem encontra o problema ou
  o mistério e fica bravo/assustado/curioso.
- **Doutor Gustavo**: engenheiro agrônomo de 30–45 anos que ajuda o Seu Zé na fazenda. Boné verde, polo cáqui, sem
  bigode e sem óculos (`this.ger` em `scene.ts`). Explica com calma e conta curiosidades do mundo agrícola. O narrador
  e o Zé o chamam de "Doutor Gustavo". (O episódio 01 ainda foi feito com o antigo "Sr. Geraldo", que saiu do canal.)

## Rotina diária automática (quando a tarefa agendada pedir "faça o episódio de hoje")

O dono autorizou: gerar o episódio sozinho, commitar e dar push direto na branch `main` deste repositório, e subir o
vídeo no Upload-Post **sem publicar** (TikTok em rascunho, YouTube privado). Ele revisa e publica pelo celular.
Nunca publique público direto, nunca poste em outra conta/plataforma além das listadas aqui.

1. **Preparar a máquina** (container novo a cada execução):
   - `npm ci` (ou `npm install`) e `pip install scipy numpy pillow`
   - Render sem GPU: `--gl=swangle`, navegador
     `/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell`,
     e `export REMOTION_TMP=$PWD/.rtmp TMPDIR=$PWD/.rtmp` (crie a pasta).
2. **Escolher a ideia**: a primeira `[ ]` de `automacao/ideias.md` que não esteja em `automacao/publicados.md`.
   Pesquise o fato em fonte confiável (artigo científico, Embrapa, universidade, livro de referência). Se não
   confirmar, marque a ideia com `[descartada: motivo]` e pegue a próxima. Pode acrescentar ideias novas no fim.
3. **Roteiro** (português do Brasil, ~18–21 falas, 55–70 s de fala):
   - Mesmo formato do episódio 01: N narra a situação → Seu Zé encontra o problema e fica bravo/assustado → corre até
     o Doutor Gustavo → Gustavo explica com calma, passo a passo, com 1–2 frases "uau" → Zé fica pensativo →
     pergunta pros comentários → "Siga para mais curiosidades do campo."
   - Só fatos verdadeiros; nada de número inventado. Escreva `episodios/<slug>/SCRIPT.md` com fatos + fontes + falas
     e `episodios/<slug>/lines.tsv` (id, speaker N/Z/G — G = Doutor Gustavo, texto). Tags `(excited)` no máximo em 2 falas.
4. **Vozes** (Fish Audio, `audio/gen.py` / `audio/asr.py` / `audio/assemble.py`; credencial já injetada pelo proxy):
   - N narrador `0ba1afd27db44eb2b4cb27fd331b93aa`, Z Seu Zé (caipira) `bafaf0466e80493f90b67c45ce8bbafc`,
     G Doutor Gustavo (calma e profissional, escolhida pelo dono) `d0a1020822f64d07905bd4f4cb37fba9`. Não troque as vozes.
   - Velocidade: atempo 1.1 em todas, resample 48 kHz mono; cada fala normalizada a -18 LUFS.
   - Confira a transcrição de cada fala contra o roteiro; regenere a fala que sair errada.
   - Episódio novo começa sem warp: não use `audio/warp.json`/`newToOld` (foi só um remendo do episódio 01); a linha do tempo da animação é a da voz.
5. **Animação**: copie `src/videos/formigas` para `src/videos/<slug>` e adapte (mesmos bonecos `Char` do Zé e do
   Doutor Gustavo, mesma fazenda; crie os cenários/bichos do tema). Registre a composição em `src/Root.tsx`.
   Regras que o dono pediu e que valem para todo episódio:
   - Close de bicho pequeno: foco cravado no bicho (veja `antSubject`/`focusAt`) e desfoque baixo (`blurAt` 2–6).
   - Rosto nunca recebe sombra do chapéu/cabelo (`head.receiveShadow = false`); chapéu assentado na cabeça, cabelo em
     calota inteira escondida na copa (sem fresta nem "risca" entre cabelo e chapéu).
   - Lente: mantenha a linha que copia near/far da câmera para os `EffectPass` a cada quadro (`Formigas.tsx`).
     Sem ela, todo plano com câmera macro (near 0,02) sai inteiro desfocado.
   - Cenários no padrão aprovado: grama com manchas (`grassTex2`), nuvens, serra ao longe, campo de capim e flores
     (`meadow`, sempre deixando livres os caminhos dos personagens e dos bichos e a frente das câmeras), moitas, árvores
     cheias; subsolo com raízes e pedras. Confira em quadros de teste que nada tampa o assunto do plano.
   - Sem legendas nem texto desenhado; rostos de 3/4 para a câmera; nada de copiar personagem de outra obra.
   - Revise com quadros de teste (`scripts/bridge-stills.mjs`, GL=swangle) antes do render completo.
6. **Som**: adapte `audio/build.py` (trilha de baião original + efeitos sintetizados; música -26 LUFS com duck de
   -13 dB sob a fala, efeitos -30 LUFS, mix final -14,5 LUFS e teto -1 dBFS).
7. **Render + QA**: `npx remotion render src/index.ts <Comp> out/render/video.mp4 --codec h264 --crf 16 --gl=swangle
   --concurrency=4 --browser-executable=<chrome acima>` (≈2 h), junte o `audio/mix.wav` com ffmpeg (aac 192k,
   `-movflags +faststart`), rode `python3 scripts/short_qa.py <mp4> out/qa <shots.json>` e confira as folhas de
   quadros. Não poste vídeo com quadro preto/congelado, buraco de silêncio ou fala errada.
8. **Subir no Upload-Post** (perfil `default`):
   - `create_media_upload` → PUT do mp4 → `complete_media_upload` → `upload_video` com `platforms: ["tiktok","youtube"]`,
     `scheduledDate` = agora + 15 min (fuso America/Sao_Paulo),
     `platformOptions: { tiktokPostMode: "MEDIA_UPLOAD", youtubePrivacyStatus: "private", tiktokIsAiGenerated: true,
     youtubeContainsSyntheticMedia: true, youtubeSelfDeclaredMadeForKids: false, youtubeDefaultLanguage: "pt-BR",
     youtubeDefaultAudioLanguage: "pt-BR" }`.
   - Título curto com gancho + `#shorts`; descrição com 2–3 linhas do fato, a fonte principal e 4–6 hashtags
     (#curiosidades #campo #roça #natureza ...). TikTok: `platformOptions.tiktokTitle`/`tiktokDescription`.
   - Acompanhe com `get_status` até concluir. Se falhar, registre o erro; não repita o upload em loop.
9. **Registrar e salvar**: marque a ideia `[x]`, acrescente a linha em `automacao/publicados.md` (data, episódio,
   pasta, duração, request_id, status), `git add` (código, roteiro, lines.tsv; nada de `.wav`/`out/`), commit e
   `git push origin main`.
10. **Avisar o dono** com uma notificação curta: tema do dia, duração, e que o vídeo está no rascunho do TikTok e
    privado no YouTube esperando ele aprovar.

Se algo travar de vez (crédito da Fish Audio, Upload-Post fora, render quebrando), não invente: registre em
`automacao/publicados.md` com status `falhou: motivo`, faça push e avise o dono.
