# Reel da Bergvann — "BARRIL QUEBRADO ENCHE?!" (TRINADOR MZ + TRINADOR K MAX, P08, 28/12/2026, 18h30, só Instagram @bergvann_)

Fórmula "o doido que tinha razão": o laranjal passa fome, e o **Doutor Gustavo** manda o Zé encher um barril quebrado. O Tonho aposta que enche. Três
escaladas (1 balde, 10 baldes, caminhão-pipa), sempre vazando pela mesma tábua curta. A tábua curta é o nutriente que falta (Lei do Mínimo).

- Composição `Trinador` (`src/videos/trinador`), áudio `audio_trinador/`, 60,93 s (1828 quadros), narrador "Voz 1", mais o cartão da logo (59,2 s em diante).
- Tom: laranjal ao sol da tarde, cor viva, água de verdade, graça na cara do Tonho. No fim (s35 em diante) o laranjal está verde e carregado.

## Falas (tempo da voz montada)
| # | s | Texto |
|---|---|---|
| 01 | 0,15–4,18 | O laranjal do Zé tava passando fome… e o doutor mandou ele encher um barril quebrado! |
| 02 | 4,38–9,21 | Veja bem: o Zé já tinha jogado três carroças de adubo, e a folha continuava amarela. |
| 03 | 9,37–13,50 | Aí o Doutor Gustavo trouxe um barril com uma tábua curta: "Enche até a boca." |
| 04 | 13,70–16,89 | O Tonho riu, e apostou o boné: "Isso eu encho num minuto!" |
| 05 | 17,14–19,82 | Jogou um balde. A água vazou pela tábua curta. |
| 06 | 20,02–22,36 | Jogou dez. Vazou pela tábua curta. |
| 07 | 22,58–26,07 | Trouxe o caminhão-pipa… e vazou tudo pela mesma tábua curta! |
| 08 | 26,49–30,37 | Então o doutor pegou uma folha amarela e falou: "Tá aqui a sua tábua curta, Zé." |
| 09 | 30,61–36,28 | Veja bem: a planta é que nem barril. Cada nutriente é uma tábua, e ela só enche até a mais baixa. |
| 10 | 36,46–39,38 | A análise da folha mostrou: faltava zinco e manganês. |
| 11 | 39,50–43,33 | E é comum: de cada dez amostras, quase quatro tinham zinco de menos. |
| 12 | 43,51–46,87 | Por isso o TRINADOR MZ leva zinco e manganês direto na folha. |
| 13 | 47,03–50,99 | E pra soja, que pede potássio na hora de encher o grão, tem o TRINADOR K MAX. |
| 14 | 51,29–55,71 | Com a tábua no lugar, o barril encheu até a boca… e o Tonho pagou a aposta com um banho! |
| 15 | 56,13–59,18 | Consulte sempre o rótulo, a bula e um engenheiro agrônomo. |

Segundo de cada palavra: `captions.json`; momentos-chave: `trajetos.ts` (`T`).

## Fatos e fontes (conferidos por busca em 27/12; as páginas não abrem direto desta máquina, a busca trouxe o trecho)
- **Lei do Mínimo e o barril de tábuas**: a ripa mais curta define a capacidade — Epagri, "Leis básicas da fertilidade do solo"
  (https://ciram.epagri.sc.gov.br/ciram_arquivos/cebola/acervo/Leis_Basicas_da_Fertilidade_do_Solo.pdf) para a lei; a comparação do barril está na revista
  da Epagri (https://publicacoes.epagri.sc.gov.br/rac/article/download/1098/989/6761). Ressalva da Embrapa Arroz e Feijão: a lei é uma
  simplificação, porque outros fatores também limitam; por isso a voz fala de nutriente, e o post manda fazer análise.
- **Zinco e manganês são os que mais faltam no laranjal**: levantamento do IAC com amostras de folha: abaixo do adequado, 36,7% em zinco, 22,4% em manganês e
  8,2% em boro; a correção de zinco e de manganês "deve ser feita via pulverização foliar" — Notícias Agrícolas (https://www.noticiasagricolas.com.br/noticia/267544)
  e Cultivar (https://www.revistacultivar.com.br/noticias/levantamento-do-iac-mostra-que-micronutrientes-balanceados-beneficiam-a-produtividade-e-a-qualidade-dos-citros).
  "Quase quatro em cada dez" = 36,7%.
- **Sintoma**: amarelo entre as nervuras, com a nervura verde, nas duas faltas — Universidade da Flórida, UF/IFAS (https://ask.ifas.ufl.edu/publication/SS423).
- **Soja e potássio**: 2º nutriente mais absorvido e exportado; a necessidade sobe no enchimento do grão — Embrapa Soja, Documentos 465
  (https://ainfo.cnptia.embrapa.br/digital/bitstream/doc/1169544/1/DOC-465.pdf), conferido em `automacao/bergvann/pesquisa_produtos.md`.
- **TRINADOR MZ**: rótulo (foto do dono): fertilizante mineral misto, via foliar, manganês 7% e zinco 9% (mais N, S, B, Cu, Fe); catálogo p. 42: citros.
  **TRINADOR K MAX**: rótulo: via foliar, potássio com B, S, Mn, Mo e Zn; catálogo p. 43: soja, citros, feijão e outras. Sem dose, sem ganho em porcentagem.
- **Cuidado (vai no post)**: adubo de folha completa, não substitui o adubo do solo; só a análise diz qual é a tábua curta.

## Quem faz o quê (contrato: `src/videos/trinador/contrato.ts`)
| Arquivo | Dono |
|---|---|
| `contrato.ts`, `trajetos.ts`, `planos.ts`, `Trinador.tsx`, som, cartão da logo | direção |
| `pomar.ts`, `barrilao.ts`, `galpao.ts`, `soja.ts` e `cen_*.ts` (classes `Pomar`, `Barrilao`, `Galpao`, `Soja`, cada uma `implements Mundo`) | agente do cenário; depois, acabamento (`aca_*.ts`) |
| `elenco.ts` (`export const cena = (plano, t, u): Sprite[]`) e `elenco_*.ts` | agente dos personagens |

**Do elenco** (cartões 2D): toda gente, baldes na mão, a pá, a folha na mão, o bico e a mangueira na mão do Tonho, o pulverizador costal com o jato de névoa, o martelo e a tábua
nova na mão, o boné (na cabeça e pendurado), o papel da análise na mão (s26), os **sacos** TRINADOR MZ e K MAX, a onda desenhada que cobre o Tonho no s37 (gotas grossas na frente dele).
**Do cenário** (3D): chão, árvores, folha do s07, carroças, **o barril** (com a tábua curta, a água dentro, a água que vaza, a poça, o tombo), baldes no chão e boiando, o
caminhão-pipa e o jato que cai dentro do barril, o papel na bancada (s27), o quadro das dez folhas, a soja e a vagem.

## Planta (metros; câmera olha para -z; x para a direita). Medidas do barril, caminhos e tempos: `trajetos.ts`
**pomar**: laranjal ao sol da tarde, em fileiras que vão até o horizonte (serra, casa e celeiro ao longe). Clareira de terra batida no meio: o **barril** em (0,0,0),
  11 tábuas de madeira com veio e dois arcos de ferro, 1,1 m; uma tábua quebrada a 0,48 m, com a ponta lascada, no ângulo `ANG` (à direita, para a frente). A **laranjeira herói**
  em `PE` (copa de 0,9 a 2,4 m, um galho com a folha em `FOLHA`). `saude(t)` = 0: folha amarela com nervura verde, rala, laranja miúda; 1: verde-escura e carregada de laranja
  grande. Três **carroças** de adubo no s06, em (-1,1, 0, 0,6), (0,2, 0, -0,2), (1,4, 0, -1,0), cada uma com monte de adubo branco-rosado e pá fincada. O **caminhão-pipa** antigo, tanque
  azul, vem por trás à direita (`pipaX(t)`, z -4,2), sem letra nenhuma. Livre de objeto (lugar de gente e câmera): x -1,9..1,9, z -1,1..4,5, menos o barril.
**barrilao**: fundo de fim de tarde dourado e limpo, laranjal borrado longe. Um **barril gigante** (raio 1,5, base no chão em (0,0,0)) com a frente feita das 7 tábuas largas de `TABUAS`
  (símbolo do nutriente **queimado a ferro na madeira**, bem grande: N P K Zn Ca Mg Mn), cada uma de uma altura, subindo do chão num pulo (`sobeTabua`); antes de 32,95 s o barril aparece
  inteiro e fechado. De dentro dele nasce uma laranjeira (copa em y 2,2..3,6). Água azul-clara dentro até `nivel9(t)`; em 35,65 ela chega na tábua do Zn, escorre por ela feito cachoeira e não
  sobe mais; as folhas da laranjeira ficam amareladas.
**galpao**: galpão de madeira da fazenda, sol entrando pela janela, poeira na luz, ferramenta na parede, sacaria. Bancada em (0, 0..0,92, 0) de 1,8 × 0,7 m com lupa, vidrinhos de amostra e a
  **folha de papel do s27** (0,3 × 0,4 m, deitada, topo virado para -z): título "ANÁLISE DE FOLHA", barras N, P, K, Ca, Mg altas e verdes, **Zn e Mn** lá embaixo em vermelho. Parede de
  trás em z -2,0 com um **quadro-negro** (1,5 × 1,1 m, centro (0, 1,75, -1,95)): dez folhas de laranjeira pregadas em 2 fileiras de 5, verdes; `amarelou(i,t)` amarela as três primeiras e
  dois terços da quarta (a parte amarela com a nervura verde); embaixo, a giz: "ZINCO BAIXO: 36,7% · IAC". No s27 e nos s28–s29 não há gente na frente.
**soja**: lavoura verde na altura da cintura até o horizonte, fim de tarde. Perto da câmera, em (0, 0,62, 0), um pé com uma **vagem em corte** (transparente) de 0,22 m com três
  grãos que engordam por `grao(t)`; luz quente nela no s33. Rua entre as fileiras em x -0,5..0,5 para o doutor.

## Planos e ações (câmeras em `planos.ts`)
| id | s | Cenário | Elenco |
|---|---|---|---|
| s01 | 0,0 | barril vazando pela tábua curta, laranjal amarelo | **Zé** (-0,78, 0, -0,05) já virando o balde na boca do barril no 1º quadro, cara de "tô ficando doido?"; **Doutor Gustavo** (-0,3, 0, -1,05) atrás, braço cruzado, calmo; **Tonho** (0,85, 0, -0,5) gargalhando |
| s02 | 1,5 | laranjeira herói murcha, balança, uma folha cai | — |
| s03 | 2,3 | — | o doutor (-0,45, 0, -0,9) aponta para o barril (fora do quadro, à direita e embaixo) em 2,7, sério |
| s04 | 3,1 | esguicho em 3,73 | as mãos do Zé viram o balde por cima (entra da esquerda), bota do Tonho recua |
| s05 | 4,38 | monte de adubo no pé da árvore | Zé (0,05, 0, -0,9) joga pá de adubo no pé da laranjeira (dois movimentos), suado; barril ainda não chegou |
| s06 | 5,9 | três carroças em fila; em 6,35 / 6,49 / 7,0 cada monte some (viraram as carroças) | Zé (-0,1, 0, 1,3) no meio, braços abertos, exausto |
| s07 | 7,65 | folha amarela enorme, nervura verde, treme no vento | o dedo e o olho do Zé, por trás da folha, se couber sem tampar |
| s08 | 9,3 | barril rola deitado (`rola(t)`), fica de pé em 10,8 | o doutor empurra o barril da esquerda para o meio, de lado, mão no barril; o Zé (0,75, 0, -0,6) coça a cabeça |
| s09 | 11,05 | tábua curta de perto | o dedo do doutor entra da direita e bate duas vezes na ponta quebrada (11,53 e 11,82) |
| s10 | 12,5 | barril | o doutor (-0,6, 0, -0,35) entrega o balde para o Zé (0,05, 0, -0,45): passa de uma mão para a outra em 12,9; Zé olha para a câmera, desconfiado |
| s11 | 13,62 | — | **Tonho** (0,75, 0, -0,3) gargalha, mão na barriga |
| s12 | 14,6 | — | Tonho tira o boné (14,65) e pendura na tábua alta mais perto dele (15,1), careca à mostra |
| s13 | 15,55 | — | Tonho careca, convencido, um dedo para cima (boca do `mouth.json`, fala 04, 15,63–16,89) |
| s14 | 17,05 | água sobe (`nivel`) | Tonho (0,55, 0, -0,35) vira o balde no barril (17,4), sorrindo para a plateia; Zé e doutor (-0,8 e -1,2) olham |
| s15 | 18,2 | a água chega na tábua curta e escapa (18,5) | — (só a barriga e a bota do Tonho ao fundo, desfocadas) |
| s16 | 19,95 | dez baldes no chão, um aparece a cada 0,08 s a partir de 20,0 | Tonho em ritmo de corrida vira um balde atrás do outro (3 em 1 s), suando |
| s17 | 21,0 | vaza mais; poça | a bota do Tonho na lama; em 21,6 ele abaixa a cara no quadro e olha a tábua, irritado |
| s18 | 22,5 | caminhão-pipa entra de ré | Tonho (0,5, 0, -1,3) manda vir com o braço, triunfante; Zé tapa um olho |
| s19 | 23,8 | jato cai no barril, barril treme | Tonho (0,8, 0, -0,9) segura a mangueira com as duas mãos em `BICO`, sacudido pela força |
| s20 | 25,05 | cachoeira pela tábua curta, baldes vão embora boiando | Tonho com água na canela, queixo caído (25,6); Zé ergue os pés |
| s21 | 26,45 | o galho balança | o doutor (-0,35, 0, -1,05) arranca a folha de `FOLHA` em 27,1 e traz para perto |
| s22 | 28,05 | barril cheio só até a tábua curta | o doutor (-0,5, 0, -0,3) segura a folha bem em cima da tábua curta (fala 08, boca de 28,82 a 30,3); Zé (0,62, 0, -0,45) entende: olho arregala em 29,6 |
| s23 | 30,55 | barrilão fechado com a laranjeira | — |
| s24 | 32,95 | as tábuas pulam | — |
| s25 | 34,6 | água sobe e para no Zn | — |
| s26 | 36,4 | galpão | o doutor (-0,35, 0, -0,6) atrás da bancada desenrola o papel; Zé (0,45, 0, -0,6) espicha o pescoço |
| s27 | 37,85 | papel na bancada | o dedo do doutor bate no Zn (38,38) e no Mn (38,82) |
| s28 | 39,45 | quadro das dez folhas | — |
| s29 | 41,55 | amarelam uma a uma | — |
| s30 | 43,45 | bancada, sol | o doutor (0, 0, -0,55) põe o saco do **TRINADOR MZ** de pé na bancada, em 44,1, rótulo virado para a câmera, e bate de leve nele |
| s31 | 44,95 | laranjeira herói (ainda amarelada) | Zé (0,1, 0, -0,8), pulverizador costal, luva e óculos, solta névoa fina na copa da laranjeira (para a esquerda), de 45,1 a 46,9 |
| s32 | 47,0 | soja no vento | Zé e doutor pequenos na rua do meio (0, 0, -4), de costas/lado, olhando a lavoura |
| s33 | 48,35 | grão engorda | — |
| s34 | 49,7 | soja | o doutor (0,05, 0, -0,6) com o saco do **TRINADOR K MAX** no braço, rótulo para a câmera em 50,1; soja até a cintura |
| s35 | 51,25 | barril; tábua nova entra (`conserto`) | Zé (0,85, 0, 0,15) martela a tábua nova por cima: batidas em 51,56 e 51,97; laranjal verde |
| s36 | 52,4 | água sobe até a borda, estufa | o reflexo/rosto do Zé e do doutor na borda de trás, olhando, pasmos |
| s37 | 53,85 | transborda, barril tomba para a direita (`tomba`) | Tonho careca (0,95, 0, -0,1) estica o braço para pegar o boné pendurado; 54,75 percebe; a onda cobre ele em 55,37 (`onda`); Zé (-0,85, 0, -0,3) ri, doutor (-0,45, 0, -0,9) tapa o sorriso |
| s38 | 56,05 | laranjal carregado, luz dourada | o doutor (0, 0, -0,3) mostra o **rótulo** do saco do MZ (dedo no rótulo em 56,87); Zé (-0,68, 0, -0,35) concorda; Tonho (0,72, 0, -0,4) encharcado, enrolado numa toalha, boné torto pingando, espirra em 58,1 |

**Legenda**: faixa entre 66% e 74% da altura da tela. Boca, olho e o assunto do plano ficam fora dela.
**Texto na imagem**: só o que está em objeto (símbolo na tábua, papel da análise, quadro-negro, rótulo do saco). Nada no caminhão nem flutuando.

## Os sacos (desenhados em 2D a partir das fotos do dono, `public/bergvann/produtos/`)
- **TRINADOR MZ** (`trinador_mz.jpg`): saco branco com moldura cor de vinho, canto de cima com bolinhas cor-de-rosa; letra "Trinador" preta e "MZ" vinho, grande; "10 kg" no pé.
- **TRINADOR K MAX** (`trinador_k_max.jpg`): saco cor de vinho/magenta com lateral branca curva; "TRINADOR K MAX" em letra branca de contorno preto, em arco; "10 KG".
Letra miúda vira risquinho; nada de registro, dose ou composição inventada.
