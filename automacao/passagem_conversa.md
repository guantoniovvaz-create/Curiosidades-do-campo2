# Passagem para a conversa nova (escrita em 28/12/2026)

O dono pediu para continuar em outra conversa ("depois que termina o vídeo vamos fazer em outro"), porque a antiga ficou muito comprida e
gasta mais do limite. Regras, receitas, filas e código já estão no repositório: comece pelo `CLAUDE.md`. Aqui só o que estava em andamento.

## 1. Tarefas agendadas: FEITO em 28/12/2026, 11h52 (não repita)
As três já disparam na conversa nova; as antigas estão desligadas, não apagadas.
- `trig_014oA7VYM6pixKPTXhuivZWh`: vídeos do dia, 22h37 (Bergvann), 3h37 (canal) e 12h37 (entrega + etapa do vídeo longo).
- `trig_01VKACJ4g4Vh4ynib2VGnAdV`: pesquisa semanal, segunda 9h43 (10 créditos do vidIQ). Próxima: 04/01/2027.
- `trig_013ESAvfkShd1Tf2DRZGUY43`: resultado dos testes, uma vez, 06/01/2027 10h13.

## 2. Próximos vídeos
Os dois de 28/12 já foram entregues ao dono (barril 18h30 e Curupira 20h45). Não refaça.
- **29/12, 18h30, Bergvann:** o próximo da fila é o P09 NUELLO AZO (`automacao/bergvann/ideias.md`).
- **29/12, 20h45:** piloto do milho (C1, `automacao/comedia_roca.md`), ok do dono em 28/12. Em 30/12 segue o N03 Mula sem Cabeça.
- Entrega dos dois entre 12h30 e 17h, todo dia.

## 3. Perguntas em aberto (não vire regra sem o dono dizer)
- Comédia da roça: depois do piloto, perguntar se o formato (com texto na tela e fala de personagem) continua.
- Carpas, drone, Curupira e barril: o dono disse em 28/12 que já postou; faltam os links.
- A assinatura do Upload-Post não foi paga: o envio por lá para em 02/01/2027. Não atrapalha, porque o dono posta à mão.

## 4. Atalhos aprendidos
- Quadros de teste: `scripts/quadros_teste.sh`. Onde um ponto cai na tela: `scripts/onde_cai.py`.
- Consertar um pedaço do vídeo pronto: tire de `out/<slug>/final` só os `seg_*.mp4` mexidos, rode de novo a mesma linha do
  `scripts/render_paralelo.sh` e junte com `scripts/junta_trechos.py`.
- `out/` e os `.wav` não vão para o Git: numa máquina nova, vídeo antigo só refazendo o render.
- Pico de som acima de -1 dBFS: `alimiter` com `limit=0.72` em 192 kHz resolve sem mudar o volume geral.
