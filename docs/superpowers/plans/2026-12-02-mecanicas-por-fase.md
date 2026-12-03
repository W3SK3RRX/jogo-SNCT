# Mecânicas por Fase Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** As fases 2, 3 e 4 ganham cada uma uma mecânica nova e exclusiva (Agachar, Registrar dado, Pulo carregado), do mesmo jeito que a fase 5 já tem o laser. A fase 1 não muda.

**Architecture:** Cada mecânica é controlada por um flag booleano por fase em `dados.js` (`temAgachar`, `temRegistro`, `temPuloCarregado`), no mesmo padrão que `temLaser` já usa hoje em `jogo.js`/`telas.js`. O botão/zona de toque da direita (`toque-direita`/`botao-laser`) vira um botão de ação genérico cujo rótulo e gesto (toque rápido ou segurar) mudam conforme o flag da fase atual. O botão/zona de pular passa a reagir a pressionar/soltar (em vez de só clicar), pra permitir o pulo carregado da fase 4 sem mudar o pulo instantâneo das outras fases.

**Tech Stack:** HTML5 Canvas 2D, JavaScript puro (sem build, sem módulos, sem framework de teste). Verificação de cada tarefa: `node --check` (sintaxe) mais checagem manual no navegador (abrir `index.html` com duplo clique e jogar a fase).

**Spec:** `docs/superpowers/specs/2026-12-02-mecanicas-por-fase-design.md`

## Global Constraints

- Só HTML, CSS e JS puro — sem frameworks, bibliotecas, build ou TypeScript.
- Sem ES modules e sem `fetch`; roda em `file://` com `<script src>` na ordem `dados.js`, `desenho.js`, `telas.js`, `jogo.js`.
- Nomes de função/variável e comentários em português; funções curtas, sem classes/padrões avançados; nível de aluno do 2º ano.
- `dados.js` continua só dados (fases, sprites, textos); lógica de jogo fica em `jogo.js`, desenho em `desenho.js`, telas/HUD em `telas.js`.
- Botões/zonas de toque com no mínimo 44px (já garantido pelo CSS existente, não mexer nesse mínimo).
- Mecânicas são exclusivas por fase (não cumulativas): cada flag só é `true` na sua própria fase.
- Item/painel que passa sem ser pego ou registrado nunca tira vida — a filosofia de "ajudar, não punir" da fase 5 vale para a fase 3 também.

## Review Focus

- Soltar o dedo/mouse **fora** do botão/zona (em vez de soltar em cima dele) enquanto segura pra agachar ou carregar o pulo — sem tratar `mouseleave`/`touchcancel`, a Patricia fica "presa" agachada ou carregando o pulo pra sempre. Testar: segurar e arrastar o ponteiro/dedo pra fora do botão antes de soltar.
- Perder uma vida ou reiniciar a fase (`perderVida`, `prepararFase`, `tentarDeNovo`) enquanto `agachada` ou `carregandoPulo` está ativo — o estado precisa voltar a `false`/`0`, senão a próxima vida começa travada num desses estados. Testar: segurar o botão de ação/pulo e bater num obstáculo no mesmo instante.
- Pausar (`P`/`Esc`) no meio de uma pressão seguradas (agachar ou carregar pulo) — como `atualizar()` não roda pausado, o cronômetro da carga do pulo deve parar e retomar certo, sem "vazar" um pulo com força errada ao despausar.
- O rótulo do botão de ação (`AGACHAR`/`REGISTRAR`/`LASER`/escondido) precisa atualizar no instante em que a fase muda (`prepararFase`/`continuarAposCartao`), não só quando o HUD é redesenhado por outro motivo — senão o jogador vê o rótulo da fase anterior por um instante.
- Pulo carregado: a força mínima (toque rápido) ainda precisa vencer os obstáculos "normais" já existentes da fase 4 (`porta` 70px, `cadeado` 34px, `placa` 30px) — só o novo obstáculo alto (`porta_alta`) deve exigir carregar. Testar pulando rápido em cada obstáculo normal da fase 4.

---

## Task 1: Controles de pressão/soltura unificados (sem mudança de gameplay)

Prepara o pulo e o botão de ação pra reagir a "pressionar" e "soltar" (não só "clicar"), e cria o despachante genérico da ação da fase. Depois desta tarefa o jogo deve se comportar **exatamente igual** a hoje (pulo instantâneo em todas as fases, laser só na fase 5) — só muda o mecanismo por baixo.

**Files:**
- Modify: `js/jogo.js:206-237` (funções `pular`/`dispararLaser`, e a área de `ligarControles()` no fim do arquivo)
- Test: nenhum framework automatizado; verificação por `node --check` + checagem manual (passo 4)

**Interfaces:**
- Produces: `aoPressionarPular()`, `aoSoltarPular()`, `aoPressionarAcao()`, `aoSoltarAcao()`, `executarAcaoDaFase()` — funções globais em `jogo.js` que as Tarefas 2-4 vão expandir (hoje ficam quase vazias/no-op, chamando só o que já existe).
- Consumes: `pular()`, `dispararLaser()`, `jogoEstado`, `fases` (já existentes).

- [ ] **Passo 1: Criar as funções de despacho em `js/jogo.js`, logo depois de `dispararLaser`**

```js
// Dispara a ação do botão de ação (toque rápido), de acordo com o que
// a fase atual tem: laser (fase 5) ou registrar dado (fase 3, tarefa
// futura). Nas fases sem nenhum dos dois, não faz nada.
function executarAcaoDaFase() {
    if (!jogoEstado.rodando || jogoEstado.pausado) {
        return;
    }
    var fase = fases[jogoEstado.faseAtual];
    if (fase.temLaser) {
        dispararLaser();
    }
}

// Chamada ao pressionar o botão/zona/tecla de pular. Na fase com pulo
// carregado (tarefa futura) vai começar a carregar em vez de pular na
// hora; por enquanto só pula, como já era.
function aoPressionarPular() {
    pular();
}

// Chamada ao soltar o botão/zona/tecla de pular. Só importa na fase de
// pulo carregado (tarefa futura); por enquanto não faz nada.
function aoSoltarPular() {
}

// Chamada ao pressionar o botão/zona de ação. Só importa na fase de
// agachar (tarefa futura); por enquanto não faz nada.
function aoPressionarAcao() {
}

// Chamada ao soltar o botão/zona de ação. Dispara a ação de toque rápido
// (laser/registrar) e, na fase de agachar (tarefa futura), levanta.
function aoSoltarAcao() {
    executarAcaoDaFase();
}
```

- [ ] **Passo 2: Verificar sintaxe**

Rodar: `node --check js/jogo.js`
Esperado: sem erro.

- [ ] **Passo 3: Reescrever a parte de controles em `ligarControles()` pra usar pressionar/soltar**

Trocar os `addEventListener('click', ...)` de `toque-esquerda`, `toque-direita`, `botao-pular` e `botao-laser` por pares de pressionar/soltar:
- Pressionar (`mousedown` e `touchstart`) em `toque-esquerda`/`botao-pular` chama `aoPressionarPular()`.
- Soltar (`mouseup`, `mouseleave`, `touchend`, `touchcancel`) em `toque-esquerda`/`botao-pular` chama `aoSoltarPular()`.
- Pressionar em `toque-direita`/`botao-laser` chama `aoPressionarAcao()`.
- Soltar em `toque-direita`/`botao-laser` chama `aoSoltarAcao()`.

No `keydown` (dentro do `if` de Espaço/↑/W), trocar a chamada de `pular()` por `aoPressionarPular()`. No `keydown` do X/Enter, trocar `dispararLaser()` por `executarAcaoDaFase()`. Adicionar um novo listener `document.addEventListener('keyup', ...)` que chama `aoSoltarPular()` quando a tecla solta é Espaço/↑/W (mesma checagem de tecla usada no `keydown`, sem o `evento.repeat` — `keyup` não repete sozinho).

- [ ] **Passo 4: Verificar sintaxe e jogar manualmente**

Rodar: `node --check js/jogo.js`
Esperado: sem erro.

Abrir `index.html` com duplo clique e conferir, em pelo menos duas fases (ex.: 1 e 5): pular com teclado, clique do mouse e toque continuam instantâneos; na fase 5, o laser continua disparando com X/Enter, o botão LASER e a metade direita da tela.

- [ ] **Passo 5: Commit**

```bash
git add js/jogo.js
git commit -m "feat: unifica controles de pular/ação em pressionar e soltar"
```

---

## Task 2: Fase 2 — Agachar

**Files:**
- Modify: `js/dados.js` (sprites; fase 2, dentro de `fases`; variável `dicaInicial`)
- Modify: `js/jogo.js` (constantes, `patricia`, `TAMANHOS_OBSTACULOS`, `gerarObstaculo`, `obterHitboxPatricia`, `pular`, `aoPressionarAcao`/`aoSoltarAcao`, `ligarControles`, `prepararFase`)
- Modify: `js/desenho.js` (`desenharPersonagem`)
- Modify: `js/telas.js` (`mostrarDicaInicial`, `atualizarHUD`)
- Test: `node --check` nos arquivos `.js` tocados + checagem manual (passo 8)

**Interfaces:**
- Produces: `patricia.agachada` (booleano), `iniciarAgachar()`, `pararAgachar()`, `fase.temAgachar`, `fase.dica` (texto da dica inicial da fase, ou `undefined` se não tiver), `sprites.patriciaAgachada`, `sprites.aviso_suspenso`, `TAMANHOS_OBSTACULOS.aviso_suspenso` (com `suspenso: true`).
- Consumes: `aoPressionarAcao`/`aoSoltarAcao` (Task 1 — expandidos aqui), `obterHitboxPatricia` (Task atual, substitui a versão da Task 1/original).

- [ ] **Passo 1: Adicionar os sprites novos em `js/dados.js` (dentro de `sprites`)**

Adicionar `patriciaAgachada` (pose baixa, mesma `paletaPatricia`, uma grade mais larga e baixa que as de corrida — metade da altura, só corpo dobrado) e `aviso_suspenso` (uma faixa/placa pendurada, pode reusar `paletaPatricia`/`cores` já existentes ou uma paleta simples de 2-3 cores). Seguir o estilo das grades já existentes (string de caracteres, `.` é vazio).

- [ ] **Passo 2: Adicionar o campo `dica` nas fases e remover a variável solta `dicaInicial`**

Em `fases[0]` (fase 1), adicionar `dica: 'Aperte ESPAÇO ou toque na tela para pular'` (o texto que já estava em `dicaInicial`) e remover a linha `var dicaInicial = ...` (não é mais usada). Em `fases[1]` (fase 2), adicionar:
- `temAgachar: true`
- `dica: 'Segure o botão de AGACHAR (ou ↓ / S) para passar por baixo dos avisos suspensos'`
- em `obstaculos`, acrescentar `'aviso_suspenso'` à lista existente (`['pilha_provas', 'relogio']` → `['pilha_provas', 'relogio', 'aviso_suspenso']`)

Nas fases 3, 4 e 5, adicionar `temAgachar: false` (mesmo padrão explícito que `temLaser` já usa em todas as fases).

- [ ] **Passo 3: Verificar sintaxe**

Rodar: `node --check js/dados.js`
Esperado: sem erro.

- [ ] **Passo 4: Constantes e estado novo em `js/jogo.js`**

Perto de `PATRICIA_Y_CHAO`, adicionar:
```js
var PATRICIA_ALTURA_AGACHADA = 42; // altura da Patricia agachada (menos da metade de 72)
var ALTURA_SUSPENSAO = 54; // altura (acima do chão) do fundo do obstáculo suspenso
```
Em `TAMANHOS_OBSTACULOS`, adicionar `aviso_suspenso: { largura: 54, altura: 32, suspenso: true }`.
Em `patricia` (objeto), adicionar `agachada: false`.

- [ ] **Passo 5: `iniciarAgachar`/`pararAgachar`, hitbox agachada e obstáculo suspenso**

Logo depois de `pular()`:
```js
// Agacha (só funciona no chão, só na fase que tem temAgachar)
function iniciarAgachar() {
    if (!jogoEstado.rodando || jogoEstado.pausado) {
        return;
    }
    if (!fases[jogoEstado.faseAtual].temAgachar || !patricia.noChao) {
        return;
    }
    patricia.agachada = true;
}

// Levanta (pode ser chamada a qualquer momento, sem checagem)
function pararAgachar() {
    patricia.agachada = false;
}
```

Em `pular()`, logo no começo (antes do `if (patricia.noChao)`), impedir pular agachada: `if (patricia.agachada) { return; }`.

Em `obterHitboxPatricia()`, adicionar um ramo pra quando `patricia.agachada` é verdadeiro: a Patricia agachada "desce" o topo do corpo mantendo os pés no chão, então o topo da hitbox fica em `patricia.y + (PATRICIA_ALTURA - PATRICIA_ALTURA_AGACHADA)` em vez de `patricia.y - 12`, e a altura usada é `PATRICIA_ALTURA_AGACHADA` em vez de `PATRICIA_ALTURA` (`x`/`largura` continuam iguais). Comentar por que: isso é o mesmo deslocamento que `desenharPersonagem` (Passo 7) vai usar pra desenhar a pose agachada no lugar certo.

Em `gerarObstaculo()`, depois de calcular `tamanho`, decidir o `y`: se `tamanho.suspenso` for verdadeiro, `y = CHAO_Y - ALTURA_SUSPENSAO - tamanho.altura` (flutua no ar); senão, `y = CHAO_Y - tamanho.altura` (no chão, como já era).

- [ ] **Passo 6: Ligar o agachar ao botão/zona de ação e ao teclado**

Em `aoPressionarAcao()` (Task 1), chamar `iniciarAgachar()`.
Em `aoSoltarAcao()` (Task 1), chamar `pararAgachar()` **antes** de `executarAcaoDaFase()` (levantar primeiro, depois disparar a ação de toque rápido, que nesta fase não faz nada porque `temAgachar` não ativa `executarAcaoDaFase`).
No `keydown` de `ligarControles()`, adicionar um `else if` pras teclas `ArrowDown`, `s` e `S` chamando `iniciarAgachar()`. No `keyup` (criado na Task 1), adicionar a mesma checagem de tecla chamando `pararAgachar()`.

- [ ] **Passo 7: Pose agachada em `js/desenho.js`**

Em `desenharPersonagem`, quando `patricia.noChao && patricia.agachada`, usar `sprites.patriciaAgachada` e desenhar com `altura = PATRICIA_ALTURA_AGACHADA` numa posição `y = patricia.y + (PATRICIA_ALTURA - PATRICIA_ALTURA_AGACHADA)` (mesma conta do Passo 5), em vez de `PATRICIA_ALTURA`/`patricia.y`. Nos outros casos (pulando, correndo), nada muda.

- [ ] **Passo 8: Dica inicial genérica em `js/telas.js` e `js/jogo.js`**

Em `telas.js`, trocar a assinatura de `mostrarDicaInicial(mostrar)` por `mostrarDicaInicial(texto)`: se `texto` for verdadeiro, usa `texto` em vez da variável `dicaInicial` (que não existe mais); senão esconde, como já era.
Em `jogo.js`, em `prepararFase`, trocar `mostrarDicaInicial(indice === 0); if (indice === 0) { setTimeout(...) }` por:
```js
mostrarDicaInicial(fase.dica);
if (fase.dica) {
    setTimeout(function () {
        mostrarDicaInicial(null);
    }, 5000);
}
```

Na mesma função `prepararFase`, junto com as outras linhas que resetam a `patricia` (`patricia.velocidadeY = 0; patricia.noChao = true;`), adicionar `patricia.agachada = false;` — toda fase nova (ou reinício de fase/vidas) tem que começar sem a Patricia presa agachada.

Em `atualizarHUD` (`telas.js`), generalizar o botão de ação (hoje só mostra "LASER"):
```js
var botaoAcao = document.getElementById('botao-laser');
if (faseObj.temLaser) {
    botaoAcao.textContent = 'LASER';
    botaoAcao.classList.remove('escondida');
} else if (faseObj.temAgachar) {
    botaoAcao.textContent = 'AGACHAR';
    botaoAcao.classList.remove('escondida');
} else {
    botaoAcao.classList.add('escondida');
}
```

- [ ] **Passo 9: Verificar sintaxe e jogar manualmente**

Rodar: `node --check js/dados.js && node --check js/jogo.js && node --check js/desenho.js && node --check js/telas.js`
Esperado: sem erro.

Abrir `index.html`, ir até a fase 2 e conferir: segurar ↓/S (ou o botão AGACHAR/metade direita) agacha a Patricia; soltar levanta; um obstáculo suspenso bate nela se ela passar em pé, mas não se estiver agachada; os obstáculos `pilha_provas`/`relogio` continuam exigindo pulo; a dica da fase 2 aparece nos primeiros segundos e some sozinha; a dica da fase 1 (pular) continua aparecendo normalmente nela. Conferir também os dois casos do "Review Focus": segurar o botão AGACHAR e arrastar o ponteiro/dedo pra fora antes de soltar (ela não pode ficar presa agachada); e perder uma vida ou dar "Tentar de novo" enquanto está agachada (a próxima tentativa/fase tem que começar em pé).

- [ ] **Passo 10: Commit**

```bash
git add js/dados.js js/jogo.js js/desenho.js js/telas.js
git commit -m "feat: adiciona a mecanica de agachar na fase 2"
```

---

## Task 3: Fase 3 — Registrar dado

**Files:**
- Modify: `js/dados.js` (sprites; fase 3)
- Modify: `js/jogo.js` (`jogoEstado`, listas/temporizadores, `gerarPainel`, `registrarDado`, `executarAcaoDaFase`, `atualizar`, `prepararFase`, `iniciarNovoJogo`)
- Modify: `js/desenho.js` (`desenharPainel`, laço de desenho)
- Modify: `js/telas.js` (`atualizarHUD`)
- Modify: `index.html` (elemento `#hud-registrados`)
- Modify: `style.css` (estilo de `#hud-registrados`)
- Test: `node --check` nos arquivos `.js` tocados + checagem manual (passo 9)

**Interfaces:**
- Produces: `listaPaineis` (lista global, itens `{ x, y, largura, altura, registrado }`), `gerarPainel()`, `registrarDado()`, `jogoEstado.casosRegistrados`, `fase.temRegistro`, `fase.painel` (`{ tipo, pontos }` — mesmo formato de `fase.coletavel`), `sprites.painel`.
- Consumes: `executarAcaoDaFase` e `retangulosColidem`/`obterHitboxPatricia` (já existentes).

- [ ] **Passo 1: Sprite do painel em `js/dados.js`**

Adicionar `sprites.painel` (uma prancheta/quadro simples, reaproveitando cores já existentes em `cores` ou uma paleta própria pequena).

- [ ] **Passo 2: Dados da fase 3 em `js/dados.js`**

Em `fases[2]` (fase 3), adicionar:
- `temRegistro: true`
- `dica: 'Aperte REGISTRAR (ou X / Enter) perto de um painel para registrar o dado'`
- `painel: { tipo: 'painel_dados', pontos: 20 }`

Nas fases 1, 2, 4 e 5, adicionar `temRegistro: false`.

- [ ] **Passo 3: Verificar sintaxe**

Rodar: `node --check js/dados.js`
Esperado: sem erro.

- [ ] **Passo 4: Geração do painel em `js/jogo.js`**

Perto de `listaPacientes`, adicionar `var listaPaineis = [];` e `var tempoProxPainel = 2;`.
Depois de `gerarPaciente()`:
```js
function gerarPainel() {
    var fase = fases[jogoEstado.faseAtual];
    if (!fase.painel) {
        return;
    }
    if (temItemPertoDoSpawn(listaObstaculos, ESPACO_MINIMO_ENTRE_ITENS)) {
        return;
    }
    listaPaineis.push({
        tipo: fase.painel.tipo,
        x: LARGURA_JOGO + 20,
        y: CHAO_Y - 70,
        largura: 30,
        altura: 40,
        registrado: false
    });
}
```

- [ ] **Passo 5: `registrarDado()` e o laço de atualização do painel**

Depois de `dispararLaser()`:
```js
// Registra um painel de dados que esteja na frente da Patricia (só
// existe na fase que tem temRegistro: true)
function registrarDado() {
    if (!jogoEstado.rodando || jogoEstado.pausado) {
        return;
    }
    if (!fases[jogoEstado.faseAtual].temRegistro) {
        return;
    }
    var hitboxPatricia = obterHitboxPatricia();
    for (var i = 0; i < listaPaineis.length; i++) {
        var painel = listaPaineis[i];
        if (!painel.registrado && retangulosColidem(hitboxPatricia, painel)) {
            painel.registrado = true;
            jogoEstado.pontos += fases[jogoEstado.faseAtual].painel.pontos;
            jogoEstado.casosRegistrados++;
            return; // só registra um painel por aperto
        }
    }
}
```

Em `executarAcaoDaFase()` (Task 1), adicionar `else if (fase.temRegistro) { registrarDado(); }`.

Em `atualizar(dt)`, perto do bloco "coletáveis", adicionar geração e movimento do painel (mesmo padrão do bloco de coletáveis, mas **sem** colisão automática — o painel só some ao sair da tela, nunca por toque):
```js
if (podeGerarCoisaNova && fase.painel) {
    tempoProxPainel -= dt;
    if (tempoProxPainel <= 0) {
        gerarPainel();
        tempoProxPainel = aleatorioEntre(2, 3.5);
    }
}
for (var pn = listaPaineis.length - 1; pn >= 0; pn--) {
    var p2 = listaPaineis[pn];
    p2.x -= velocidade * dt;
    if (p2.x + p2.largura < 0) {
        listaPaineis.splice(pn, 1);
    }
}
```

- [ ] **Passo 6: Reset de estado em `prepararFase`/`iniciarNovoJogo`**

Em `prepararFase`, junto com `listaPacientes = [];`, adicionar `listaPaineis = [];` e `tempoProxPainel = aleatorioEntre(2, 3.5);` (mesmo "respiro" inicial que os outros temporizadores já ganham).
Em `iniciarNovoJogo`, junto com `jogoEstado.pessoasAjudadas = 0;`, adicionar `jogoEstado.casosRegistrados = 0;`.

- [ ] **Passo 7: Desenho do painel em `js/desenho.js`**

Depois de `desenharPaciente`:
```js
function desenharPainel(ctx, painel) {
    var sprite = sprites.painel;
    desenharSprite(ctx, sprite.grade, sprite.paleta, painel.x, painel.y, painel.largura, painel.altura);
}
```
Em `jogo.js`, na função `desenhar()`, adicionar um laço chamando `desenharPainel(ctx, listaPaineis[p])` (mesmo padrão do laço de `listaPacientes`), antes do laço de `itemMarco`.

- [ ] **Passo 8: HUD do contador de casos registrados**

Em `index.html`, perto de `#hud-ajudados`, adicionar `<span id="hud-registrados" class="escondida"></span>` (dentro do mesmo `#hud`).
Em `style.css`, incluir `#hud-registrados` na mesma regra de `#hud-ajudados` (`#hud-ajudados, #hud-registrados { color: var(--cor-destaque); }`).
Em `atualizarHUD` (`telas.js`), ao lado do bloco de `hud-ajudados`, adicionar:
```js
var hudRegistrados = document.getElementById('hud-registrados');
if (faseObj.temRegistro) {
    hudRegistrados.classList.remove('escondida');
    hudRegistrados.textContent = 'Casos registrados: ' + jogoEstado.casosRegistrados;
} else {
    hudRegistrados.classList.add('escondida');
}
```
No mesmo `if/else` do botão de ação (criado na Task 2, Passo 8), adicionar um `else if (faseObj.temRegistro) { botaoAcao.textContent = 'REGISTRAR'; botaoAcao.classList.remove('escondida'); }`.

- [ ] **Passo 9: Verificar sintaxe e jogar manualmente**

Rodar: `node --check js/dados.js && node --check js/jogo.js && node --check js/desenho.js && node --check js/telas.js`
Esperado: sem erro.

Abrir `index.html`, ir até a fase 3 e conferir: painéis aparecem e passam sem machucar se ignorados; apertar X/Enter (ou o botão REGISTRAR/metade direita) perto de um painel soma pontos e aumenta "Casos registrados" no HUD; a dica da fase aparece e some sozinha.

- [ ] **Passo 10: Commit**

```bash
git add js/dados.js js/jogo.js js/desenho.js js/telas.js index.html style.css
git commit -m "feat: adiciona a mecanica de registrar dado na fase 3"
```

---

## Task 4: Fase 4 — Pulo carregado

**Files:**
- Modify: `js/dados.js` (sprites; fase 4)
- Modify: `js/jogo.js` (constantes, `patricia`, `TAMANHOS_OBSTACULOS`, `iniciarCargaPulo`, `soltarPulo`, `aoPressionarPular`/`aoSoltarPular`, `atualizar`)
- Test: `node --check js/dados.js js/jogo.js` (um por vez) + checagem manual (passo 6)

**Interfaces:**
- Produces: `patricia.carregandoPulo`, `patricia.tempoCarregandoPulo`, `iniciarCargaPulo()`, `soltarPulo()`, `fase.temPuloCarregado`, `TAMANHOS_OBSTACULOS.porta_alta`.
- Consumes: `aoPressionarPular`/`aoSoltarPular` (Task 1).

- [ ] **Passo 1: Dados da fase 4 em `js/dados.js`**

Em `fases[3]` (fase 4), adicionar:
- `temPuloCarregado: true`
- `dica: 'Segure o botão de PULAR mais tempo para pular mais alto e vencer barreiras altas'`
- em `obstaculos`, acrescentar `'porta_alta'` à lista existente

Logo depois de onde `sprites.porta` é definido, adicionar `sprites.porta_alta = sprites.porta;` (reaproveita o mesmo desenho, só muda de tamanho).
Nas fases 1, 2, 3 e 5, adicionar `temPuloCarregado: false`.

- [ ] **Passo 2: Verificar sintaxe**

Rodar: `node --check js/dados.js`
Esperado: sem erro.

- [ ] **Passo 3: Constantes, estado e tamanho do obstáculo alto em `js/jogo.js`**

Perto de `FORCA_PULO`, adicionar:
```js
// pulo carregado (só na fase 4): soltar na hora dá o pulo mínimo, segurar
// até TEMPO_MAX_CARGA_PULO segundos dá o pulo máximo. Os números vêm de
// v = raiz(2 * GRAVIDADE * altura_desejada): mínimo limpa os obstáculos
// "normais" da fase (até 70px), máximo limpa o obstáculo alto (110px)
var TEMPO_MAX_CARGA_PULO = 0.35;
var FORCA_PULO_CARREGADO_MIN = -620;
var FORCA_PULO_CARREGADO_MAX = -780;
```
Em `TAMANHOS_OBSTACULOS`, adicionar `porta_alta: { largura: 40, altura: 110 }`.
Em `patricia`, adicionar `carregandoPulo: false, tempoCarregandoPulo: 0`.
Em `prepararFase`, junto da linha `patricia.agachada = false;` (adicionada na Task 2), adicionar `patricia.carregandoPulo = false; patricia.tempoCarregandoPulo = 0;` — mesmo motivo: nenhuma fase pode começar com um pulo "preso" carregando.

- [ ] **Passo 4: `iniciarCargaPulo`/`soltarPulo`**

Depois de `pular()`:
```js
// Começa a carregar o pulo (só na fase com temPuloCarregado, só no chão).
// Nas outras fases, pula na hora, como sempre.
function iniciarCargaPulo() {
    if (!jogoEstado.rodando || jogoEstado.pausado) {
        return;
    }
    if (!fases[jogoEstado.faseAtual].temPuloCarregado) {
        pular();
        return;
    }
    if (!patricia.noChao || patricia.carregandoPulo) {
        return;
    }
    patricia.carregandoPulo = true;
    patricia.tempoCarregandoPulo = 0;
}

// Solta o pulo carregado, com força entre o mínimo e o máximo de acordo
// com quanto tempo ficou segurando (até o teto de TEMPO_MAX_CARGA_PULO)
function soltarPulo() {
    if (!patricia.carregandoPulo) {
        return;
    }
    var fracao = Math.min(patricia.tempoCarregandoPulo / TEMPO_MAX_CARGA_PULO, 1);
    var forca = FORCA_PULO_CARREGADO_MIN + (FORCA_PULO_CARREGADO_MAX - FORCA_PULO_CARREGADO_MIN) * fracao;
    patricia.velocidadeY = forca;
    patricia.noChao = false;
    patricia.carregandoPulo = false;
}
```

Em `aoPressionarPular()` (Task 1), trocar o corpo por `iniciarCargaPulo();` (que já decide internamente se pula na hora ou começa a carregar). Em `aoSoltarPular()` (Task 1), trocar o corpo (vazio) por `soltarPulo();`.

- [ ] **Passo 5: Acumular o tempo de carga em `atualizar(dt)`**

Logo antes do bloco "física do pulo (gravidade simples)", adicionar:
```js
if (patricia.carregandoPulo) {
    patricia.tempoCarregandoPulo += dt;
}
```

- [ ] **Passo 6: Verificar sintaxe e jogar manualmente**

Rodar: `node --check js/dados.js && node --check js/jogo.js`
Esperado: sem erro.

Abrir `index.html`, ir até a fase 4 e conferir: um toque rápido no botão/zona/tecla de pular continua vencendo `porta`, `cadeado` e `placa`; segurar mais tempo antes de soltar pula mais alto e vence o novo obstáculo alto (`porta_alta`); nas outras fases (ex.: fase 1), o pulo continua instantâneo, sem precisar segurar. Conferir também os dois casos do "Review Focus": segurar o botão de pular e arrastar o ponteiro/dedo pra fora antes de soltar (não pode travar o pulo); e pausar (P/Esc) no meio de uma carga, despausar e soltar (a força do pulo tem que corresponder ao tempo realmente segurado, sem "vazar" enquanto estava pausado).

- [ ] **Passo 7: Commit**

```bash
git add js/dados.js js/jogo.js
git commit -m "feat: adiciona o pulo carregado na fase 4"
```
