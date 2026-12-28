# Reels da Bergvann (quando a tarefa pedir "faça o reel da Bergvann")

> **PARADO até 01/01/2027, 11h (pedido do dono, 28/12/2026).** Volta quando o limite da semana renovar.

O dono autorizou (03/12): **1 reel por dia, público, só no Instagram @bergvann_**, às **18h30** de Brasília (19h00 se já houver post da
Bergvann às 18h30 naquele dia). A rotina das 22h37 faz o do dia seguinte e **entrega ao dono, que posta à mão** entre 12h30 e 17h do dia do post (desde 27/12/2026; nada de agendar). Nunca TikTok/YouTube nem outra conta. **Só reels**,
nada de foto/carrossel (08/12/2026).

- **Antes de começar**: `automacao/bergvann/publicados.md`. Dia já com reel entregue ou reservado: registre "dia já ocupado" e encerre.
- **Tema**: primeiro `[ ]` de `automacao/bergvann/ideias.md` que não tenha saído. **Rodízio (09/12/2026)**: um dia produto (seção
  PRIORIDADE, P…), um dia tema da fila programada (B…: doença, aplicação/bico, manejo, plantio, defensivo). Pule os marcados RESERVADO.
- **Estilo**: o do `CLAUDE.md` (MODELO ATUAL DOS 3 CANAIS), 45 a 60 s, só o narrador "Voz 1". A "loucura" do Zé é a prática agronômica certa, ou o
  erro dele é o gancho. O número da pesquisa aparece num objeto do cenário com a fonte curta. O produto entra como parte da solução em 1–2
  falas, com a **embalagem desenhada em 2D** na mão do personagem (foto em `public/bergvann/produtos/`). Sem pergunta gigante, onomatopeia
  escrita nem loop. Texto do quadro raio-X nunca na faixa da legenda (terço de baixo).
- **Fim obrigatório** na voz: "Consulte sempre o rótulo, a bula e um engenheiro agrônomo." + cartão de 1,5–2 s com a logo
  (`public/bergvann/logo.png`, modelo `src/videos/bergvann`).
- **Fatos**: Embrapa, universidade, MAPA. Produto: página em `automacao/bergvann/catalogo_paginas/`, resumo em `catalogo.md` e dados em
  `automacao/bergvann/pesquisa_produtos.md` (✅ pode usar; ⚠️ = dado do fabricante; ❌ não usar). Sem dose, sem preço, sem porcentagem de ganho.
- **Mais regras de conteúdo e legenda**: `automacao/bergvann/roteiros.md` (o bloco "ESTILO NOVO" do topo ganha do resto do arquivo) e
  roteiros por produto em `automacao/bergvann/roteiros_produtos.md`.
- **Legenda do post**: linha 1 = a PERGUNTA do título; pergunta de comentário com duas opções; #Bergvann + assunto + cultura + #agro + #vocesabia.
- **Produção**: `automacao/regras/producao.md`, com pasta `episodios/bergvann-<slug>/` e composição `Bergvann<Slug>`.
- **Capa e agendamento**: `automacao/regras/publicar.md` (`--brand "BERGVANN"`, `instagramCoverUrl`).
- **Registro**: `[x]` em `ideias.md`, linha em `automacao/bergvann/publicados.md` e em `automacao/capas.md`, commit, push e aviso ao dono.
