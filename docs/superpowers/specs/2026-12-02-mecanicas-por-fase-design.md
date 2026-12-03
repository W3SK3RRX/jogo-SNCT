# Mecânicas novas por fase — design curto

## Intenção e porquê

O jogo hoje usa a mesma mecânica (pular) em todas as fases, exceto a fase 5
(laser + curar pacientes). O usuário quer diversificar: cada fase de 2 a 4
ganha **uma mecânica nova e exclusiva**, do mesmo jeito que a fase 5 já é
diferente das outras. A fase 1 continua só corrida/pulo (fase tutorial).

## Decisão sobre o ponto em aberto (chamada do Claude)

As mecânicas são **exclusivas de cada fase**, não cumulativas — o mesmo
padrão que `temLaser` já usa hoje (só a fase 5 tem `temLaser: true`; as
outras não "lembram" dela). Escolhido porque:
- é o padrão que já existe no código (`fase.temLaser` checado em vários
  lugares de `jogo.js`/`telas.js`), então os alunos já têm um exemplo igual
  pra seguir e explicar;
- o próprio pedido do usuário comparou com "a cura de pacientes na última
  fase", que é exclusiva por natureza;
- cumulativo multiplicaria combinações de controle pra explicar e testar
  (ex.: segurar pulo carregado *e* registrar dado ao mesmo tempo na fase 5),
  o que foge do nível de 2º ano.

## Objetivos

- Fase 2 (A jovem pesquisadora): nova mecânica **Agachar**.
- Fase 3 (Harlem Hospital): nova mecânica **Registrar dado**.
- Fase 4 (As barreiras): nova mecânica **Pulo carregado**.
- Fase 5 continua com o laser, sem mudança.
- Cada mecânica tem seu próprio flag booleano em `dados.js`, no mesmo
  estilo de `temLaser` (`temAgachar`, `temRegistro`, `temPuloCarregado`).

## Não-objetivos / fora do escopo

- Não mexe na fase 1 (continua só pulo).
- Não muda o laser/pacientes da fase 5.
- Não introduz múltiplas pistas/lanes nem movimento lateral.
- Não adiciona som, bibliotecas externas ou sprites em imagem.

## Restrições (herdadas do CLAUDE.md)

- HTML/CSS/JS puro, sem build, funciona em `file://`.
- Nomes/comentários em português, funções curtas, sem classes/padrões
  avançados.
- Botões/hitboxes de toque com no mínimo 44px.
- `dados.js` continua só dados; a lógica de jogo fica em `jogo.js`/`desenho.js`.

## Abordagens consideradas (recap da conversa de brainstorm)

Por fase, as opções levantadas e a escolhida:

- **Fase 2** — A: Agachar (nova tecla/segurar, obstáculo suspenso) **(escolhida)**
  vs. B: coletável com prazo (sem tecla nova, mais fraco como "mecânica").
- **Fase 3** — A: Registrar dado (botão de ação perto de um painel que pisca)
  **(escolhida)** vs. B: só reskin de coletável (não é mecânica nova de verdade).
- **Fase 4** — A: Pulo carregado (segurar o pulo pra pular mais alto,
  obstáculos altos) **(escolhida)** vs. B: empurrar/arrombar porta (mecânica
  a mais, função parecida mas exige um estado "empurrando" novo).

A escolha em cada caso foi a que reaproveita mais o motor existente (física
do pulo, padrão de flag de fase, padrão do laser) e menos invenção de
sistema novo.

## Como cada mecânica funciona

### Fase 2 — Agachar
- Tecla ↓ ou S: agachar enquanto segurada (só funciona no chão, sem
  agachar no ar). Toque: segurar o botão de ação (ver "Controle de toque
  unificado" abaixo).
- Nova pose "agachada" (sprite mais baixo) e hitbox mais baixa/curta
  enquanto agachada.
- Novo tipo de obstáculo **suspenso** (ex.: faixa pendurada ou aviso de
  prova), que fica no ar a uma altura que só passa por baixo agachando —
  pular bate nele. Obstáculos normais da fase (`pilha_provas`, `relogio`)
  continuam pedindo pulo, como hoje.

### Fase 3 — Registrar dado
- Um novo tipo de objeto, o **painel** (prancheta/quadro), nasce como os
  obstáculos/coletáveis, mas não machuca nem é pego por toque: para
  "registrar", o jogador aperta o botão de ação enquanto o painel está na
  frente da Patricia (mesma lógica de colisão AABB já usada no laser).
  Registrar com sucesso soma pontos e um contador "casos registrados"
  (mostrado no HUD, reaproveitando o padrão do contador "pessoas ajudadas"
  da fase 5). Painel que passa sem ser registrado só some, sem punição —
  mesma filosofia da fase 5 ("a fase é sobre ajudar/aprender, não punir").

### Fase 4 — Pulo carregado
- Segurar o botão/tecla de pular mais tempo (até um teto, ex.: ~0,35s)
  antes de soltar faz a Patricia pular mais alto; um toque rápido continua
  sendo um pulo normal. Só a fase 4 tem esse comportamento — nas outras
  fases o pulo continua instantâneo ao apertar, como é hoje.
- A fase ganha obstáculos mais altos que só o pulo carregado vence,
  misturados com obstáculos normais (venceis com pulo de toque rápido),
  pra não obrigar carregar toda hora.

## Controle de toque unificado

Hoje o botão/zona da direita (`toque-direita` / `botao-laser`) só existe
pra fase 5. Ele vira um **botão de ação genérico**, cujo rótulo e
comportamento mudam de acordo com o flag da fase atual:

| Fase | Flag | Rótulo do botão | Gesto |
|---|---|---|---|
| 2 | `temAgachar` | "AGACHAR" | segurar (pressionar/soltar) |
| 3 | `temRegistro` | "REGISTRAR" | toque rápido |
| 4 | `temPuloCarregado` | (nenhum — usa o próprio botão PULAR) | segurar o botão de pular |
| 5 | `temLaser` | "LASER" | toque rápido |

Isso evita criar um botão por mecânica: é o mesmo elemento HTML, só
trocando texto/função conforme a fase, do jeito que `telas.js` já troca a
visibilidade do HUD de "pessoas ajudadas" olhando pro flag da fase.

## O que fica a cargo de quem implementa

- Formas exatas e cores dos sprites novos (pose agachada, obstáculo
  suspenso, painel), dentro da paleta/estilo de pixel art já existente.
- Nomes exatos de variáveis/funções novas (seguindo o padrão em português
  já usado: `agachar()`, `registrarDado()`, etc.).
- Valores numéricos de ajuste fino (altura do obstáculo suspenso, tempo
  máximo de carga do pulo, força extra do pulo carregado) — ponto de
  partida, ajustáveis depois de testar.
- Texto exato da dica inicial de cada fase (ex.: um aviso curto tipo o que
  já existe na fase 1, explicando a mecânica nova nos primeiros segundos).
