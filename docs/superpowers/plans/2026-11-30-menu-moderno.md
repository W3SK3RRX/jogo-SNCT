# Tela de Início Moderna Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A tela de início ganha um visual mais moderno (gradiente, cartão com profundidade, animação de entrada, lista de controles com hierarquia, e um pequeno canvas decorativo animado da Patricia correndo), mantendo a paleta de cores atual.

**Architecture:** Mudança isolada em duas frentes: CSS puro para o layout/visual da tela (`style.css`), e uma função nova e independente em `telas.js` que desenha e anima um canvas pequeno só decorativo, reaproveitando sprites e `desenharSprite` já existentes em `desenho.js`. Não toca em `jogo.js` nem no estado do jogo.

**Tech Stack:** HTML5 Canvas 2D + CSS puro, JavaScript sem build. Sem framework de teste automatizado; verificação por `node --check` + checagem visual manual (mesmo padrão do resto do projeto — ver nota abaixo).

**Spec:** `docs/superpowers/specs/2026-11-30-menu-moderno-design.md`

**Nota de processo:** mudança pequena e isolada (uma tela, dois arquivos). Seguindo o mesmo precedente já estabelecido nesta sessão para o plano de cenários: execução direta na branch `main` (consentimento já dado pelo usuário), sem automated tests (não existem no projeto), sem worktree isolado. Verificação visual real (abrir no navegador) fica por conta do usuário, já que `file://` e servidor local não são abríveis neste ambiente.

## Global Constraints

- Só HTML, CSS e JS puro — sem frameworks, bibliotecas, build.
- Sem ES modules, sem `fetch`; scripts carregados em `<script src>` na ordem `dados.js`, `desenho.js`, `telas.js`, `jogo.js`.
- Não muda nenhuma cor em `:root` (`style.css`) nem em `cores` (`dados.js`) — só reusa o que já existe.
- Botões/área de toque com no mínimo 44px (regra já em vigor no projeto).
- Nomes/comentários em português, nível de aluno do 2º ano.

## Review Focus

- O canvas "herói" não pode quebrar se `document.getElementById('canvas-heroi')` rodar antes do elemento existir no HTML (ordem dos `<script>` já garante DOM pronto, mas checar mesmo assim).
- A animação do herói não pode interferir no loop principal do jogo (`jogo.js`) nem no `loopControle` já existente — precisa ser um `requestAnimationFrame` totalmente à parte.
- Textos dos controles não podem ficar ilegíveis/cortados com o novo layout, inclusive em tela estreita de celular.
- Botões continuam com no mínimo 44px de área de toque depois do restyle.
- `paletaPatricia.r` é global e mutável (usada também pelo jogo de verdade); a função do herói não pode deixá-la num estado errado pro resto do jogo (ela já seta isso a cada frame em `desenharPersonagem`, então não deve haver conflito, mas checar).

---

## Task 1: CSS — gradiente, cartão, tipografia e animação de entrada

**Files:**
- Modify: `style.css` (seção da tela de início: `.tela`, `.titulo-jogo`, `.subtitulo`, `.controles-info`, `.botao*`)

**Interfaces:**
- Nenhuma (só CSS); não muda nenhuma classe usada por outras telas sem checar antes se é compartilhada.

- [ ] **Passo 1: Conferir quais classes são exclusivas da tela de início e quais são compartilhadas**

Ler `style.css` inteiro (ou pelo menos todas as ocorrências de `.botao`, `.tela`, `.controles-info`) pra garantir que mudanças não quebrem outras telas (fim de jogo, final, créditos também usam `.tela` e `.botao`).

- [ ] **Passo 2: Aplicar o novo visual**

- Fundo da `.tela` (ou só de `#tela-inicio`) com gradiente usando as variáveis de cor já existentes (`--cor-fundo-geral`, `--cor-caixa`, etc.) — sem cor nova.
- Transformar `.controles-info` num "cartão" com leve sombra/transparência e um pouco mais de respiro.
- Reorganizar os parágrafos de controle com um marcador visual (ex.: uma barrinha colorida à esquerda de cada linha, ou um grid de 2 colunas rótulo/ação) em vez de texto corrido.
- Dar um leve brilho (`text-shadow`) ao `.titulo-jogo` usando `--cor-destaque`.
- Adicionar uma animação de entrada simples (`@keyframes` de opacidade/translateY) aplicada só em `#tela-inicio` (ou em `.tela` de um jeito que não atrapalhe a troca de tela depois).
- Garantir que `.botao`/`.botao-grande` continuam com `min-height`/`min-width` de 44px.

- [ ] **Passo 3: Verificar sintaxe**

Rodar: não há um "node --check" pra CSS; abrir o arquivo e conferir que não sobrou chave `{`/`}` solta (contagem igual de `{` e `}`) — `grep -o "{" style.css | wc -l` e `grep -o "}" style.css | wc -l` devem bater.

- [ ] **Passo 4: Checagem visual (manual, pelo usuário)**

Abrir `index.html`: tela de início deve continuar com os mesmos textos e os dois botões funcionando, só com visual mais trabalhado; demais telas (fim de jogo, final, créditos) não podem ter sido afetadas (elas também usam `.botao`/`.tela`).

- [ ] **Passo 5: Commit**

```bash
git add style.css
git commit -m "Moderniza o visual da tela de inicio (gradiente, cartao, tipografia)"
```

---

## Task 2: Canvas "herói" decorativo (Patricia correndo) na tela de início

**Files:**
- Modify: `index.html` (adiciona `<canvas id="canvas-heroi">` dentro de `#tela-inicio`, antes do `<h1>`)
- Modify: `js/telas.js` (nova função de desenho/animação do herói)
- Modify: `style.css` (classe de estilo do canvas herói: `max-width: 100%`, cantos arredondados, sombra)

**Interfaces:**
- Consumes: `sprites.patriciaCorrida1`, `sprites.patriciaCorrida2`, `sprites.patriciaCorrida3`, `sprites.patriciaCorrida4`, `paletaPatricia` e `cores` (todos já existentes em `dados.js`); `desenharSprite(ctx, grade, paleta, x, y, largura, altura)` (já existente em `desenho.js`).
- Produces: nenhuma interface nova consumida por outro código — é decorativo e autocontido.

- [ ] **Passo 1: Adicionar o canvas no HTML**

Em `index.html`, dentro de `#tela-inicio`, logo antes do `<h1 class="titulo-jogo">`, adicionar:
```html
<canvas id="canvas-heroi" width="280" height="130" class="canvas-heroi"></canvas>
```

- [ ] **Passo 2: Estilizar o canvas no CSS**

Em `style.css`, adicionar uma classe `.canvas-heroi` com `max-width: 100%`, `border-radius` e uma sombra leve, reaproveitando `--cor-caixa`/sombra já usada em `.controles-info` como referência de estilo (não cor nova).

- [ ] **Passo 3: Escrever a função de desenho/animação do herói em `js/telas.js`**

Adicionar, no fim do arquivo, uma seção nova com:
- `var canvasHeroi = document.getElementById('canvas-heroi');` e `var ctxHeroi = canvasHeroi ? canvasHeroi.getContext('2d') : null;` (o `if (canvasHeroi)` guarda contra o elemento não existir, por segurança).
- `desenharHeroiInicio(dt)`: desenha um fundo em gradiente (usando `ctxHeroi.createLinearGradient` com duas cores já existentes em `cores`, ex. `cores.ceuEuropa` e `cores.ceuBarreiras`), algumas estrelinhas fixas (lista de posições `[x, y]` escrita à mão, não calculada), e a Patricia correndo, trocando de quadro a cada ~0,12s entre os 4 sprites de corrida já existentes, desenhada com `desenharSprite`. Define `paletaPatricia.r = cores.jaleco` antes de desenhar (mesma convenção usada em `desenharPersonagem`).
- `loopHeroiInicio(agora)`: calcula `dt` a partir do timestamp do `requestAnimationFrame`, chama `desenharHeroiInicio(dt)`, e se re-agenda com `requestAnimationFrame(loopHeroiInicio)`. Só chama `requestAnimationFrame(loopHeroiInicio)` uma vez no fim do arquivo (fora de qualquer função) pra começar o loop, igual ao padrão já usado por `loopControle` em `jogo.js`.
- Tudo dentro de um `if (ctxHeroi) { ... }` ou com guarda equivalente, pra nunca quebrar se o elemento não existir.

- [ ] **Passo 4: Verificar sintaxe**

Rodar: `node --check js/telas.js`
Esperado: sem erro.

- [ ] **Passo 5: Verificar que o loop não conflita com o resto do jogo**

Rodar a simulação em Node (igual à usada no plano de cenários): carregar `dados.js` + `desenho.js` + `telas.js` num `vm` com um `document` falso (stub de `getElementById`/`querySelectorAll` que não quebra) e chamar a função de desenho do herói algumas vezes com um `ctx` falso, conferindo que não lança erro e que não mexe em nenhuma variável fora do que foi listado em Interfaces (só lê `sprites`/`cores`/`paletaPatricia`, não escreve em `jogoEstado` nem em nada de `jogo.js`).

- [ ] **Passo 6: Checagem visual (manual, pelo usuário)**

Abrir `index.html`: a Patricia deve aparecer correndo em loop dentro do pequeno canvas no topo da tela de início, sem travar nem gerar erro no console; trocar pra outra tela e voltar não deve duplicar o loop nem dar erro.

- [ ] **Passo 7: Commit**

```bash
git add index.html js/telas.js style.css
git commit -m "Adiciona canvas decorativo com a Patricia correndo na tela de inicio"
```
