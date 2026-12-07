# C03 — Causos do Zé: "A cobra de fogo do brejo" — ROTEIRO PRONTO (variante CONTO NA VARANDA + folclore)

Status: **roteiro pronto para produzir** (escrito em 07/12/2026). Primeiro causo da variante "Conto na varanda"
(seção "Causos do Zé" → "Conto na varanda" de `ESTILO_2D.md`): o Zé conta uma lenda para os netos Juca e Nina, com
o Doutor Gustavo na varanda. A rotina confere os fatos de novo, gera as vozes e segue os passos 4–10 do `CLAUDE.md`.
Alvo 45–55 s; 14 falas, ~190 palavras. Se a voz montada passar de 58 s, encurte as falas do narrador.

## Fatos e fontes
- Boitatá: lenda de origem indígena (tupi), "cobra de fogo" que protege a mata; já registrada pelo padre José de
  Anchieta em 1560, ligada ao fogo-fátuo. Câmara Cascudo, *Dicionário do Folclore Brasileiro*; resumo:
  https://www.todamateria.com.br/boitata/
- Fogo-fátuo: em brejos, a matéria orgânica que apodrece sem oxigênio libera gases (metano e fosfina/difosfano); a
  fosfina e o difosfano podem se inflamar sozinhos em contato com o ar e acender o metano numa chama fraca, azulada.
  É a explicação mais aceita, mas **o mecanismo ainda é discutido** (por isso a fala 10).
  Chemistry World, "Phosphine": https://www.chemistryworld.com/podcasts/phosphine/3007120.article
  National Geographic, bogs/fens folklore: https://www.nationalgeographic.com/environment/article/bogs-fens-wetlands-folklore
- Não dizer que a luz "persegue" quem corre (não há fonte boa); a fala 03 só diz que ela "começou a andar" — é a
  memória do menino Zé dentro da lenda.

## Personagens e vozes
- Netos **Juca** (~9 anos) e **Nina** (~7 anos): sem voz própria — o narrador conta o que eles dizem (fala 12 é o
  narrador citando a Nina). Desenho na regra "Conto na varanda".
- Zé menino no flashback: mesmo Zé sem bigode, rosto redondo, chapeuzinho de palha, ~0,7 da altura.

## Batidas
1. Gancho (0–3 s): close do Zé velho na cadeira de balanço iluminado pelo lampião, olhos arregalados; atrás, no
   escuro do brejo, uma luz azul. Plaquinha "CAUSOS DO ZÉ".
2. Varanda à noite: netos no chão em cima de uma esteira, o Gustavo encostado na coluna com uma caneca, cachorro
   caramelo deitado, mariposas no lampião.
3. Flashback (falas 02–05) em tom de lembrança (cor quente desbotada + vinheta + grão leve): o menino Zé com a
   enxadinha voltando do pasto no crepúsculo, brejo com taboa e sapos, a luz azul acendendo sobre a água, o menino
   correndo e a bota ficando presa na lama.
4. Volta à varanda (fala 06): Nina de olhos arregalados, Juca de braço cruzado olhando pro Gustavo.
5. "Veja só:" (falas 08–09): corte para o estúdio/raio-X do brejo — folhas afundando, bolhas subindo do lodo
   (setas "SEM AR"), uma bolha estoura na superfície e acende uma chaminha azul.
6. Fala 10: a chama azul se apaga e vira o desenho do Boitatá num livro de lendas na mão do Gustavo.
7. Virada final: close da Nina, close do Zé que ri; último plano: o brejo à noite com a bota velha fincada na lama,
   iluminada por uma luzinha azul (fim na piada, sem loop).

## Plaquinhas (TAGS)
- "CAUSOS DO ZÉ" (marca da série, 0–1,5 s)
- "LENDA DO BOITATÁ" (fala 04)
- "BREJO SOLTA GÁS" (fala 08)
- "CHAMA AZUL FRAQUINHA" (fala 09)

## Palavras-chave amarelas (KEYWORDS)
cobra, fogo, brejo, Boitatá, fogo-fátuo, gás, metano, azulada, bota

## Cenário
Varanda da casa de tábuas à noite (lampião, cadeira de balanço, esteira, vaso de samambaia, cachorro), quintal
escuro com vaga-lumes, brejo ao fundo com taboa, neblina rasteira e céu estrelado sem lua. Flashback: mesmo brejo
40 anos antes, no crepúsculo laranja-arroxeado, cerca de estacas, sapos, garça. Reaproveitar `LIGHTS`/`mixLight` de
`src/videos/palha2d` para a noite e o crepúsculo.

## Capa
- Assunto: chama azul em forma de cobra sobre a água (registrar `boitata` em `src/capa/subjects.ts`; desenho
  simpático, nada assustador).
- `--props='{"subject":"boitata","who":"ze","expr":"shock","bg":"roxo","flip":true}'`
- `thumb.py --text "COBRA DE|FOGO?" --tag "CAUSOS DO ZÉ"`

## Post
- Título: "A COBRA DE FOGO #shorts #causosdoze #folclore #boitata #agro" (TikTok: #aprendanotiktok no lugar de #shorts).
- Descrição: "O Seu Zé conta pros netos a noite em que viu o Boitatá — e o Doutor Gustavo explica a luz de
  verdade por trás da lenda. Palavras-chave: Boitatá, fogo-fátuo, folclore brasileiro, brejo, metano, lenda." +
  "Seu Zé e o Doutor Gustavo são personagens; a ciência é de verdade." + fontes.
- Primeiro comentário: "Qual lenda seu avô contava na varanda? Siga para mais Causos do Zé."
