# Passagem para a conversa nova (escrita em 01/01/2027, 13h)

O dono pediu: "Sim, prepara a passagem depois da entrega". A conversa antiga ficou comprida e cada mensagem nela gasta mais do limite.
Regras, receitas, filas e código estão no repositório: comece pelo `CLAUDE.md`. Aqui só o que está em andamento.

## 1. Tarefas agendadas a trazer (criar aqui, conferir, e só então desligar a antiga; desligar, não apagar)
Leia o texto de cada uma com `get_trigger`, crie uma igual que dispare nesta conversa e desligue a antiga com `update_trigger` enabled=false.
Crie primeiro a que dispara antes. Se alguma já tiver disparado na conversa antiga, não repita.
| Antiga | O que faz | Quando |
|---|---|---|
| `trig_014oA7VYM6pixKPTXhuivZWh` | vídeos do dia: 22h37 TikTok de amanhã, 3h37 YouTube de hoje, 12h37 entrega | todo dia |
| `trig_01VKACJ4g4Vh4ynib2VGnAdV` | pesquisa semanal (10 créditos vidIQ) + campeões do `metodo_outlier.md` | segunda 9h43 |
| `trig_013ESAvfkShd1Tf2DRZGUY43` | resultado dos testes | uma vez, 06/01 10h13 |

Na cópia dos vídeos do dia, diga que o vídeo longo é o de peixe, uma etapa por dia depois da entrega, e que o tema do YouTube é "o próximo não feito
da ORDEM NOVA, no fim de automacao/semana_2027-01-02.md".

## 2. Situação em 01/01/2027
- Entregues em 01/01, mas **o dono deixou para postar em 02/01**: Bergvann "Cadê o nódulo?!" e YouTube "Vaca come ímã?!". Não refaça.
- **02/01:** TikTok T2 "Telefone na vaca" (em produção desde 01/01, 22h40), entrega 12h30 a 17h, post 20h45. YouTube do dia é o do ímã, já entregue.
- **03/01:** YouTube "Tilápia que come os filhotes" (roteiro 5; produzir 02/01, 3h37, um dia adiantado) e TikTok T3 "Porco x cobra".
- Próximo reel da Bergvann: P10 OPIFOL, só depois dos dois do dia e se o limite deixar.
- Limite da semana: 7% às 13h de 01/01 (renova 08/01, 11h). Cada vídeo gasta de 2 a 3,5%. Dois vídeos ao mesmo tempo levaram o limite de 5 horas a 67%:
  faça um de cada vez.

## 3. Perguntas em aberto (não vire regra sem o dono dizer)
- Vídeo longo: DECIDIDO em 01/01, começa pelo de peixe. Próxima etapa: a 0 (roteiro para o ok do dono), em 02/01 depois da entrega. Ver `video_longo.md`.
- Bergvann: depois de 01/01, só quando sobrar limite (o que vale hoje) ou dias fixos?
- Canais novos sem rosto: em estudo, ver `canais_novos.md`; falta ele escolher o tema.
- Comédia do milho: vira formato? C2 e C3 estão guardadas em `comedia_roca.md`.
- Folclore segue parado, mas "Rastro de quem?!" fez 9,6 mil no YouTube em ~26 h: mostrar ao dono quando falar de temas.
- Falta o print do dono com "escolheram assistir x deslizaram" da carpa.

## 4. Jeito de conduzir
- Equipe de 3 por vídeo: produtor, capa (sonnet), revisor novo. Use o tipo `general-purpose` mandando ler `automacao/agentes/`. Conserto: o mesmo
  produtor e o mesmo revisor, por `SendMessage`. Vale a regra do `revisor.md`: 3 LEVES reprovam.
- Defeitos que mais voltaram: legenda em rosto ou mão; coisa na frente do rosto; objeto cortado na borda; mão longe do objeto; emenda com piscada ou
  nuvem pulando; `align.py` dividindo errado fala com citação (comparar com o volume da voz).
- A voz nunca é conferida de ouvido (a transcrição não funciona aqui): sempre peça ao dono para ouvir antes de postar.
- Sites de fonte costumam não abrir aqui: diga ao dono quando o fato foi visto só em trecho de busca.
- Entrega: `SendUserFile` com vídeo e capa, e o texto em blocos de copiar. Nunca publicar nem agendar post.
- Fale com o dono em português simples e curto.

## 5. Atalhos
- Quadros de teste: `scripts/quadros_teste.sh`. Onde um ponto cai na tela: `scripts/onde_cai.py`.
- Consertar um pedaço: tire de `out/<slug>/final` só os `seg_*.mp4` mexidos, rode de novo o `scripts/render_paralelo.sh` e junte com
  `scripts/junta_trechos.py`.
- `out/` e os `.wav` não vão para o Git: numa máquina nova, vídeo antigo só refazendo o render.
