# Pesquisa de skills para vídeo, equipe de agentes e economia (23/12/2026)

Pedido do dono: achar skills (GitHub e outros lugares) que ajudem na produção de vídeo, animação e edição, deixem a
produção mais rápida, ajudem a equipe de agentes e gastem menos créditos.
**Nada foi instalado.** Li as páginas oficiais dos projetos; não rodei nenhum deles aqui.

## O que mais pesa hoje (medido no nosso projeto)

| Onde | Medida | O que significa |
|---|---|---|
| Render do Saci (52 s, 1.560 quadros) | 42 min com 4 navegadores ao mesmo tempo (o piloto de 60 s levou ~2 h do jeito antigo) | ~7 s por quadro em cada navegador: quase tudo é desenho 3D sem placa de vídeo |
| `CLAUDE.md` (nossas regras) | 419 linhas, 44 KB, 6,6 mil palavras | é lido de novo por cada agente da equipe e em cada rotina |
| Plugin ECC | 328 skills, 72 agentes, 99 comandos | quase tudo é para programar sites e aplicativos; a lista dele ocupa espaço em toda conversa |
| Uma revisão do Saci | 254 mil tokens de um agente só | a equipe é a parte cara de cada vídeo; hoje todos usam o mesmo modelo forte |

## Recomendado, em ordem

1. **Enxugar o `CLAUDE.md` para menos de 200 linhas.** É a orientação oficial: regras de tarefas específicas saem do
   arquivo principal e só são lidas quando precisa. Boa parte do nosso texto é regra antiga já substituída.
   Fonte: https://code.claude.com/docs/en/costs. Não custa nada. Risco: perder uma regra na mudança; conferir uma a uma.
2. **Transformar os 5 papéis em agentes fixos do projeto** (`.claude/agents/`), com `model` por papel e
   `omitClaudeMd` nos que não precisam das regras todas. Sugestão: cenário, personagens, acabamento e revisor final no
   modelo forte; capa e conferência de texto no mais barato. Fonte: https://code.claude.com/docs/en/sub-agents.
   Risco: qualidade menor na capa; testar em um vídeo antes de fixar. A rotina automática baixa o repositório em outra
   pasta, então nela o modelo vai na própria chamada do agente.
3. **Skill de roteiro `viral-youtube-shorts`** (vyralcontent/content-skills, licença MIT): só texto, leve. Ajuda no gancho
   e na retenção. Cuidados: recomenda 30–45 s e final em loop, o contrário das nossas regras (40–62 s, sem loop), os
   números vêm só da palavra deles e ela faz propaganda do serviço deles. Usar só como conferência do roteiro.
   https://github.com/vyralcontent/content-skills
4. **Pegar uma ideia do Agent Video Toolkit** (digitalsamba, licença MIT), sem instalar tudo: o controle de qualidade dele
   acha "movimento que para do nada" em uma parte da tela, coisa que os nossos exames não procuram.
   https://github.com/digitalsamba/agent-video-toolkit

## Para acelerar o render de verdade

- **Placa de vídeo na nuvem**: a documentação do Remotion diz que o 3D fica bem mais lento sem ela. A Modal anuncia US$ 30
  de crédito grátis por mês e cerca de US$ 0,59 por hora na placa T4 (https://modal.com/pricing). **Não testado** com o
  nosso 3D; precisa de conta do dono. Vale um teste de 5 segundos de vídeo antes de decidir.
- **Captura nova do Remotion** (pula a etapa de transformar cada quadro em imagem): a nossa versão já tem, mas usamos outro
  navegador, e ela só liga com o deles. Com ~7 s por quadro, o ganho esperado é pequeno.
  https://www.remotion.dev/docs/shared-memory-capture

## Já instalado aqui

- Skills oficiais do Remotion (12), edição de vídeo e direção de arte do ECC, `headroom` (resumo de arquivo grande),
  HyperFrames (efeitos prontos em cima de vídeo gravado; não serve para a nossa história em 3D).

## Não recomendo agora

- **OpenMontage** (https://github.com/calesthio/OpenMontage, licença AGPLv3): é um estúdio inteiro, trocaria o nosso estilo,
  e boa parte dos geradores de vídeo dele é paga. Ideia boa para copiar: mostrar o quadro a quadro com o custo antes de produzir.
- **Youtube-clipper**: corta vídeo longo em curtos; não temos vídeo longo.
- **Skills que prometem "90% menos gasto"** (Token Efficiency e parecidas): número de propaganda, sem teste independente.

## O que já entrou no repositório (23/12/2026, dono: "Oq você achar importante pode acrescentar nos repositórios")
- `CLAUDE.md` enxuto; o detalhe foi para `automacao/regras/` (produção, publicação, Bergvann), com a versão antiga inteira guardada lá.
- `.claude/agents/` com os 5 papéis. Só a capa usa modelo mais barato, em teste.
- `scripts/render_paralelo.sh`, `scripts/junta_trechos.py` e `scripts/movimento_qa.py`.
- Conferência de roteiro antes de gravar (`automacao/regras/producao.md`, passo 3).
- **Não entrou**: a skill `viral-youtube-shorts` em si. Ela manda a IA fazer propaganda de uma ferramenta paga e pede loop e texto gigante
  na tela, que o dono já tirou. **Ainda não testado**: render em computador alugado com placa de vídeo (precisa de conta).
