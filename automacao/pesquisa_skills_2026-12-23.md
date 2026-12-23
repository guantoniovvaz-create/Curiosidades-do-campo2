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

## Reel com 5 ferramentas grátis (23/12/2026)
Pedido do dono: "quero essas Skill veja se iria te ajudar e pesquise para ver se dá para colocar na nossa biblioteca".
Vídeo: https://www.instagram.com/reel/DhSeJS4pprW/ . Baixei o código das cinco só para ler; todas são públicas no GitHub.

| Ferramenta | O que é de verdade | Decisão |
|---|---|---|
| **SkillSpector** (NVIDIA, Apache 2.0) | examina uma skill antes de instalar | **Entrou**: `scripts/examina_skill.sh`. Testado: achou o roubo de chave numa skill de mentira. A nota engana (nossa skill limpa 91, a maliciosa 28) |
| **Lemo Opuscar** (lemomo-ai) | 99 estilos de animação feitos por código, sem IA de vídeo | **Entraram as ideias** de som e de ação (`regras/producao.md`, passos 5 e 6). Estilo novo só com piloto aprovado pelo dono |
| **Ponytail** (MIT) | manda a IA escrever o mínimo de código | **Não agora**: o vídeo fala em -45% de tokens (teste do próprio autor); o teste da JetBrains, numa versão anterior, achou custo ~10% menor. E "faça o mínimo" vai contra o cenário rico que o dono quer |
| **Agent Reach** (MIT) | lê Reddit, X, YouTube etc. | **Não**: já temos vidIQ e busca na web. As redes fechadas usam o login da pessoa, e o próprio projeto manda usar conta secundária porque a rede pode restringir |
| **FreeLLMAPI** (MIT) | troca o Claude por modelos grátis de outras empresas | **Não**: quem trabalha deixa de ser o Claude. O próprio projeto diz que é para experiência pessoal, não para produção, e que piora ao longo do dia |

**Lemo Opuscar, detalhes para quem for usar:**
- Licença: o vídeo que a gente fizer é nosso, até para ganhar dinheiro, sem precisar dar crédito. O **código** é MIT. Os **guias** (`.md`) não
  podem ser copiados para cá, porque este repositório é público: escreva com palavras nossas. Música, fonte e modelo 3D têm licença própria.
- Medido aqui, sem placa de vídeo: o estilo "giz de cera em 3D" (`crayon-world`) fez cada quadro em 0,65 a 0,98 s, em 1920x1080; o nosso 3D
  leva ~7 s. A cena de exemplo é mais simples que as nossas. Os outros estilos **não foram medidos**.
- Candidato para o "Nesse mundo": **xilogravura** (`woodcut`), que lembra capa de cordel.
- Os alertas do SkillSpector que abri nele eram falsos (ffmpeg, modelo 3D, uma foto). A checagem de dependências não rodou (`api.osv.dev` bloqueado).

Fontes: https://github.com/NVIDIA/SkillSpector · https://github.com/lemomo-ai/lemo-opuscar · https://github.com/DietrichGebert/ponytail ·
https://github.com/Panniantong/Agent-Reach · https://github.com/tashfeenahmed/freellmapi ·
https://blog.jetbrains.com/ai/2026/07/ponytail-skill-claude-tested/ (li só o resumo da busca; o site é bloqueado aqui)
