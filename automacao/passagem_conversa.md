# Passagem para a conversa nova (escrita em 28/12/2026)

O dono pediu para continuar em outra conversa ("depois que termina o vídeo vamos fazer em outro"), porque a antiga ficou muito comprida e
gasta mais do limite. Regras, receitas, filas e código já estão no repositório: comece pelo `CLAUDE.md`. Aqui só o que estava em andamento.

## 1. Tarefas agendadas: FEITO em 28/12/2026, 11h52 (não repita)
As três já disparam na conversa nova; as antigas estão desligadas, não apagadas.
- `trig_014oA7VYM6pixKPTXhuivZWh`: vídeos do dia, 7h37 e 22h37 (Brasília).
- `trig_01VKACJ4g4Vh4ynib2VGnAdV`: pesquisa semanal, segunda 9h43 (10 créditos do vidIQ). Próxima: 04/01/2027.
- `trig_013ESAvfkShd1Tf2DRZGUY43`: resultado dos testes, uma vez, 06/01/2027 10h13.

## 2. Próximos vídeos
Os dois de 28/12 já foram entregues ao dono (barril 18h30 e Curupira 20h45). Não refaça.
- **29/12, 18h30, Bergvann:** o próximo da fila é o P09 NUELLO AZO (`automacao/bergvann/ideias.md`).
- **29/12, 20h45:** perguntei se o teste do milho (C1, `automacao/comedia_roca.md`) entra no lugar do "Nesse mundo". **Sem resposta ainda**; sem ela,
  segue o N03 Mula sem Cabeça (`automacao/nesse_mundo.md`).

## 3. Perguntas em aberto (não vire regra sem o dono dizer)
- "Entregar os vídeos até as 17h" (28/12): só hoje ou todo dia?
- Romãozinho na fila do "Nesse mundo"? (`automacao/hashtags.md`, pesquisa de 28/12)
- Comédia da roça: texto na tela e fala de personagem fogem das regras de hoje; decidir no teste.
- Ele postou à mão as carpas e o drone de 27/12, o Curupira e o barril de 28/12? Quando ele contar, mude para "publicado" com o link.
- A assinatura do Upload-Post não foi paga: o envio por lá para em 02/01/2027. Não atrapalha, porque o dono posta à mão.

## 4. Atalhos aprendidos
- Quadros de teste: `scripts/quadros_teste.sh`. Onde um ponto cai na tela: `scripts/onde_cai.py`.
- Consertar um pedaço do vídeo pronto: tire de `out/<slug>/final` só os `seg_*.mp4` mexidos, rode de novo a mesma linha do
  `scripts/render_paralelo.sh` e junte com `scripts/junta_trechos.py`.
- `out/` e os `.wav` não vão para o Git: numa máquina nova, vídeo antigo só refazendo o render.
- Pico de som acima de -1 dBFS: `alimiter` com `limit=0.72` em 192 kHz resolve sem mudar o volume geral.
