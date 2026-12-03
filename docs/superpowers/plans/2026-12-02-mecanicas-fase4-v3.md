# Mecânica da Fase 4 (v3) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remover o Portão (não convenceu o usuário, e tinha um bug real de tempo de chegada) e dar à fase 4 dois obstáculos novos, ao lado de `porta`/`cadeado`/`placa`: a Papelada que persegue (mais rápida que o cenário) e o Holofote de escrutínio (alterna apagado/avisando/aceso, com o bug de tempo de chegada do portão corrigido e verificado por simulação quadro a quadro).

**Architecture:** A Papelada reaproveita o campo `velocidadeExtra` (multiplicador aplicado só a ela no laço de obstáculos) em vez da velocidade compartilhada da fase. O Holofote reaproveita o mecanismo de estado por tempo que o Portão já tinha (`estadoHolofote`/`tempoEstado`, trocando de estado dentro de `atualizar()`), mas com os tempos escolhidos por uma conta explícita de instante de chegada (tempo de viagem do nascimento até a Patricia, dado pela velocidade da fase), confirmada por uma simulação quadro a quadro em vários FPS antes de aceitar os números — não só pela altura do pulo, que foi o que passou despercebido na revisão da v2.

**Tech Stack:** HTML5 Canvas 2D, JavaScript puro (sem build, sem módulos, sem framework de teste). Verificação de cada tarefa: `node --check` (sintaxe) + simulação numérica (quadro a quadro, em vários FPS) do instante em que cada obstáculo cruza a Patricia + checagem manual.

**Spec:** `docs/superpowers/specs/2026-12-02-mecanicas-fase4-v3-design.md`

## Global Constraints

- Só HTML/CSS/JS puro, sem build/framework; roda em `file://`.
- Nomes/comentários em português, funções curtas, sem padrões avançados.
- Nenhum botão/gesto novo — as duas mecânicas são só tipos de obstáculo.
- Nenhuma pessoa/personagem como obstáculo (regra do CLAUDE.md).
- Nunca gerar sequência impossível de pular.
- Remover por completo o Portão — nada residual (`portao`, `estadoPortao`,
  `TEMPO_PORTAO_*`, sprites `portaoAberto`/`portaoAvisando`/`portaoFechado`).

## Review Focus

- **Lição da v2:** pra qualquer obstáculo com estado que muda sozinho
  (o Holofote), a verificação de justiça tem que confirmar o **instante
  exato em que ele cruza a Patricia** — rodar a mesma simulação quadro a
  quadro (não só a fórmula de altura de pulo) e conferir que o estado
  durante toda a sobreposição é sempre `aceso`, em mais de um FPS (ex.:
  30/60/120), exatamente como a revisão da v2 fez pra achar o bug do
  portão.
- A Papelada (mais rápida) não pode alcançar e sobrepor visualmente um
  obstáculo nascido antes dela com muita frequência — conferir que o
  multiplicador de velocidade (1,3×) e o espaçamento mínimo entre
  nascimentos (`ESPACO_MINIMO_ENTRE_ITENS`/temporizadores já existentes)
  deixam isso raro o bastante pra não incomodar.
- Nenhuma referência solta a `portao`, `estadoPortao`, `TEMPO_PORTAO_*`,
  `sprites.portaoAberto`/`portaoAvisando`/`portaoFechado` pode sobrar em
  nenhum arquivo.
- O Holofote fechado (aceso) precisa ter exatamente o mesmo tamanho de
  `porta` (40×70) pra herdar a margem de pulo já validada.
- `node --check` limpo nos arquivos tocados, igual sempre.

---

## Task 1: Remove o Portão, adiciona a Papelada que persegue

**Files:**
- Modify: `js/dados.js` (remove sprites `portaoAberto`/`portaoAvisando`/
  `portaoFechado`; adiciona sprite `papelada`; fase 4: troca `'portao'`
  por `'papelada'` em `obstaculos`)
- Modify: `js/jogo.js` (remove `TEMPO_PORTAO_*`, `TAMANHOS_OBSTACULOS.portao`,
  `estadoPortao`/a troca de estado/a condição de colisão do portão;
  adiciona `TAMANHOS_OBSTACULOS.papelada` com `velocidadeExtra`, e o uso
  desse campo no laço de obstáculos de `atualizar(dt)`)
- Modify: `js/desenho.js` (remove o desvio do portão em `desenharObstaculo`)
- Test: `node --check` em `dados.js`, `jogo.js`, `desenho.js` + checagem
  manual (passo 6)

**Interfaces:**
- Removes: `TAMANHOS_OBSTACULOS.portao`, `obstaculo.estadoPortao`,
  `TEMPO_PORTAO_ABERTO/AVISANDO/FECHADO`, `sprites.portaoAberto`/
  `portaoAvisando`/`portaoFechado`.
- Produces: `TAMANHOS_OBSTACULOS.papelada` (`{ largura: 44, altura: 32,
  velocidadeExtra: 1.3 }`), `sprites.papelada`.
- Consumes: `gerarObstaculo()`, laço de obstáculos em `atualizar(dt)` (já
  existentes, ganham um campo/ramo a mais; o campo `tempoEstado` e a
  checagem de estado, hoje só do portão, ficam prontos pro Holofote da
  Task 2 reaproveitar).

- [ ] **Passo 1: Remover os sprites do portão e adicionar o da papelada em `js/dados.js`**

Remover as 3 linhas `sprites.portaoAberto/portaoAvisando/portaoFechado =
...`. No mesmo lugar, adicionar um sprite novo `papelada` (papéis
esvoaçando — pode reaproveitar cores já existentes em `cores`, ex.
`textoClaro` pro papel e `obstaculo` ou `texto` pra um "carimbo"/linha
escura, estilo parecido com o sprite `painel` que existiu na v2, antes de
ser removido).

Em `fases[3]` (fase 4), no array `obstaculos`, trocar `'portao'` por
`'papelada'`: `['porta', 'cadeado', 'placa', 'papelada']`.

- [ ] **Passo 2: Verificar sintaxe**

Rodar: `node --check js/dados.js`
Esperado: sem erro.

- [ ] **Passo 3: Remover o Portão e adicionar a Papelada em `js/jogo.js`**

Remover: as 3 constantes `TEMPO_PORTAO_ABERTO`/`TEMPO_PORTAO_AVISANDO`/
`TEMPO_PORTAO_FECHADO` (e o comentário acima delas); a linha `portao: {
largura: 40, altura: 70, portao: true },` de `TAMANHOS_OBSTACULOS`; o
bloco inteiro de troca de estado do portão dentro do laço de obstáculos
em `atualizar(dt)` (o `if (obstaculo.estadoPortao) { ... }` com os 3
`else if`); a linha `var portaoColide = ...` e a condição da colisão
volta a ser a de antes (`if (!jogoEstado.invencivel &&
retangulosColidem(hitboxPatricia, obstaculo))`); o campo `estadoPortao:
tamanho.portao ? 'aberto' : null,` dentro do objeto empurrado em
`gerarObstaculo()` (mantém `tempoEstado: 0,` — vai ser reaproveitado pelo
Holofote na Task 2). No lugar da linha removida, adicionar
`velocidadeExtra: tamanho.velocidadeExtra || 1,` (igual aos outros campos
— `oscila`, `yBase` etc. — copiado de `tamanho` pro próprio obstáculo,
pra não precisar olhar `TAMANHOS_OBSTACULOS` de novo depois).

Adicionar `papelada: { largura: 44, altura: 32, velocidadeExtra: 1.3 },`
em `TAMANHOS_OBSTACULOS`.

No laço de obstáculos em `atualizar(dt)`, trocar a linha
`obstaculo.x -= velocidade * dt;` por:
```js
obstaculo.x -= velocidade * obstaculo.velocidadeExtra * dt;
```

- [ ] **Passo 4: Verificar sintaxe**

Rodar: `node --check js/jogo.js`
Esperado: sem erro.

- [ ] **Passo 5: Remover o desvio do portão em `js/desenho.js`**

Em `desenharObstaculo`, remover os 3 ramos `if/else if` do
`estadoPortao` (volta a só ter o `else { sprite = sprites[obstaculo.tipo];
}`, que agora é o único caminho — mas deixa o `if (!sprite) return;`
como está, porque a Task 2 vai adicionar de volta um desvio parecido pro
Holofote).

- [ ] **Passo 6: Verificar sintaxe, tolerância de pulo e checagem manual**

Rodar: `node --check js/dados.js && node --check js/jogo.js && node --check js/desenho.js`
Esperado: sem erro.

Rodar: `grep -rn "portao\|Portao\|estadoPortao\|TEMPO_PORTAO" js/ index.html README.md`
Esperado: nenhuma ocorrência.

Rodar esta conta (ou equivalente) pra confirmar a margem de pulo da
papelada com a velocidade extra:
```bash
node -e '
var G=2200, hitboxW=33;
function tolerancia(v,H,larg,vel){var disc=v*v-2*G*H;var timeAbove=(2/G)*Math.sqrt(disc);var D=(larg+hitboxW)/vel;return (timeAbove-D)/2;}
console.log(tolerancia(720,32,44,405*1.3)*1000, "ms");
'
```
Esperado: um número positivo e generoso (dezenas a centenas de ms), não
perto de zero.

Abrir `index.html`, ir até a fase 4 e conferir: a papelada aparece vindo
mais rápido que o resto do cenário; continua só precisando de pulo; o
portão não aparece mais.

- [ ] **Passo 7: Commit**

```bash
git add js/dados.js js/jogo.js js/desenho.js
git commit -m "feat: troca o portao pela papelada que persegue na fase 4"
```

---

## Task 2: Adiciona o Holofote de escrutínio

**Files:**
- Modify: `js/dados.js` (adiciona sprites `holofoteApagado`/
  `holofoteAvisando`/`holofoteAceso`; fase 4: adiciona `'holofote'` em
  `obstaculos`)
- Modify: `js/jogo.js` (adiciona `TEMPO_HOLOFOTE_*`,
  `TAMANHOS_OBSTACULOS.holofote`, a troca de estado e a condição de
  colisão no laço de obstáculos em `atualizar(dt)`, o campo
  `estadoHolofote` em `gerarObstaculo()`)
- Modify: `js/desenho.js` (`desenharObstaculo` ganha o desvio pelo
  estado do holofote)
- Test: `node --check` em `dados.js`, `jogo.js`, `desenho.js` + a
  simulação quadro a quadro do passo 6 + checagem manual

**Interfaces:**
- Produces: `TAMANHOS_OBSTACULOS.holofote` (`{ largura: 40, altura: 70,
  holofote: true }` — **mesmo tamanho de `porta`**), `sprites.holofoteApagado`/
  `holofoteAvisando`/`holofoteAceso`, constantes `TEMPO_HOLOFOTE_APAGADO`
  (0.6), `TEMPO_HOLOFOTE_AVISANDO` (0.4), `TEMPO_HOLOFOTE_ACESO` (1.3).
- Consumes: `tempoEstado` (campo já criado na Task 1, hoje sem uso — o
  Holofote passa a usá-lo), laço de obstáculos em `atualizar(dt)`.

- [ ] **Passo 1: Sprites do holofote em `js/dados.js`**

Adicionar 3 sprites novos (não reaproveitar a grade da `porta` desta vez
— é um facho de luz, não uma porta, pra não confundir visualmente):
`holofoteApagado` (coluna vertical cinza/apagada, ex. `cores.vidaVazia`),
`holofoteAvisando` (mesma forma, cor intermediária/pulsando, ex.
`cores.destaque` mais escuro ou um amarelo mais fraco) e `holofoteAceso`
(coluna bem clara/brilhante, ex. `cores.destaque`/`cores.textoClaro`).

Em `fases[3]` (fase 4), no array `obstaculos`, acrescentar `'holofote'`:
`['porta', 'cadeado', 'placa', 'papelada', 'holofote']`.

- [ ] **Passo 2: Verificar sintaxe**

Rodar: `node --check js/dados.js`
Esperado: sem erro.

- [ ] **Passo 3: Constantes e `TAMANHOS_OBSTACULOS.holofote` em `js/jogo.js`**

Perto de onde as constantes do portão foram removidas (Task 1),
adicionar:
```js
// holofote de escrutínio (fase 4): apagado e avisando não colidem,
// aceso colide — mesmo tamanho da porta, pra herdar a margem de pulo já
// validada. Os tempos abaixo foram escolhidos (e confirmados por
// simulação quadro a quadro, não só pela altura do pulo) pra garantir
// que todo holofote já esteja aceso no instante em que cruza a
// Patricia: o tempo de viagem do nascimento até ela, na velocidade da
// fase 4, é de ~1,71s a ~1,90s (largura da Patricia + do holofote
// dividido pela velocidade) — por isso apagado+avisando somam só 1s
// (bem antes do holofote chegar nela) e aceso dura 1,3s (até uns 2,3s,
// bem depois dela já ter passado)
var TEMPO_HOLOFOTE_APAGADO = 0.6;
var TEMPO_HOLOFOTE_AVISANDO = 0.4;
var TEMPO_HOLOFOTE_ACESO = 1.3;
```
Em `TAMANHOS_OBSTACULOS`, adicionar `holofote: { largura: 40, altura: 70,
holofote: true }` (mesmo `largura`/`altura` de `porta`).

- [ ] **Passo 4: Ligar o holofote em `gerarObstaculo()` e em `atualizar(dt)`**

Em `gerarObstaculo()`, no objeto empurrado em `listaObstaculos`,
adicionar `estadoHolofote: tamanho.holofote ? 'apagado' : null,` (ao
lado do `tempoEstado: 0,` que já existe da Task 1).

No laço de obstáculos dentro de `atualizar(dt)`, adicionar a troca de
estado (parecido com o que o portão tinha, mas com os nomes/tempos do
holofote):
```js
if (obstaculo.estadoHolofote) {
    obstaculo.tempoEstado += dt;
    if (obstaculo.estadoHolofote === 'apagado' && obstaculo.tempoEstado >= TEMPO_HOLOFOTE_APAGADO) {
        obstaculo.estadoHolofote = 'avisando';
        obstaculo.tempoEstado = 0;
    } else if (obstaculo.estadoHolofote === 'avisando' && obstaculo.tempoEstado >= TEMPO_HOLOFOTE_AVISANDO) {
        obstaculo.estadoHolofote = 'aceso';
        obstaculo.tempoEstado = 0;
    } else if (obstaculo.estadoHolofote === 'aceso' && obstaculo.tempoEstado >= TEMPO_HOLOFOTE_ACESO) {
        obstaculo.estadoHolofote = 'apagado';
        obstaculo.tempoEstado = 0;
    }
}
```
E ajustar a condição de colisão pra só valer quando o holofote está aceso
(ou quando o obstáculo não tem estado, ou seja, não é um holofote):
```js
var holofoteColide = !obstaculo.estadoHolofote || obstaculo.estadoHolofote === 'aceso';
if (!jogoEstado.invencivel && holofoteColide && retangulosColidem(hitboxPatricia, obstaculo)) {
    perderVida();
}
```

- [ ] **Passo 5: Desenho do holofote em `js/desenho.js`**

Em `desenharObstaculo`, adicionar de volta um desvio (igual o que a Task
1 removeu, mas pro holofote):
```js
if (obstaculo.estadoHolofote === 'apagado') {
    sprite = sprites.holofoteApagado;
} else if (obstaculo.estadoHolofote === 'avisando') {
    sprite = sprites.holofoteAvisando;
} else if (obstaculo.estadoHolofote === 'aceso') {
    sprite = sprites.holofoteAceso;
} else {
    sprite = sprites[obstaculo.tipo];
}
```

- [ ] **Passo 6: Verificar sintaxe e simular o instante de chegada**

Rodar: `node --check js/dados.js && node --check js/jogo.js && node --check js/desenho.js`
Esperado: sem erro.

Rodar esta simulação (ou equivalente), testando pelo menos 4 taxas de
quadro diferentes:
```bash
node -e '
function simular(fps) {
  var velocidade=405, PATRICIA_X=90, PATRICIA_LARGURA=38, folga=5;
  var hitX0=PATRICIA_X+folga/2, hitX1=hitX0+(PATRICIA_LARGURA-folga);
  var largObs=40;
  var TEMPO_A=0.6, TEMPO_B=0.4, TEMPO_C=1.3;
  var dt=1/fps, x=820, estado="apagado", tempoEstado=0, estadosDurante=[];
  while (x > -largObs) {
    x -= velocidade*dt; tempoEstado += dt;
    if (estado==="apagado" && tempoEstado>=TEMPO_A){estado="avisando";tempoEstado=0;}
    else if (estado==="avisando" && tempoEstado>=TEMPO_B){estado="aceso";tempoEstado=0;}
    else if (estado==="aceso" && tempoEstado>=TEMPO_C){estado="apagado";tempoEstado=0;}
    if (x < hitX1 && x+largObs > hitX0) estadosDurante.push(estado);
  }
  return Array.from(new Set(estadosDurante));
}
[30,60,90,120].forEach(function(fps){ console.log(fps, simular(fps)); });
'
```
Esperado: em todas as taxas de quadro, a lista de estados durante a
sobreposição é só `[ "aceso" ]` — nunca `"apagado"` nem `"avisando"`. Se
aparecer qualquer um desses dois, os tempos estão errados (mesmo erro da
v2) e precisam ser ajustados antes de seguir.

Abrir `index.html`, ir até a fase 4 e conferir: o holofote pisca e acende
antes da Patricia chegar nele; quando aceso, machuca igual a uma porta;
apagado/avisando não machucam.

- [ ] **Passo 7: Commit**

```bash
git add js/dados.js js/jogo.js js/desenho.js
git commit -m "feat: adiciona o holofote de escrutinio na fase 4"
```
