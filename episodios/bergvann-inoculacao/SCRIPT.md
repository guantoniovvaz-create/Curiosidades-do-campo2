# Bergvann B05 — "Inoculação da soja" (REEL DE TESTE, 08/12/2026 — não publicado, aguardando o dono)

Formato: problema → produto como solução (pedido do dono), molde curto com loop, 40,0 s de voz + 2,4 s de cartão
com a logo da Bergvann (`public/bergvann/logo.png`, recortada do catálogo 2026). Composição `BergvannInoculacao`
(`src/videos/bergvann/`), áudio em `audio_bergvann_inoc/`.

## Fatos (conferidos)
- Inoculante de soja = bactérias vivas (*Bradyrhizobium*) que formam nódulos na raiz e fixam o nitrogênio do ar
  para a planta (FBN). Sol, calor e demora entre inocular e semear matam as bactérias; semear logo após a
  inoculação (no máximo 24 h) e fazer a inoculação como último passo do tratamento de sementes.
  — Embrapa, "Boas práticas de inoculação" (alice.cnptia.embrapa.br/alice/bitstream/doc/1020357/1/BoasPraticasdeInoculacao.pdf)
- Nódulo ativo é rosado/avermelhado por dentro (leghemoglobina); branco/esverdeado = não está fixando. — mesma fonte.
- Reinocular todo ano dá ganho mesmo em área que já tem bactéria no solo (sem citar porcentagem). — Embrapa Soja
  (doc. coinoculação 964713 e "Boas práticas").
- Produtos (catálogo Bergvann 2026, pp.11–12): RIZOLIQ LLI (Syngenta) — inoculante longa-vida com *Bradyrhizobium*,
  permite pré-inoculação; PREMAX (Syngenta) — protetor bacteriano das bactérias do inoculante na semente; associação
  documentada no catálogo. Sem dose, sem preço, sem prazo em dias na fala.

## Falas (lines.tsv; 4ª coluna = grafia para a voz)
Ver `lines.tsv`. Fecho: "Consulte sempre o rótulo, a bula e um engenheiro agrônomo."

## Plaquinhas
NITROGÊNIO DO AR · SEMENTE NO SOL · BACTÉRIA VIVA · PLANTE NO MESMO DIA · ROSADO = TRABALHANDO · BRANCO = PARADO ·
INOCULE TODO ANO · RIZOLIQ LLI · + PREMAX · PRÉ-INOCULAÇÃO

## Observações da produção
- O crédito pago da Fish Audio acabou: vozes geradas com o modelo gratuito `s2.1-pro-free` (mesmas vozes N/Z/G) e,
  sem ASR, tempos das palavras estimados pela energia da fala (`audio_bergvann_inoc/align.py`).
