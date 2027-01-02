# Capa, texto do post e entrega ao dono (é o antigo "passo 8" do `CLAUDE.md`)

Leia quando for fazer a capa, escrever o texto do post ou entregar o vídeo. **Não se publica nem se agenda nada: o dono posta à mão nas 3 contas.**
**Só entregue com "APROVADO" do revisor na rodada 2.** Piloto, teste e formato novo: vão como teste, para ele dar o ok.

## CAPA 3D POR IA (vale para as 3 contas; pedido do dono, 13/12/2026; modelo: capa do piloto "CAPIM NO MILHO?!")
1. `vidiq_image_generate` (1 imagem, retrato 9:16; 12 créditos cada, no máximo 2 por capa) com um prompt em inglês neste padrão:
   "Vertical 3D cartoon render, Pixar-like but simple, bright saturated colors. <lugar e hora do tema>. Left: an old farmer with a
   thick dark mustache, straw hat, orange button shirt, <fazendo a coisa absurda do gancho>, confident grin. Right: <o outro
   personagem: o vizinho Tonho — chubby, red cap, blue button shirt, mustache — ou o Doutor Gustavo — no mustache, no glasses, green
   cap, khaki polo>, huge round eyes, jaw dropped in shock, pointing at <o assunto>. Big expressive eyes, round heads, soft lighting,
   <fundo detalhado do tema>. Characters in the upper two thirds; leave the lower third of the image as simple <chão do tema> with no
   important details. No text, no letters, no logos." Na Bergvann: Zé e Gustavo com a planta/sintoma do tema, sem embalagem nem texto.
2. Redimensione para 1080x1920 e rode
   `python3 scripts/thumb.py --img <arte_1080.jpg> --art --text "LINHA 1|LINHA 2?!" --ypos 0.53 --out out/<slug>/thumb.jpg`
   (Bergvann: + `--brand "BERGVANN"`). Título gigante de 2 a 4 palavras em forma de PERGUNTA. A pergunta fica só na capa. Se o
   assunto estiver embaixo, mude o `--ypos` (0.84 põe o título no rodapé) e confira que a marca não cobre o título.
3. **VARIAR SEMPRE (dono, 14/12/2026):** o prompt é só a base; nunca repita a capa anterior. Troque o **cenário** (lugar, hora,
   clima, época), as **emoções e fisionomias** (espanto, gargalhada, raiva, medo, desconfiança, orgulho, choro de rir, nojo, olhar de
   esperto…), **quem aparece** (Zé, Tonho, Gustavo, netos, bichos, personagens da história; 1 a 3) e a **composição** (close, corpo
   inteiro, de baixo pra cima, um na frente e outro ao fundo, o assunto gigante na frente). Leia as 5 últimas linhas de
   `automacao/capas.md` antes de gerar e acrescente a sua depois (data, conta, título, cenário, quem, emoções, composição).
4. Olhe a capa antes de usar: rostos inteiros, título sem cobrir rosto, nenhuma letra torta da IA. Ruim: gere de novo uma vez.

**Capa RESERVA** (só se a geração falhar ou a sessão não tiver vidIQ): composição `Capa` (`src/capa/Capa.tsx`), fundo de cor chapada com
raios (`bg`: amarelo, vermelho, azul, verde ou roxo; alterne), o assunto do vídeo bem grande no círculo vermelho e o Zé ou o Gustavo em
close (`expr`: `shock`, `angry`, `laugh`…). Registre o desenho do assunto em `src/capa/subjects.ts` (canvas 512x512, "pé" em y = 500;
`flip: true` deixa a cabeça do bicho longe do personagem):
`npx remotion still src/index.ts Capa out/capa_art.png --props='{"subject":"<chave>","who":"ze","expr":"shock","bg":"amarelo","flip":true}' --gl=swangle --browser-executable=<chrome>`
e `python3 scripts/thumb.py --img out/capa_art.png --art --text "LINHA 1|LINHA 2" --out out/<slug>/thumb.jpg`. Diga no resumo que usou a reserva.

## Texto do post
- **Título**: 2 a 4 palavras fortes, TODAS EM MAIÚSCULAS, + **no máximo 5 hashtags**, sem #fyp/#viral. Fórmula em
  `automacao/hashtags.md`: 1 do ASSUNTO + #roça + 1 de formato (#curiosidades, #historias ou #afazendadoze) + #animação + #shorts no
  YouTube (#vocesabia ou #aprendanotiktok no TikTok). Bergvann: #Bergvann + assunto + cultura + #agro + #vocesabia.
- **Descrição**: uma frase curta apresentando o vídeo; 5 a 6 palavras-chave separadas por vírgula; "Seu Zé e o Doutor Gustavo são
  personagens; a ciência é de verdade." (ajuste a quem aparece; em lenda: "a lenda é do povo brasileiro"); "Fonte: ...".
  No TikTok, `tiktokTitle` = título + descrição.
- **Tags** (`youtubeTags`): 10 a 15, primeiro as do tema, depois as do nicho (roça, fazenda, agro, curiosidades, desenho animado).
- **Primeiro comentário** (`firstComment`): pergunta que puxa conversa + "Siga o Roça Clips para mais curiosidades do campo."
- **"Nesse mundo"**: o nome da lenda não aparece em título, capa, descrição, hashtag, tag nem comentário. Ver "Post" em
  `automacao/nesse_mundo.md`.

## Entregar ao dono (em vigor desde 27/12/2026: ele posta à mão)
1. Só depois da rodada 2 do revisor. APROVADO: entregue. Reprovou 3 vezes: conte os defeitos ao dono e
   pergunte se ele quer o vídeo assim mesmo.
2. Pasta `out/manual/<dd-mm>_<hora>_<slug>/` com três arquivos:
   - **vídeo**: 1080x1920, uns 9 Mbps (fica abaixo de 70 MB): `ffmpeg -i final.mp4 -c:v libx264 -preset medium -b:v 9M -maxrate 12M -bufsize 18M
     -pix_fmt yuv420p -c:a copy -movflags +faststart <slug>_1080p.mp4`;
   - **capa** em jpg;
   - **texto** em txt, pronto para copiar: dia, hora e conta; legenda do TikTok; título, descrição e tags do YouTube (ou a legenda do Instagram);
     primeiro comentário; o que marcar (TikTok: gerado por IA; YouTube: não é para crianças, conteúdo alterado ou sintético = sim).
3. Mande os três com `SendUserFile` (`display: "attach"`), **entre 12h30 e 17h do dia do post** (dono, 28/12/2026; todo dia), e diga a hora e a
   conta. Pronto antes das 12h30: guarde a pasta, a rotina das 12h37 entrega. Se os arquivos sumirem, refaça o render pelo código salvo.
4. **AVISO NO CELULAR (dono, 01/01/2027: "quero notificação para quando você termina os vídeos"):** vídeo aprovado pelo revisor = uma notificação curta
   (`PushNotification`, status proactive) com o nome do vídeo e a conta; e o `SendUserFile` da entrega vai com `status: "proactive"`.
5. Registre em `publicados.md` como "entregue ao dono"; troque por "publicado" + link quando ele disser que postou. Commit e push.

## Agendar (SUSPENSO desde 27/12/2026; só volta se o dono pedir)
1. `list_scheduled` (o horário está livre?) e `get_history` (o tema já saiu?).
2. `create_media_upload` → PUT do mp4 → `complete_media_upload`. Depois a capa do mesmo jeito, por ÚLTIMO, logo antes do passo 3.
3. `upload_video` com `scheduledDate` e `timezone: "America/Sao_Paulo"`:
   - **Canal**: `platforms: ["tiktok","youtube"]`, `platformOptions: { tiktokPostMode: "DIRECT_POST", tiktokPrivacyLevel:
     "PUBLIC_TO_EVERYONE", youtubePrivacyStatus: "public", tiktokIsAiGenerated: true, youtubeContainsSyntheticMedia: true,
     youtubeSelfDeclaredMadeForKids: false, youtubeDefaultLanguage: "pt-BR", youtubeDefaultAudioLanguage: "pt-BR", tiktokTitle,
     youtubeTags, youtubeThumbnailUrl, tiktokCoverImageUrl }` (as duas capas = `media_url` do jpg).
   - **Bergvann**: `platforms: ["instagram"]`, `instagramMediaType: "REELS"`, `instagramShareToFeed: true`, `instagramCoverUrl`.
   - Horário: canal só às 20h45 (o 12h10 acabou em 28/12/2026): antes das 20h15 → hoje; senão → amanhã. Já ocupado: o seguinte.
     Pronto depois do horário: daqui a 15 min, e avise no resumo.
4. Confira com `get_scheduled_post` (capa guardada, textos, horário). Se a plataforma recusar a capa, o post segue e você registra.
   Se falhar, registre o erro; não repita o upload em loop.

**Observado em 23/12/2026 e confirmado em 26/12, ainda sem conserto:** nas noites de 16, 18, 20, 21 e 26/12 o TikTok saiu às 20h45, mas o YouTube só entre 5h e
6h da manhã seguinte. É o limite diário de envios ao YouTube do Upload-Post (erro
`youtube_project_daily_upload_limit`, dividido entre todos os clientes dela), que zera às 5h de Brasília; ela mesma tenta de novo ~5h05.
**Avise o dono antes** de prometer YouTube no fim do dia. O jeito de
resolver depende do dono; não mude o modo de publicar por conta própria.
