# Mecânica da fase 4 — terceira versão (design curto)

## Intenção e porquê

O usuário testou o Portão (segunda versão da fase 4) e não gostou — e a
revisão final encontrou, além disso, um bug real: o portão sempre chegava
na Patricia ainda no estado "avisando" (nunca fechava a tempo), porque a
conta só checou a altura do pulo, não o instante exato em que o portão
cruza a Patricia. Este documento **substitui** só a mecânica da fase 4 do
design anterior (`2026-12-02-mecanicas-fase3-fase4-v2-design.md`). A fase 3
(Maca oscilante) continua como está, aprovada pelo usuário.

O usuário pediu "inimigos". O CLAUDE.md proíbe pessoas/personagens como
obstáculo ou vilão nessa fase (representação simbólica do preconceito), e
essa restrição continua valendo. A solução: capturar a *sensação* de
inimigo (algo que persegue, algo que reage) sem usar gente.

## Objetivos

- Remover por completo o Portão (`portao`, `estadoPortao`, `tempoEstado`,
  `TEMPO_PORTAO_*`, sprites `portaoAberto`/`portaoAvisando`/`portaoFechado`).
- Fase 4 ganha **dois** obstáculos novos, ao lado de `porta`/`cadeado`/`placa`
  (não substituem, só somam variedade):
  1. **Papelada que persegue** — se move mais rápido que o cenário.
  2. **Holofote de escrutínio** — alterna apagado/avisando/aceso, igual ao
     portão por dentro, mas com a conta de tempo de chegada corrigida.

## Não-objetivos / fora do escopo

- Nenhum personagem/pessoa como obstáculo (regra do CLAUDE.md continua).
- Nenhum botão/gesto novo — as duas mecânicas são só tipos de obstáculo,
  o jogador continua só pulando.
- Sem power-ups.

## Restrições (herdadas do CLAUDE.md e das revisões anteriores)

- HTML/CSS/JS puro, sem build, funciona em `file://`.
- Nomes/comentários em português, funções curtas, sem padrões avançados.
- Nunca gerar sequência impossível de pular.
- **Lição da revisão da v2:** pra qualquer obstáculo com estado que muda
  sozinho com o tempo (igual o holofote), a verificação de justiça precisa
  conferir o **instante exato em que ele cruza a Patricia** (tempo de
  viagem do nascimento até a posição dela, dado pela velocidade da fase),
  não só a altura do pulo. Uma fórmula de folga de pulo sozinha não basta.

## Papelada que persegue

Novo tipo de obstáculo, `papelada` (sprite novo, papéis esvoaçando). Se
move na tela a uma velocidade **1,3× a velocidade normal da fase** (em vez
da velocidade compartilhada de todo mundo), dando a sensação de estar
alcançando a Patricia mais rápido do que o cenário sugere. Mesma altura dos
obstáculos baixos de hoje (`cadeado`/`placa`, ~30-34px) — a velocidade extra
muda **quanto tempo o jogador tem pra reagir**, não quanto precisa pular
(a altura do pulo não depende da velocidade horizontal).

## Holofote de escrutínio

Novo tipo de obstáculo, `holofote` (um facho de luz vertical, sprite
próprio — não reaproveita o desenho da porta, pra não parecer uma porta
reskinada). Mesmo tamanho de `porta` (40×70, herda a margem de pulo já
validada). Alterna em ciclo:

1. **Apagado** (~0,6s): não colide.
2. **Avisando** (~0,4s): ainda não colide, mas pisca — aviso visual.
3. **Aceso** (~1,3s): colide, igual a uma porta.

Cada holofote nasce no estado "apagado" e, diferente do portão, os
tempos são escolhidos pra garantir — por conta, não por sorte — que ele
**sempre esteja aceso** no instante em que cruza a Patricia: o tempo de
viagem do nascimento até ela (constante, dado pela velocidade da fase 4)
é maior que apagado+avisando somados, e aceso dura tempo de sobra além
do instante em que ela passa por ele.

## O que fica a cargo de quem implementa

- Forma exata dos sprites novos (papelada, holofote nos 3 estados).
- Confirmar os tempos do holofote com uma conta explícita do instante de
  chegada (não só a fórmula de folga de pulo), igual pedido acima.
