# C02 — Causos do Zé: "A vaca que achou o paiol aberto" — ROTEIRO PRONTO (formato Causos do Zé, post das 19h30)

Status: **roteiro pronto para produzir** (escrito em 07/12/2026). A rotina usa este roteiro: confere os fatos de novo,
gera as vozes e segue os passos 4–10 do `CLAUDE.md` no formato "Causos do Zé" (`ESTILO_2D.md`). Alvo 45–55 s;
13 falas, 165 palavras.

## Fatos e fontes
- Sobrecarga de grãos (acidose láctica ruminal aguda): grão em excesso sem adaptação fermenta rápido no rúmen,
  produz ácido lático, o pH cai, os micróbios que digerem fibra morrem e o rúmen para (estase); a vaca fica
  estufada, apática, sem comer, desidrata e pode morrer — é emergência veterinária. Manual Veterinário MSD,
  "Sobrecarga de grãos em ruminantes":
  https://www.msdvetmanual.com/pt/digestive-system/doenças-do-pré-estômago-em-ruminantes/sobrecarga-de-grãos-em-ruminantes
- Milho é o grão mais associado ao problema; a prevenção é a adaptação gradual ao concentrado e não deixar o gado
  ter acesso livre ao grão. Embrapa Pecuária Sudeste (via Canal Rural):
  https://www.canalrural.com.br/pecuaria/dieta-rica-em-concentrado-pode-levar-os-bovinos-a-morte/
- O roteiro NÃO ensina tratamento caseiro: manda chamar o veterinário (fala 04) e dá só a prevenção (fala 10).

## Falas
Ver `lines.tsv` (N narra; Z 1 fala; G 5 falas com "Veja só:").

## Batidas
1. Gancho (0–3 s): a Mimosa entra no paiol aberto, olhos brilhando, montanha de espigas. Plaquinha "CAUSOS DO ZÉ".
2. Noite: a Mimosa comendo sem parar (montagem acelerada, a pilha baixando, a lua andando).
3. Manhã cinza: a Mimosa deitada, barriga redonda, emote de tontura; o Zé acha graça.
4. O Gustavo fica sério: "É emergência!" (punch-in no rosto), o veterinário chega de caminhonete (figurante).
5. "Veja só:" — raio-X da vaca (reaproveitar `drawXray`/a vaca raio-X de `src/videos/vaca2d/cow.ts`): o rúmen como
   fábrica com bichinhos mastigando capim devagar → chuva de milho → bolhas fervendo como massa de pão crescendo →
   o líquido fica vermelho (ácido), bichinhos caindo, as engrenagens da fábrica param.
6. A Mimosa de pé de novo, comendo capim (luz de tarde voltando).
7. Dica: balde com pouquinho de milho, aumentando dia a dia (contador "DIA 1, DIA 2…").
8. Virada final: três cadeados no paiol; a Mimosa passando de noite e suspirando (emote de coração partido).

## Plaquinhas (TAGS)
- "CAUSOS DO ZÉ" (0–1,5 s)
- "É EMERGÊNCIA!" (vermelha, fala 04)
- "MILHO DEMAIS FERMENTA" (fala 07)
- "ÁCIDO NA BARRIGA" (vermelha, fala 08)
- "AOS POUQUINHOS" (fala 10)

## Palavras-chave amarelas (KEYWORDS)
paiol, milho, emergência, veterinário, fábrica, fermenta, ácido, devagar, cadeado

## Cenário
Paiol de tábuas (kit `props.ts`) cheio de espigas, curral, pasto, casa; caminhonete do veterinário; noite com lua,
manhã nublada, tarde dourada. Vaca 2D de `src/videos/vaca2d/cow.ts` (Mimosa: malhada, sino no pescoço).

## Capa
- Assunto: a vaca com a barriga estufada e uma espiga na boca (registrar `vaca_milho` em `src/capa/subjects.ts`).
- `--props='{"subject":"vaca_milho","who":"ze","expr":"shock","bg":"vermelho","flip":true}'`
- `thumb.py --text "MILHO|DEMAIS" --tag "CAUSOS DO ZÉ"`

## Post
- Título: "MILHO DEMAIS MATA #shorts #causosdoze #vaca #pecuaria #agro" (TikTok: #aprendanotiktok no lugar de #shorts).
- Descrição: "A vaca Mimosa achou o paiol aberto e comeu milho a noite inteira — e virou emergência. Palavras-chave:
  vaca, milho, acidose ruminal, pecuária, veterinário, paiol." + personagens/fonte.
- Primeiro comentário: "Você já viu um bicho comer até passar mal? Siga para mais Causos do Zé."
