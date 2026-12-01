# Cenários Variados Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Cada um dos 6 cenários do jogo passa a alternar entre 3–4 elementos de fundo diferentes (hoje é sempre o mesmo elemento repetindo), numa ordem que parece misturada em vez de um ciclo óbvio, sem nunca mudar de elemento ao rolar a tela.

**Architecture:** Um objeto `configCenarios` em `desenho.js` guarda, por cenário, uma lista de funções de desenho (`elementos`) e uma lista maior de índices escrita à mão já misturada (`padrao`). `desenharCamadaFundo` calcula um índice absoluto de posição (`indiceSlotBase + i`) e usa `padrao[indiceSlot % padrao.length]` pra escolher qual função de `elementos` chamar em cada posição. Isso garante que a mesma posição do mundo sempre mostre o mesmo elemento.

**Tech Stack:** HTML5 Canvas 2D, JavaScript puro (sem build, sem módulos). Projeto não tem framework de teste automatizado; a verificação de cada tarefa é `node --check` (sintaxe) mais checagem visual manual (abrir `index.html` com duplo clique e olhar o cenário).

**Spec:** `docs/superpowers/specs/2026-11-30-cenarios-variados-design.md`

## Global Constraints

- Só HTML, CSS e JS puro — sem frameworks, bibliotecas, build ou TypeScript.
- Sem ES modules e sem `fetch`; tudo roda em `file://` com `<script src>` na ordem `dados.js`, `desenho.js`, `telas.js`, `jogo.js`.
- Nomes de função e variável em português; comentários em português; funções curtas, sem classes/padrões avançados; nível de aluno do 2º ano do técnico.
- `dados.js` continua só dados (cores, textos); a lógica de desenho (inclusive `configCenarios`, que referencia funções) fica em `desenho.js`.
- Nenhum recurso externo (CDN, fontes, imagens remotas); tudo desenhado com formas de canvas, no mesmo estilo visual do que já existe em `desenho.js`.
- Não mexe em obstáculos, coletáveis, personagem, item do marco ou no número de camadas de parallax (continuam sendo 2).

## Review Focus

- Elemento muda de tipo ao sair e voltar a aparecer na tela (bug de "flicker" se o índice de posição não for absoluto) — checar visualmente rolando bastante tempo numa fase.
- Cenário `barreiras` depois da transição pra `europa` no meio da fase 4: `desenharCamadaFundo` recebe `jogoEstado.cenarioAtual`, que muda de `'barreiras'` pra `'europa'` nesse ponto — conferir que `configCenarios.europa` existe e cobre esse caso (já é tratado por `tipoCenario`, só confirmar que o nome bate).
- Textos em placas (`placa` do Hospital e de Barreiras) não podem estourar a largura do espaçamento (160px) nem sobrepor o elemento vizinho.
- Cores novas adicionadas em `cores` (`dados.js`) não podem colidir com nomes já existentes (ex.: não reusar `poste` se já existir algo com esse nome).
- `configCenarios` não pode quebrar se `tipoCenario` vier com um valor não mapeado (hoje `corDoCeu` já tem um `default`; `desenharCamadaFundo` precisa de uma saída segura equivalente, não travar o jogo).

---

## Task 1: Mecanismo central (`configCenarios` + índice absoluto de posição) + cores novas

**Files:**
- Modify: `js/desenho.js:126-155` (função `desenharCamadaFundo` e o `switch` que ela usa)
- Modify: `js/dados.js` (objeto `cores`, dentro do bloco de "cores de chão e construções")
- Test: nenhum framework automatizado; verificação por `node --check` + checagem visual (passo 4)

**Interfaces:**
- Produces: `configCenarios` (objeto global em `desenho.js`, chaveado por `tipoCenario`: `'harlem'`, `'escola'`, `'hospital'`, `'barreiras'`, `'europa'`, `'clinica'`), cada entrada no formato `{ elementos: [funcaoDesenho, ...], padrao: [indice, ...] }`. As tarefas 2–7 só adicionam entradas nessas listas (não mudam a forma do objeto).
- Produces: `desenharCamadaFundo(ctx, tipoCenario, desloc)` mantém a mesma assinatura, mas passa a escolher a função de desenho via `configCenarios`.
- Consumes: `cores` (`dados.js`), já carregado antes de `desenho.js`.

- [ ] **Passo 1: Adicionar as cores novas em `cores` (`js/dados.js`)**

Adicionar estas chaves no objeto `cores`, logo após `clinicaDetalhe` (seção "cores de chão e construções"):
```js
arvoreFolhas: '#3f7d4a',
poste: '#444444',
luzPoste: '#fff4c2',
bancaToldo: '#d35400',
quadroNegro: '#1b2e1b',
universidadeColuna: '#f5f0e1',
estatua: '#9a9a9a',
bancoPerna: '#2c2c2c',
telhadoEuropa2: '#2a3658',
metalInstrumento: '#c7d3da'
```

- [ ] **Passo 2: Verificar sintaxe**

Rodar: `node --check js/dados.js`
Esperado: sem erro (sem saída).

- [ ] **Passo 3: Criar `configCenarios` e reescrever `desenharCamadaFundo` em `js/desenho.js`**

Substituir o corpo de `desenharCamadaFundo` (linhas 128-155 hoje) por uma versão que:
1. Calcula `var indiceSlotBase = Math.floor(desloc / espacamento);` antes do laço.
2. Dentro do laço, mantém um contador `i` (começando em 0, incrementado a cada volta).
3. Calcula `var indiceSlot = indiceSlotBase + i;`.
4. Busca `var cenario = configCenarios[tipoCenario];` e, se não existir (`!cenario`), pula a iteração sem desenhar nada (mantém o laço seguro, sem travar).
5. Se existir, calcula `var indiceElemento = cenario.padrao[indiceSlot % cenario.padrao.length];` (usar valor absoluto se `indiceSlot` puder ser negativo — ele pode ser, já que `desloc` só cresce mas `Math.floor` de divisão por inteiro positivo não gera negativo aqui; ainda assim, usar `((indiceSlot % cenario.padrao.length) + cenario.padrao.length) % cenario.padrao.length` pra proteger contra resto negativo) e chama `cenario.elementos[indiceElemento](ctx, x)`.

Declarar `configCenarios` como `var configCenarios = { harlem: { elementos: [desenharFundoHarlem], padrao: [0] }, escola: {...}, ... };` com as 6 chaves, cada uma inicialmente só com a função já existente (`desenharFundoHarlem`, `desenharFundoEscola`, etc.) e `padrao: [0]`. As tarefas 2–7 substituem `elementos`/`padrao` de cada cenário pela versão com mais tipos.

- [ ] **Passo 4: Verificar sintaxe e visual**

Rodar: `node --check js/desenho.js`
Esperado: sem erro.

Abrir `index.html` (duplo clique) e jogar a fase 1: o cenário deve continuar exatamente igual a antes (só o prédio do Harlem repetindo), já que `padrao` ainda é `[0]` em todo cenário — essa tarefa não muda nada visualmente ainda, só prepara o mecanismo.

- [ ] **Passo 5: Commit**

```bash
git add js/desenho.js js/dados.js
git commit -m "Prepara mecanismo de elementos de fundo variados por cenário"
```

---

## Task 2: Harlem — árvore, poste e banca de jornal

**Files:**
- Modify: `js/desenho.js` (perto de `desenharFundoHarlem`)

**Interfaces:**
- Consumes: `configCenarios.harlem` (criado na Task 1)
- Produces: `desenharArvoreHarlem(ctx, x)`, `desenharPosteHarlem(ctx, x)`, `desenharBancaHarlem(ctx, x)` — mesma assinatura de `desenharFundoHarlem(ctx, x)`

- [ ] **Passo 1: Escrever as 3 funções novas**, logo depois de `desenharFundoHarlem` em `js/desenho.js`. Cada uma desenha um elemento diferente (árvore com tronco e copa; poste de luz com lâmpada; banca de jornal com toldo), usando `cores.arvoreFolhas`, `cores.poste`, `cores.luzPoste`, `cores.bancaToldo` e cores já existentes (`cores.chaoPerto`, `cores.predio`) como apoio, no mesmo estilo de formas (retângulos arredondados, `fillRect`, `arc`) das funções de fundo que já existem. Exatidão de coordenadas/proporções é decisão de quem implementa — só precisa caber dentro de uma faixa de ~110px de largura (o espaçamento é 160px) e ficar apoiado no chão (`CHAO_Y`).

- [ ] **Passo 2: Registrar em `configCenarios.harlem`**

```js
harlem: {
    elementos: [desenharFundoHarlem, desenharArvoreHarlem, desenharPosteHarlem, desenharBancaHarlem],
    padrao: [0, 2, 1, 3, 1, 0, 3, 2]
}
```

- [ ] **Passo 3: Verificar sintaxe**

Rodar: `node --check js/desenho.js`
Esperado: sem erro.

- [ ] **Passo 4: Checagem visual**

Abrir `index.html`, jogar a fase 1 por tempo suficiente pra ver vários elementos passarem. Esperado: prédio, árvore, poste e banca se alternando numa ordem que não parece um ciclo óbvio de 4 em 4; nenhum elemento "trocando de forma" sozinho enquanto está na tela.

- [ ] **Passo 5: Commit**

```bash
git add js/desenho.js
git commit -m "Adiciona arvore, poste e banca ao cenario do Harlem"
```

---

## Task 3: Escola — prédio da universidade e quadro-negro

**Files:**
- Modify: `js/desenho.js` (perto de `desenharFundoEscola`)

**Interfaces:**
- Consumes: `configCenarios.escola`
- Produces: `desenharFundoUniversidade(ctx, x)`, `desenharQuadroNegroEscola(ctx, x)`

- [ ] **Passo 1: Escrever as 2 funções novas**, logo depois de `desenharFundoEscola`. Um prédio maior com colunas (`cores.universidadeColuna`) representando a universidade, e uma parede com janela mostrando um quadro-negro (`cores.quadroNegro`) com traços de giz (`cores.textoClaro`). Mesma liberdade de coordenadas da Task 2.

- [ ] **Passo 2: Registrar em `configCenarios.escola`**

```js
escola: {
    elementos: [desenharFundoEscola, desenharFundoUniversidade, desenharQuadroNegroEscola],
    padrao: [0, 1, 2, 1, 0, 2, 2, 1]
}
```

- [ ] **Passo 3: Verificar sintaxe** — `node --check js/desenho.js`, esperado sem erro.

- [ ] **Passo 4: Checagem visual** — fase 2, mesmos critérios da Task 2 (sem ciclo óbvio, sem troca de elemento ao rolar).

- [ ] **Passo 5: Commit**

```bash
git add js/desenho.js
git commit -m "Adiciona predio da universidade e quadro-negro ao cenario da escola"
```

---

## Task 4: Hospital — estante de remédios, maca ao fundo e placa

**Files:**
- Modify: `js/desenho.js` (perto de `desenharFundoHospital`)

**Interfaces:**
- Consumes: `configCenarios.hospital`
- Produces: `desenharEstanteRemediosHospital(ctx, x)`, `desenharMacaFundoHospital(ctx, x)`, `desenharPlacaHospital(ctx, x)`

- [ ] **Passo 1: Escrever as 3 funções novas**, logo depois de `desenharFundoHospital`. Estante com prateleiras e potes coloridos; uma versão simplificada (menor, sem obstáculo real) da maca ao fundo, reaproveitando `cores.paredeHospital`/`cores.texto`; uma placa com o texto "HARLEM HOSPITAL" via `ctx.fillText` (fonte pequena, `textAlign = 'center'`, cor `cores.texto`), como já é feito em `desenharItemMarco` pro texto "CHEGADA".

- [ ] **Passo 2: Registrar em `configCenarios.hospital`**

```js
hospital: {
    elementos: [desenharFundoHospital, desenharEstanteRemediosHospital, desenharMacaFundoHospital, desenharPlacaHospital],
    padrao: [0, 2, 1, 3, 2, 0, 3, 1]
}
```

- [ ] **Passo 3: Verificar sintaxe** — `node --check js/desenho.js`, esperado sem erro.

- [ ] **Passo 4: Checagem visual** — fase 3. Conferir também que o texto da placa não estoura a faixa de 160px nem fica ilegível (ver Review Focus).

- [ ] **Passo 5: Commit**

```bash
git add js/desenho.js
git commit -m "Adiciona estante de remedios, maca e placa ao cenario do hospital"
```

---

## Task 5: Barreiras — placa "Acesso restrito", estátua e banco

**Files:**
- Modify: `js/desenho.js` (perto de `desenharFundoBarreiras`)

**Interfaces:**
- Consumes: `configCenarios.barreiras`
- Produces: `desenharPlacaBarreiras(ctx, x)`, `desenharEstatuaBarreiras(ctx, x)`, `desenharBancoBarreiras(ctx, x)`

- [ ] **Passo 1: Escrever as 3 funções novas**, logo depois de `desenharFundoBarreiras`. Placa com o texto "ACESSO RESTRITO" (duas linhas com `ctx.fillText`, cor `cores.vida` pro texto de aviso); uma estátua simples (pedestal + corpo + cabeça, `cores.estatua`); um banco de praça (`cores.predio` pro assento de madeira, `cores.bancoPerna` pras pernas). Lembrar da nota em CLAUDE.md: elementos da fase 4 são simbólicos, nunca pessoas/personagens — a estátua deve ser uma forma abstrata (ex.: um bloco/coluna), não uma figura humana.

- [ ] **Passo 2: Registrar em `configCenarios.barreiras`**

```js
barreiras: {
    elementos: [desenharFundoBarreiras, desenharPlacaBarreiras, desenharEstatuaBarreiras, desenharBancoBarreiras],
    padrao: [0, 2, 3, 1, 3, 0, 1, 2]
}
```

- [ ] **Passo 3: Verificar sintaxe** — `node --check js/desenho.js`, esperado sem erro.

- [ ] **Passo 4: Checagem visual** — fase 4, antes da transição pra Europa (metade inicial da fase).

- [ ] **Passo 5: Commit**

```bash
git add js/desenho.js
git commit -m "Adiciona placa, estatua e banco ao cenario das barreiras"
```

---

## Task 6: Europa — segundo prédio e lampião de rua

**Files:**
- Modify: `js/desenho.js` (perto de `desenharFundoEuropa`)

**Interfaces:**
- Consumes: `configCenarios.europa`
- Produces: `desenharFundoEuropa2(ctx, x)`, `desenharLampiaoEuropa(ctx, x)`

- [ ] **Passo 1: Escrever as 2 funções novas**, logo depois de `desenharFundoEuropa`. Um prédio com telhado diferente (plano, com uma cornija, usando `cores.telhadoEuropa2`) em vez do telhado triangular do já existente; um lampião de rua (poste `cores.poste` + luz `cores.luzPoste`, com um brilho suave atrás como já é feito em `desenharLaser`).

- [ ] **Passo 2: Registrar em `configCenarios.europa`**

```js
europa: {
    elementos: [desenharFundoEuropa, desenharFundoEuropa2, desenharLampiaoEuropa],
    padrao: [0, 1, 2, 1, 0, 2, 2, 0, 1]
}
```

- [ ] **Passo 3: Verificar sintaxe** — `node --check js/desenho.js`, esperado sem erro.

- [ ] **Passo 4: Checagem visual** — fase 4, depois da transição ("Rumo à Europa!").

- [ ] **Passo 5: Commit**

```bash
git add js/desenho.js
git commit -m "Adiciona segundo predio e lampiao ao cenario da Europa"
```

---

## Task 7: Clínica — estante de instrumentos, janela e maca ao fundo

**Files:**
- Modify: `js/desenho.js` (perto de `desenharFundoClinica`)

**Interfaces:**
- Consumes: `configCenarios.clinica`
- Produces: `desenharEstanteInstrumentosClinica(ctx, x)`, `desenharJanelaClinica(ctx, x)`, `desenharMacaFundoClinica(ctx, x)`

- [ ] **Passo 1: Escrever as 3 funções novas**, logo depois de `desenharFundoClinica`. Estante com instrumentos (`cores.metalInstrumento`); janela com parede-cruz (`cores.clinicaDetalhe`/`cores.clinicaParede`); versão simplificada da maca ao fundo (reaproveitando as cores da clínica).

- [ ] **Passo 2: Registrar em `configCenarios.clinica`**

```js
clinica: {
    elementos: [desenharFundoClinica, desenharEstanteInstrumentosClinica, desenharJanelaClinica, desenharMacaFundoClinica],
    padrao: [0, 2, 1, 3, 1, 0, 3, 2]
}
```

- [ ] **Passo 3: Verificar sintaxe** — `node --check js/desenho.js`, esperado sem erro.

- [ ] **Passo 4: Checagem visual** — fase 5.

- [ ] **Passo 5: Commit**

```bash
git add js/desenho.js
git commit -m "Adiciona estante de instrumentos, janela e maca ao cenario da clinica"
```

---

## Task 8: Fechar a pendência de cores no CLAUDE.md e revisão final

**Files:**
- Modify: `CLAUDE.md` (seção "Visual" e "Pendências da cliente")

**Interfaces:**
- Nenhuma (só documentação)

- [ ] **Passo 1: Atualizar `CLAUDE.md`**

Na seção "Visual", trocar a frase `**Cores e fontes:** seguir o site do grupo. **PENDENTE** (aguardando link/prints da cliente). Até lá, usar uma paleta provisória...` por algo que registre que o link não vai chegar e a paleta em `cores`/`dados.js` passou a ser definitiva (ampliada com as cores dos novos elementos de cenário).

Na seção "Pendências da cliente", marcar o item "Link ou prints do site (cores e estilo)" como `[x]` resolvido, com uma nota curta (ex.: "não vai chegar; paleta definida no próprio projeto").

- [ ] **Passo 2: Revisão final jogando as 5 fases inteiras**

Abrir `index.html`, jogar do início ao fim (ou usar o botão de pular fase, se existir, pra passar rápido por cada uma) e conferir, fase a fase:
- Pelo menos 2 tipos de elemento diferentes visíveis em cada cenário (3 no caso de Escola/Europa, 4 nos outros).
- Nenhum elemento muda de forma sozinho enquanto está na tela.
- Nenhum texto (placas) cortado ou ilegível.
- Sem erro no console do navegador.

- [ ] **Passo 3: Commit**

```bash
git add CLAUDE.md
git commit -m "Fecha pendencia de cores do site: paleta do projeto agora e definitiva"
```
