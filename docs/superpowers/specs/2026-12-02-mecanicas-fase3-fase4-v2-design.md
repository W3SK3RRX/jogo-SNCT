# Mecânicas das fases 3 e 4 — segunda versão (design curto)

## Intenção e porquê

O usuário testou a primeira versão (`2026-12-02-mecanicas-por-fase-design.md`:
Registrar dado na fase 3, Pulo carregado na fase 4) e não gostou: "na teoria
é legal, mas a jogabilidade não funciona". Ele pediu pra pensar em ideias
novas, com **elementos novos** (não só reaproveitar pular/correr em padrões
diferentes).

Este documento **substitui** só as seções de fase 3 e fase 4 do design
anterior. A fase 2 (Agachar) e a fase 5 (laser, sem mudança) continuam como
estão, já implementadas e aprovadas.

## Hipótese do que não funcionou (para não repetir)

- Registrar dado exigia acertar um botão numa janela de ~0,17s, parado
  no meio da corrida — quebra o ritmo de "só correr e pular" do runner.
- Pulo carregado mudava a física do pulo que já estava consolidada nas
  outras fases — o jogador precisa reaprender o pulo só nessa fase.

Por isso, as duas ideias escolhidas agora **não criam nenhum botão/gesto
novo**: usam só o pulo que já existe, mas com um tipo de obstáculo
realmente novo (que se move) em cada fase.

## Objetivos

- Fase 3 ganha um obstáculo novo que se move verticalmente (nunca existiu
  um obstáculo que se mexe sozinho até agora — todos são estáticos,
  só a tela que rola).
- Fase 4 ganha um obstáculo novo que alterna entre aberto e fechado, com
  aviso visual antes de fechar.
- **Remove por completo** a mecânica de Registrar dado (fase 3) e de
  Pulo carregado (fase 4), incluindo os dados, sprites, HUD, controles
  (teclado/toque/controle) e o obstáculo `porta_alta` — ele só existia
  pra exigir o pulo carregado, e não faz mais sentido sem ele.

## Não-objetivos / fora do escopo

- Nenhum botão/gesto novo nas fases 3 e 4 (continuam só com o pulo).
- Nenhum power-up (fora de escopo pelo CLAUDE.md).
- Fase 2 (Agachar) e fase 5 (laser) não mudam.
- Sem múltiplas pistas/lanes.

## Restrições (herdadas do CLAUDE.md, iguais à primeira versão)

- HTML/CSS/JS puro, sem build, funciona em `file://`.
- Nomes/comentários em português, funções curtas, sem padrões avançados.
- Nunca gerar sequência impossível de pular.
- Item/obstáculo novo não pode exigir reação "pixel perfeita" — sempre com
  folga generosa de tempo, pelo motivo do item anterior (mudança de física
  do pulo é o tipo de coisa que "parece justo no papel, mas não é na
  prática" quando a margem é curta).

## Fase 3 — Maca oscilante

Novo tipo de obstáculo, `maca_oscilante` (reaproveita o sprite de `maca`
que já existe). Em vez de ficar parada no chão como `maca`/`carrinho`,
ela balança para cima e para baixo enquanto desliza pela tela — a altura
varia, mas **nunca fica mais fácil nem mais difícil que os obstáculos
estáticos de hoje**: a ideia é só dar variedade visual e um pouco de
leitura de movimento, sem mudar a exigência de "pular ou bater".

- Tamanho igual ao de `maca` (50×36).
- Balanço: sobe até 28px acima da posição de repouso (a mesma altura de
  `maca`/`carrinho` hoje) e desce de volta pra posição de repouso —
  nunca afunda no chão, só levanta. Movimento suave (um ciclo a cada
  ~1,2s), não brusco.
- Continua sempre precisando de pulo pra passar (igual a `maca` hoje);
  o balanço muda só **quando exatamente** o pulo precisa acontecer, não
  **se** precisa.
- Mesma hitbox/colisão AABB de sempre, só que a posição `y` é recalculada
  a cada quadro em vez de fixa.

## Fase 4 — Portão

Novo tipo de obstáculo, `portao` (mesmo tamanho e visual de base de
`porta`, 40×70), que alterna entre três estados, em ciclo:

1. **Aberto** (~1,4s): não colide, passa direto.
2. **Avisando** (~0,5s): ainda não colide, mas pisca/muda de cor avisando
   que vai fechar — tempo de sobra pra decidir pular.
3. **Fechado** (~1,2s): colide, igual a uma porta normal — o mesmo pulo
   que já vence `porta` hoje (mesma altura, 70px) também vence o portão
   fechado, com a mesma folga de sempre.

Cada portão começa o ciclo no estado "aberto" no instante em que nasce
(na borda direita da tela); como o tempo de viagem até a Patricia é maior
que o aviso, o jogador sempre vê o portão antes dele poder estar fechado
bem na hora de passar.

## O que fica a cargo de quem implementa

- Forma exata dos 3 sprites do portão (aberto/avisando/fechado) — pode
  reaproveitar a grade de `porta` com paletas diferentes (mesmo padrão já
  usado em `pacienteCurado`/`pacienteEmbacado` e `painel`/`painelRegistrado`
  — ambos já removidos nesta revisão, mas o padrão de "duas ou três
  variações de paleta pro mesmo desenho" continua valendo).
- Duração exata de cada estado do portão e do ciclo do balanço da maca —
  os valores acima são ponto de partida, ajustáveis depois de testar.
- Texto exato da dica inicial de cada fase (pode continuar o que já
  existe, já que não há botão novo pra explicar).
