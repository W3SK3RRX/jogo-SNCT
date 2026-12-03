# Mecânicas das fases 3 e 4 (v2) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Substituir Registrar dado (fase 3) e Pulo carregado (fase 4), que o usuário testou e não gostou, por dois obstáculos novos que **não criam nenhum botão/gesto novo**: uma maca que balança verticalmente (fase 3) e um portão que alterna entre aberto/avisando/fechado (fase 4). Fase 2 (Agachar) e fase 5 (laser) não mudam.

**Architecture:** Cada obstáculo ganha um campo opcional em `TAMANHOS_OBSTACULOS` (`oscila` ou `portao`) que o laço de `atualizar()` usa pra decidir se recalcula a posição (`y`) ou o estado (`estadoPortao`) daquele obstáculo a cada quadro, além do movimento horizontal que todo obstáculo já tem. A colisão continua sendo a mesma função `retangulosColidem` de sempre; só o portão "aberto"/"avisando" fica fora da checagem de colisão. `desenharObstaculo` ganha um pequeno desvio pra escolher o sprite certo do portão conforme o estado.

**Tech Stack:** HTML5 Canvas 2D, JavaScript puro (sem build, sem módulos, sem framework de teste). Verificação de cada tarefa: `node --check` (sintaxe) + conta de tolerância de passagem (mesma fórmula usada na revisão da v1) + checagem manual.

**Spec:** `docs/superpowers/specs/2026-12-02-mecanicas-fase3-fase4-v2-design.md`

## Global Constraints

- Só HTML/CSS/JS puro, sem build/framework; roda em `file://`.
- Nomes/comentários em português, funções curtas, sem padrões avançados.
- Nenhum botão/gesto novo nas fases 3 e 4 — continuam só com o pulo
  (`aoPressionarPular`/`aoSoltarPular`, já existentes, sem mudar assinatura).
- Nunca gerar sequência impossível de pular.
- Sem power-ups (fora de escopo pelo CLAUDE.md).
- Remover por completo Registrar dado e Pulo carregado (dados, sprites,
  HUD, controles, obstáculo `porta_alta`) — nada residual.

## Review Focus

- Portão "fechado" precisa ter exatamente o mesmo tamanho de `porta`
  (40×70) — se o tamanho for diferente, a margem de pulo já validada
  deixa de valer. Testar: o `TAMANHOS_OBSTACULOS.portao` bate com
  `TAMANHOS_OBSTACULOS.porta`.
- O ponto mais alto da maca oscilante (`yBase - 2×amplitude`) não pode
  passar da altura que o pulo normal já limpa com folga — conferir com a
  mesma fórmula de tolerância de passagem da revisão da v1 (tempo acima
  da altura vs. tempo de passagem do obstáculo).
- Nenhuma referência solta a `temRegistro`, `temPuloCarregado`, `painel`,
  `porta_alta`, `registrarDado`, `iniciarCargaPulo`/`soltarPulo` pode
  sobrar em nenhum arquivo — um resíduo quebra `node --check` ou deixa
  HUD/botão morto (`grep` por cada nome antes de considerar a tarefa
  pronta).
- `aoPressionarPular`/`aoSoltarPular` continuam pulando na hora em
  **todas** as fases (a 4 incluída, que não tem mais tratamento
  especial) — sem perder o guard `pularPressionado` que a revisão da v1
  adicionou contra `mouseleave` disparar sozinho.
- O portão entra no sorteio de obstáculos (`sortearItem(fase.obstaculos)`)
  igual a qualquer outro — conferir que a geração de "duplas" de
  obstáculos (30% de chance, `jogo.js`) não fica injusta quando um dos
  dois é um portão que pode estar "fechado" (mesma margem de `porta`
  garante que sim, mas vale testar jogando uma boa dose de tempo na
  fase 4).

---

## Task 1: Fase 3 — remove Registrar dado, adiciona Maca oscilante

**Files:**
- Modify: `js/dados.js` (sprites `painel`/`painelRegistrado` removidos,
  `sprites.maca_oscilante` adicionado; fase 3: remove `temRegistro`,
  `painel`, `dica`; adiciona `maca_oscilante` em `obstaculos`; remove
  `temRegistro: false` das outras 4 fases)
- Modify: `js/jogo.js` (remove `listaPaineis`, `tempoProxPainel`,
  `gerarPainel`, `registrarDado`, `jogoEstado.casosRegistrados`, o bloco
  de painéis em `atualizar`/`desenhar`/`prepararFase`/`iniciarNovoJogo`,
  o `else if (fase.temRegistro)` de `executarAcaoDaFase`; adiciona
  constantes de oscilação, `TAMANHOS_OBSTACULOS.maca_oscilante`, campos
  de oscilação em `gerarObstaculo`, atualização de `y` em `atualizar`)
- Modify: `js/desenho.js` (remove `desenharPainel`)
- Modify: `js/telas.js` (remove o bloco `hudRegistrados` e o ramo
  `REGISTRAR` do botão de ação em `atualizarHUD`)
- Modify: `index.html` (remove `#hud-registrados` e a linha de controle
  "Registrar dado")
- Modify: `style.css` (remove `#hud-registrados` da regra compartilhada)
- Modify: `README.md` (remove a linha "Registrar dado" da tabela e o
  trecho que explica o botão genérico ligado a `temRegistro`)
- Test: `node --check` em `dados.js`, `jogo.js`, `desenho.js`, `telas.js`
  + checagem manual (passo 7)

**Interfaces:**
- Removes: `listaPaineis`, `gerarPainel()`, `registrarDado()`,
  `jogoEstado.casosRegistrados`, `fase.temRegistro`, `fase.painel`,
  `sprites.painel`, `sprites.painelRegistrado`, `#hud-registrados`.
- Produces: `TAMANHOS_OBSTACULOS.maca_oscilante` (`{ largura, altura,
  oscila: true }`), `sprites.maca_oscilante` (alias de `sprites.maca`),
  constantes `AMPLITUDE_OSCILACAO`, `VELOCIDADE_OSCILACAO`.
- Consumes: `gerarObstaculo()`, `atualizar(dt)` (já existentes, só
  ganham um ramo a mais).

- [ ] **Passo 1: Remover tudo do Registrar dado em `js/dados.js`**

Remover: os sprites `painel` e `painelRegistrado` (bloco inteiro de
cada); em `fases[2]` (fase 3), remover as linhas `temRegistro: true`,
`dica: 'Aperte REGISTRAR...'` e `painel: { tipo: ... }`; nas fases 1, 2,
4 e 5, remover a linha `temRegistro: false`.

Conferir com `grep -n "temRegistro\|painel\|Painel" js/dados.js` que não
sobrou nada.

- [ ] **Passo 2: Adicionar o sprite e os dados da maca oscilante em `js/dados.js`**

Logo depois do fechamento do objeto `sprites` (mesmo lugar onde
`sprites.porta_alta` era definido — ver Task 2), adicionar:
```js
sprites.maca_oscilante = sprites.maca;
```
Em `fases[2]` (fase 3), no array `obstaculos`, acrescentar
`'maca_oscilante'`: `['maca', 'carrinho', 'maca_oscilante']`.

- [ ] **Passo 3: Verificar sintaxe**

Rodar: `node --check js/dados.js`
Esperado: sem erro.

- [ ] **Passo 4: Remover tudo do Registrar dado em `js/jogo.js`**

Remover: `casosRegistrados: 0` de `jogoEstado`; `var listaPaineis = [];`
e `var tempoProxPainel = 2;`; a função `gerarPainel()` inteira; a função
`registrarDado()` inteira; o ramo `else if (fase.temRegistro) {
registrarDado(); }` dentro de `executarAcaoDaFase()`; o bloco
"painéis" inteiro dentro de `atualizar(dt)` (geração + laço de
movimento); o laço `for (var pn2...) desenharPainel(...)` dentro de
`desenhar()`; as linhas `listaPaineis = [];` e `tempoProxPainel =
aleatorioEntre(2, 3.5);` dentro de `prepararFase`; a linha
`jogoEstado.casosRegistrados = 0;` dentro de `iniciarNovoJogo`.

Conferir com `grep -n "Painel\|painel\|temRegistro\|casosRegistrados"
js/jogo.js` que não sobrou nada.

- [ ] **Passo 5: Constantes e `TAMANHOS_OBSTACULOS.maca_oscilante` em `js/jogo.js`**

Perto de `ALTURA_SUSPENSAO`, adicionar:
```js
// maca oscilante (fase 3): balança da posição de repouso (mesma altura
// de uma maca parada) até AMPLITUDE_OSCILACAO*2 acima — nunca afunda no
// chão, só levanta; por isso nunca fica mais fácil nem mais difícil de
// pular que um obstáculo parado, só varia a leitura do movimento
var AMPLITUDE_OSCILACAO = 14;
var VELOCIDADE_OSCILACAO = 2 * Math.PI / 1.2; // 1 ciclo a cada 1,2s
```
Em `TAMANHOS_OBSTACULOS`, adicionar `maca_oscilante: { largura: 50,
altura: 36, oscila: true }`.

- [ ] **Passo 6: Ligar a oscilação em `gerarObstaculo()` e em `atualizar(dt)`**

Em `gerarObstaculo()`, depois de calcular `y` (que continua igual pra
todo mundo, oscilante ou não — a oscilação parte da mesma posição de
repouso), adicionar ao objeto empurrado em `listaObstaculos`:
```js
oscila: !!tamanho.oscila,
yBase: y,
tempoVida: 0,
faseOscilacao: aleatorioEntre(0, Math.PI * 2)
```
(os 4 campos extras não atrapalham obstáculos que não oscilam — só são
lidos quando `oscila` é `true`).

No laço de obstáculos dentro de `atualizar(dt)`, antes da checagem de
colisão, adicionar:
```js
if (obstaculo.oscila) {
    obstaculo.tempoVida += dt;
    obstaculo.y = obstaculo.yBase - AMPLITUDE_OSCILACAO +
        AMPLITUDE_OSCILACAO * Math.sin(obstaculo.tempoVida * VELOCIDADE_OSCILACAO + obstaculo.faseOscilacao);
}
```

- [ ] **Passo 7: HUD, tela de início, README e verificação final**

Em `js/desenho.js`, remover a função `desenharPainel(ctx, painel)` inteira
(não é mais chamada por ninguém depois do Passo 4).
Em `telas.js` (`atualizarHUD`), remover o bloco `hudRegistrados` e o
ramo `else if (faseObj.temRegistro) { ... }` do botão de ação (mantém
`temLaser`/`temAgachar`).
Em `index.html`, remover `<div id="hud-registrados">` e a linha
`<p><strong>Registrar dado...</strong>...</p>`.
Em `style.css`, tirar `#hud-registrados` da regra compartilhada (volta
a ser só `#hud-ajudados { color: var(--cor-destaque); }`).
Em `README.md`, remover a linha "Registrar dado" da tabela de controles
e, no parágrafo que explica o botão genérico, tirar a menção a
`temRegistro` (mantém `temAgachar`/`temLaser`).

Rodar: `node --check js/dados.js && node --check js/jogo.js && node --check js/desenho.js && node --check js/telas.js`
Esperado: sem erro.

Rodar: `grep -rn "temRegistro\|painel\|Painel\|REGISTRAR\|casosRegistrados" js/ index.html style.css README.md`
Esperado: nenhuma ocorrência.

Abrir `index.html`, ir até a fase 3 e conferir: a maca oscilante balança
suavemente sem nunca encostar no chão nem subir demais; continua
precisando de pulo pra passar, igual às outras; nenhum botão/dica de
"registrar" aparece mais.

- [ ] **Passo 8: Commit**

```bash
git add js/dados.js js/jogo.js js/desenho.js js/telas.js index.html style.css README.md
git commit -m "feat: troca registrar dado pela maca oscilante na fase 3"
```

---

## Task 2: Fase 4 — remove Pulo carregado, adiciona Portão

**Files:**
- Modify: `js/dados.js` (remove `sprites.porta_alta`; adiciona
  `sprites.portaoAberto`/`portaoAvisando`/`portaoFechado`; fase 4:
  remove `temPuloCarregado`, `dica`, troca `porta_alta` por `portao` em
  `obstaculos`; remove `temPuloCarregado: false` das outras 4 fases)
- Modify: `js/jogo.js` (remove as constantes/estado/funções do pulo
  carregado, `TAMANHOS_OBSTACULOS.porta_alta`; adiciona constantes do
  portão, `TAMANHOS_OBSTACULOS.portao`, estado do portão em
  `gerarObstaculo`/`atualizar`, ajuste da checagem de colisão)
- Modify: `js/desenho.js` (`desenharObstaculo` ganha o desvio pelo
  estado do portão)
- Modify: `index.html` e `README.md` (remove as linhas de "Pulo
  carregado" dos controles)
- Test: `node --check` em `dados.js`, `jogo.js`, `desenho.js` + checagem
  manual (passo 8)

**Interfaces:**
- Removes: `patricia.carregandoPulo`, `patricia.tempoCarregandoPulo`,
  `iniciarCargaPulo()`, `soltarPulo()`, `fase.temPuloCarregado`,
  `TAMANHOS_OBSTACULOS.porta_alta`, `sprites.porta_alta`,
  `TEMPO_MAX_CARGA_PULO`, `FORCA_PULO_CARREGADO_MIN/MAX`.
- Produces: `TAMANHOS_OBSTACULOS.portao` (`{ largura: 40, altura: 70,
  portao: true }` — **mesmo tamanho de `porta`**), `sprites.portaoAberto`/
  `portaoAvisando`/`portaoFechado`, constantes `TEMPO_PORTAO_ABERTO`/
  `TEMPO_PORTAO_AVISANDO`/`TEMPO_PORTAO_FECHADO`.
- Modifies: `aoPressionarPular()` volta a chamar `pular()` direto;
  `aoSoltarPular()` volta a só limpar `pularPressionado` (sem chamar
  nada mais) — o guard contra `mouseleave` continua.

- [ ] **Passo 1: Remover tudo do Pulo carregado em `js/dados.js`**

Remover a linha `sprites.porta_alta = sprites.porta;` (e o comentário
acima dela). Em `fases[3]` (fase 4), remover as linhas
`temPuloCarregado: true` e `dica: 'Segure o botão de PULAR...'`; trocar
`'porta_alta'` por `'portao'` no array `obstaculos`. Nas fases 1, 2, 3 e
5, remover a linha `temPuloCarregado: false`.

Conferir com `grep -n "temPuloCarregado\|porta_alta" js/dados.js` que só
sobra a referência a `'portao'` (nenhuma a `porta_alta`).

- [ ] **Passo 2: Sprites do portão em `js/dados.js`**

Logo depois de `sprites.maca_oscilante = sprites.maca;` (Task 1),
adicionar:
```js
// portão (fase 4): mesmo desenho da porta normal, só trocando a cor
// conforme o estado — aberto (cinza apagado, não colide), avisando
// (amarelo, ainda não colide, mas já mostra que vai fechar) e fechado
// (igual à porta normal, colide)
sprites.portaoAberto = { paleta: { 1: cores.vidaVazia, 2: cores.vidaVazia, 3: cores.vidaVazia, n: cores.vidaVazia }, grade: sprites.porta.grade };
sprites.portaoAvisando = { paleta: { 1: cores.destaque, 2: cores.obstaculo, 3: cores.destaque, n: cores.texto }, grade: sprites.porta.grade };
sprites.portaoFechado = sprites.porta;
```

- [ ] **Passo 3: Verificar sintaxe**

Rodar: `node --check js/dados.js`
Esperado: sem erro.

- [ ] **Passo 4: Remover tudo do Pulo carregado em `js/jogo.js`**

Remover: o bloco de comentário + as 3 constantes
(`TEMPO_MAX_CARGA_PULO`, `FORCA_PULO_CARREGADO_MIN`,
`FORCA_PULO_CARREGADO_MAX`); a linha `porta_alta: { largura: 40, altura:
110 },` de `TAMANHOS_OBSTACULOS`; `carregandoPulo: false,
tempoCarregandoPulo: 0` do objeto `patricia`; as funções
`iniciarCargaPulo()` e `soltarPulo()` inteiras; o bloco `if
(patricia.carregandoPulo) { patricia.tempoCarregandoPulo += dt; }`
dentro de `atualizar(dt)`; as linhas `patricia.carregandoPulo = false;`
e `patricia.tempoCarregandoPulo = 0;` dentro de `prepararFase` (mantém
`patricia.agachada = false;`).

Trocar o corpo de `aoPressionarPular()` de `iniciarCargaPulo();` para
`pular();`. Trocar o corpo de `aoSoltarPular()`: a função já tem o
guard `if (!pularPressionado) { return; } pularPressionado = false;` —
só remover a chamada `soltarPulo();` que vinha depois (a função passa a
só limpar o flag, sem mais nada).

Conferir com `grep -n "carregandoPulo\|CargaPulo\|FORCA_PULO_CARREGADO\|TEMPO_MAX_CARGA_PULO\|porta_alta"
js/jogo.js` que não sobrou nada.

- [ ] **Passo 5: Constantes e `TAMANHOS_OBSTACULOS.portao` em `js/jogo.js`**

No mesmo lugar onde as constantes do pulo carregado foram removidas,
adicionar:
```js
// portão (fase 4): aberto não colide, avisando ainda não colide (só
// prepara o jogador pro fechamento), fechado colide — igual a uma
// porta normal, com o MESMO tamanho (por isso a mesma margem de pulo
// que porta já tem continua valendo)
var TEMPO_PORTAO_ABERTO = 1.4;
var TEMPO_PORTAO_AVISANDO = 0.5;
var TEMPO_PORTAO_FECHADO = 1.2;
```
Em `TAMANHOS_OBSTACULOS`, adicionar `portao: { largura: 40, altura: 70,
portao: true }` (mesmo `largura`/`altura` de `porta`).

- [ ] **Passo 6: Ligar o portão em `gerarObstaculo()` e em `atualizar(dt)`**

Em `gerarObstaculo()`, no objeto empurrado em `listaObstaculos`,
adicionar (ao lado dos campos da maca oscilante da Task 1):
```js
estadoPortao: tamanho.portao ? 'aberto' : null,
tempoEstado: 0
```

No laço de obstáculos dentro de `atualizar(dt)`, antes da checagem de
colisão, adicionar a troca de estado:
```js
if (obstaculo.estadoPortao) {
    obstaculo.tempoEstado += dt;
    if (obstaculo.estadoPortao === 'aberto' && obstaculo.tempoEstado >= TEMPO_PORTAO_ABERTO) {
        obstaculo.estadoPortao = 'avisando';
        obstaculo.tempoEstado = 0;
    } else if (obstaculo.estadoPortao === 'avisando' && obstaculo.tempoEstado >= TEMPO_PORTAO_AVISANDO) {
        obstaculo.estadoPortao = 'fechado';
        obstaculo.tempoEstado = 0;
    } else if (obstaculo.estadoPortao === 'fechado' && obstaculo.tempoEstado >= TEMPO_PORTAO_FECHADO) {
        obstaculo.estadoPortao = 'aberto';
        obstaculo.tempoEstado = 0;
    }
}
```
E trocar a condição da colisão (`if (!jogoEstado.invencivel &&
retangulosColidem(hitboxPatricia, obstaculo))`) para só valer quando o
portão não está aberto/avisando:
```js
var portaoColide = !obstaculo.estadoPortao || obstaculo.estadoPortao === 'fechado';
if (!jogoEstado.invencivel && portaoColide && retangulosColidem(hitboxPatricia, obstaculo)) {
    perderVida();
}
```

- [ ] **Passo 7: Desenho do portão em `js/desenho.js`**

Em `desenharObstaculo(ctx, obstaculo)`, trocar a busca direta
`sprites[obstaculo.tipo]` por:
```js
var sprite;
if (obstaculo.estadoPortao === 'aberto') {
    sprite = sprites.portaoAberto;
} else if (obstaculo.estadoPortao === 'avisando') {
    sprite = sprites.portaoAvisando;
} else if (obstaculo.estadoPortao === 'fechado') {
    sprite = sprites.portaoFechado;
} else {
    sprite = sprites[obstaculo.tipo];
}
```
(mantém o `if (!sprite) { return; }` e a chamada de `desenharSprite`
que já existiam depois disso).

- [ ] **Passo 8: Tela de início, README e verificação final**

Em `index.html`, remover a linha `<p><strong>Pulo carregado...` e, na
linha do "Controle USB", tirar a menção a "segura o pulo carregado"
(mantém "botão A pula").
Em `README.md`, remover a linha "Pulo carregado" da tabela e, no
parágrafo final sobre os flags, tirar a menção a `temPuloCarregado`.

Rodar: `node --check js/dados.js && node --check js/jogo.js && node --check js/desenho.js`
Esperado: sem erro.

Rodar: `grep -rn "temPuloCarregado\|porta_alta\|carregandoPulo\|CargaPulo\|FORCA_PULO_CARREGADO" js/ index.html README.md`
Esperado: nenhuma ocorrência.

Abrir `index.html`, ir até a fase 4 e conferir: o portão alterna visualmente
entre as 3 cores; só machuca quando está na cor de "fechado"; dá pra ver
o aviso (amarelo) antes dele fechar de verdade; um toque rápido no pulo
continua vencendo `porta`/`cadeado`/`placa`/portão fechado, sem precisar
segurar nada.

- [ ] **Passo 9: Commit**

```bash
git add js/dados.js js/jogo.js js/desenho.js index.html README.md
git commit -m "feat: troca pulo carregado pelo portao na fase 4"
```
