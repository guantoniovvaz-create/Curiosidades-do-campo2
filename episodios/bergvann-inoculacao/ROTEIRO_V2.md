# B05 "Inoculação da soja" — ROTEIRO V2 na linha da @arquivoagro (versão produzida para teste, 08/12/2026 — não publicada)

Formato novo (`automacao/bergvann/roteiros.md` → "Linha editorial NOVA"): erro comum → mecanismo por dentro →
metáfora → "alguém mediu?" → nuance → produto do catálogo → regra prática + pergunta → logo. ≈ 70–80 s.

História (versão produzida, 80 s + logo): o causo do Seu Zé — tratou tudo junto às 6h, a plantadeira quebrou e a
semente passou o dia no sol; "pus o dobro de inoculante!" → por quê (bactéria viva = fermento de pão; fungicida) →
nódulo rosado × branco → "alguém mediu?" (Embrapa) → "então nunca pode tratar antes?" → produto do catálogo →
piada: na safra seguinte a plantadeira quebra de novo e o Zé nem liga ("dentro do prazo do rótulo, Seu Zé") →
regra + enquete → fecho + logo. Falas em `lines_v2.tsv` (áudio `audio_bergvann_inoc2/`); plaquinhas e cenas em
`src/videos/bergvann/story.ts`. A boca dos bonecos abre pelo volume da voz (`mouth.json`).

| # | Quem | Fala |
|---|---|---|
| 00 | N | Você caprichou na inoculação da soja. Quarenta dias depois, arranca uma planta, e a raiz tá pelada. |
| 01 | N | Foi o que aconteceu com o Seu Zé. Às seis da manhã, ele tratou a semente: fungicida, inseticida e inoculante, tudo junto. |
| 02 | N | Aí a plantadeira quebrou, e a semente passou o dia no sol. |
| 03 | Z | Plantei no outro dia! E ainda pus o dobro de inoculante! |
| 04 | G | Não faltou inoculante, Seu Zé. As bactérias morreram antes de chegar na terra. |
| 05 | G | Inoculante é que nem fermento de pão: é vivo. Esquentou demais, o pão não cresce. |
| 06 | G | E alguns fungicidas do tratamento também matam a bactéria, se ficarem muito tempo juntos. |
| 07 | G | Viva, ela entra na raiz e faz o nódulo. Veja só: cortou e tá rosado por dentro? Tá puxando nitrogênio do ar pra soja. |
| 08 | G | Branco ou verde? Tá parado, e a soja passa fome. |
| 09 | Z | Isso é conversa de técnico, ou alguém mediu? |
| 10 | G | A Embrapa mediu. Semente tratada na indústria guardou bactéria viva por mais dias do que a tratada na mão. |
| 11 | G | E inocular todo ano, mesmo onde já tem bactéria, deu cerca de oito por cento a mais de grão, em quatro ensaios. |
| 12 | Z | Então nunca pode tratar antes? |
| 13 | G | Pode, com o inoculante certo. O RIZOLIQ LLI é longa-vida, feito pra pré-inoculação, e o PREMAX protege as bactérias na semente. |
| 14 | N | Na safra seguinte, a plantadeira quebrou de novo. |
| 15 | Z | Pode quebrar à vontade! |
| 16 | G | Dentro do prazo do rótulo, Seu Zé. |
| 17 | N | A regra: inoculante comum vai por último, e planta no mesmo dia. Precisa adiantar? Longa-vida com protetor. |
| 18 | N | Comenta aí: você inocula na hora, ou compra a semente tratada? |
| 19 | N | Consulte sempre o rótulo, a bula e um engenheiro agrônomo. |

Legenda do post: "Você sabia que a semente mais bem tratada pode estar com a bactéria morta? 🌱🦠 / Inoculante é
bactéria viva: sol, calor e alguns produtos do tratamento químico matam antes de plantar. Em quatro ensaios da
Embrapa, reinocular todo ano deu cerca de 8% a mais de grão. / Fonte: Embrapa Soja."

## Fatos e fontes (conferir no PDF antes de produzir)
- Reinoculação anual: +8,4% (222 kg/ha) em média de quatro ensaios; coinoculação com *Azospirillum*: +16,1% —
  Hungria et al., Embrapa Soja, "Tecnologia de coinoculação da soja com Bradyrhizobium e Azospirillum"
  (alice.cnptia.embrapa.br/bitstream/doc/964713/1/...).
- Tratamento industrial manteve mais células viáveis até seis dias do que a aplicação manual; alguns fungicidas e
  inseticidas de semente reduzem a sobrevivência; mínimo citado de ~10^5 células viáveis por semente — Embrapa,
  "Recuperação e sobrevivência de Bradyrhizobium em sementes de soja tratadas com fungicidas e inseticidas"
  (alice.cnptia.embrapa.br/alice/bitstream/doc/971184/1/...).
- Semear logo depois de inocular; inoculação como último passo; sol/calor matam — Embrapa, "Boas práticas de
  inoculação" (doc 1020357).
- Nódulo rosado por dentro = ativo (leghemoglobina).
- Ressalva honesta (não vai na fala): resumo da 40ª Reunião de Pesquisa de Soja (2026) relata safras com seca em que
  a reinoculação não mudou a produtividade — por isso a fala diz "em quatro ensaios", não "sempre".
- Produtos: catálogo Bergvann 2026 pp.11–12 (RIZOLIQ LLI, PREMAX; associação documentada). Sem prazo em dias na fala.
