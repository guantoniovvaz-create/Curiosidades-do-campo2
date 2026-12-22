# Piloto "O Zé enterrou 30 moringas" — formato "o doido que tinha razão" (22/12/2026)

Primeiro vídeo feito com o método dos canais virais estudados (@duendeescondido e @eutefaloo; resumo em
`automacao/estudo_metodo_viral.md`). Mesmo motor e mesmo narrador do modelo aprovado "Manga com leite".
**Piloto: vai para o dono ver antes de qualquer agendamento.**

- Composição `ViralMoringa` (`src/videos/viralMoringa`), áudio `audio_moringa/`, 59,4 s, 194 palavras (3,26 palavras/s).
- Receita aplicada: o "doido" faz uma coisa que parece besteira (enterrar moringa) → rival bonito e certinho
  (Tonho: mangueira nova, regador de bico, água 2x por dia) → zombaria e apelido que pega ("horta do cemitério") →
  semente plantada cedo (a moringa da cozinha "suada") → virada "Então o sol apertou" (~51%) → 3 degraus de tempo
  mostrados no cenário (folhinha SETEMBRO / OUTUBRO / NOVEMBRO) → o jeito do rival quebra (terra rachada, couve
  deitada igual pano de prato) → revelação (30 couves verdinhas) → segundo "Veja bem" com a comparação de casa
  (a moringa da cozinha) → placar com objeto (o leitão da aposta) → fecho seco de callback (o Tonho levando duas moringas).

## Narração (lines.tsv)

| # | Bloco | Texto |
|---|---|---|
| 01 | Gancho absurdo | O Zé enterrou trinta moringas no meio da horta. Cheias de água. E tampou com pedra. |
| 02 | Veja bem + contexto | Veja bem: o rádio avisou três meses sem chuva. Couve na seca vale ouro. |
| 03 | Aposta | Então o Tonho apostou o leitão: quem tivesse mais couve no fim da seca, ganhava. |
| 04 | Rival bonito | O Tonho caprichou: mangueira nova, regador de bico, água duas vezes por dia. |
| 05 | Zombaria | E riu da horta do Zé: "Isso é horta ou cemitério de moringa?" |
| 06 | Semente | O Zé só encheu um copo na moringa da cozinha: "Prova. Tá geladinha." |
| 07 | Apelido + semente | A vila apelidou de horta do cemitério. E na cozinha, a moringa do Zé vivia suada. |
| 08 | Virada | Então o sol apertou. |
| 09 | Degrau 1 | Em setembro, a água do Tonho secava antes do almoço. |
| 10 | Degrau 2 | Em outubro, a terra dele rachou em quadradinhos. |
| 11 | Degrau 3 | Em novembro, a couve dele deitou no chão, mole igual pano de prato. |
| 12 | Revelação | O Tonho pulou a cerca do Zé… e travou: trinta pés de couve verdinha, cada um abraçado numa moringa. |
| 13 | Veja bem 2 (porquê) | Veja bem: barro tem furinho. A água sua devagar pela parede, igual na moringa da cozinha, direto na raiz, onde o sol não alcança. |
| 14 | Placar + callback | O Tonho entregou o leitão… e voltou pra casa com uma moringa debaixo de cada braço. |

## Fatos e fontes (só na descrição, nunca na voz)

- **Irrigação por potes de barro enterrados** (no mundo, "olla"/"pitcher irrigation"): o pote poroso cheio d'água é
  enterrado até o gargalo, com tampa; a água passa devagar pela parede de barro para a terra em volta, na zona das raízes,
  com pouca perda por evaporação. É o mesmo motivo de a moringa da cozinha "suar" e manter a água fresca.
- **Embrapa Semiárido (CPATSA), Boletim de Pesquisa nº 10 (1982), "Irrigação por potes"**
  (infoteca.cnptia.embrapa.br/infoteca/handle/doc/133217): com melancia, melão e caupi, os potes gastaram de 22 a
  25 vezes menos água do que a irrigação por sulco.
- **Embrapa Amazônia Oriental, IrrigaPote**: cerca de 3,5 L por pote por dia.
- **Não usar**: os "90% de economia" que circulam em reportagens (sem fonte conferida).
- A história (aposta, leitão, vizinhos) é ficção; a técnica é real e antiga.

## Cenas (38 planos, corte médio de 1,56 s)

| Início (s) | Lugar | O que se vê |
|---|---|---|
| 0,0 | horta do Zé, sol a pino | o Zé com a moringa no colo; fileiras de pedra até o fundo; a moringa e a pá do lado do buraco |
| 1,85 | de cima | as 30 pedras em grade, a horta do Tonho do lado |
| 2,55 | macro | o gargalo cheio d'água; a pedra desce e tampa (tremida) |
| 4,6 | cozinha | o rádio de válvula na mesa, o Zé sentado atrás, preocupado |
| 6,35 | horta | o Zé de mão na testa olhando o céu sem nuvem |
| 7,55 | venda da vila | lousa "COUVE — TÁ EM FALTA" |
| 9,05–12,0 | terreiro | a aposta: o Tonho segura o leitão na corda (plaquinha APOSTA no pescoço), o Zé aceita |
| 13,25–18,1 | horta do Tonho | todo prosa; a mangueira nova brilhando; regando com o regador de bico; regando de novo no fim da tarde |
| 18,1–21,7 | cerca do meio | o Tonho rindo; plano rente às pedras ("cemitério"), crash zoom em "cemitério" |
| 21,7–25,55 | cozinha | a moringa suando; o Zé enche o copo; o Tonho bebe e arregala o olho |
| 25,55 | cerca da frente | a vila rindo, a placa pendurada "HORTA DO CEMITÉRIO" |
| 27,75 | cozinha | a moringa bem de perto, gotas escorrendo (a semente) |
| 30,3 | céu | o sol a pino; a lente fecha em "apertou" |
| 31,7–41,2 | folhinha + horta do Tonho | SETEMBRO → poças sumindo, Tonho suando; OUTUBRO → terra rachada de cima; NOVEMBRO → couve deitada, o pano de prato na cerca |
| 41,2–47,2 | horta do Zé | o pulo da cerca; crash zoom em "travou"; a horta enorme e verde; a couve abraçando a pedra |
| 47,2–54,75 | corte da terra | a moringa cortada ao meio, poros do barro, a água saindo pela parede e molhando a terra, raízes abraçando o pote; corte de volta para a moringa da cozinha |
| 54,75 | terreiro | a corda do leitão passa da mão do Tonho para a do Zé (tremida) |
| 56,45 | estrada | o Tonho indo embora com uma moringa debaixo de cada braço; o Zé rindo com o leitão |

## Capa e título (sugestão para quando o dono aprovar)

- Título (estilo dos canais estudados: conta o ato absurdo, sem "ep."): **ENTERROU 30 MORINGAS NA HORTA**.
- Capa 3D por IA: o Zé ajoelhado enterrando uma moringa, o Tonho com a mangueira de cara de deboche; título "ENTERROU|30 MORINGAS?!".
