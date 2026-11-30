# Jogo "O Caminho da Patricia" — Mulheres na Ciência (SNCT)

## Contexto

Jogo educativo sobre **Patricia Era Bath** (1942–2019), oftalmologista e inventora da sonda **Laserphaco** para cirurgia de catarata. Será apresentado por um grupo de alunos do **2º ano do técnico em informática** na SNCT (Semana Nacional de Ciência e Tecnologia), num estande, ao lado de um site que o grupo já fez.

- **Data da apresentação:** quarta, 02/12/2026
- **Entrega final:** terça, 01/12/2026

## Restrições obrigatórias

Estas regras valem para todo o código do projeto:

1. **Só HTML, CSS e JavaScript puro.** Sem frameworks, sem bibliotecas, sem npm, sem build, sem TypeScript.
2. **Abre com duplo clique no `index.html`** (protocolo `file://`), sem servidor e sem internet. Por isso:
   - **Não usar ES modules** (`import`/`export`), porque quebram em `file://`. Os scripts são carregados com `<script src="...">` em ordem.
   - Não usar `fetch` para carregar arquivos locais. Dados ficam em arquivos `.js` como variáveis globais.
   - Nenhum recurso externo (CDN, Google Fonts, imagens remotas).
3. **Código no nível de um aluno do 2º ano.** O grupo precisa conseguir ler e explicar o código para o professor:
   - Nomes de variáveis e funções **em português** (`pular()`, `faseAtual`, `vidas`).
   - **Comentários em português** explicando cada bloco e cada função.
   - Funções curtas, sem classes complexas, sem padrões avançados (nada de ECS, state machines genéricas, closures elaboradas, geradores, Proxy etc.). Objetos literais e funções simples.
   - Preferir clareza a performance ou elegância.
4. **Responsivo:** funciona em notebook, projetor e celular (toque).
5. Todo o texto da interface em **português do Brasil**.

## Estrutura de arquivos

```
jogo-patricia-bath/
├── index.html        # canvas + telas (início, cartão, fim) em HTML
├── style.css         # estilos das telas e do layout
├── js/
│   ├── dados.js      # fases, cartões e perguntas (só dados, fácil de editar)
│   ├── desenho.js    # funções que desenham personagem, cenário e objetos
│   ├── jogo.js       # loop principal, física, colisão, pontuação
│   └── telas.js      # mostrar/esconder telas, cartões e perguntas
├── img/              # sprites (opcional; começar sem)
└── README.md         # explicação simples de como o jogo funciona, para o grupo
```

Ordem dos scripts no `index.html`: `dados.js`, `desenho.js`, `telas.js`, `jogo.js`.

## Visão geral do jogo

Runner horizontal no estilo do "jogo do dinossauro" do Google. A Patricia corre sozinha para a direita; o jogador só **pula** para desviar dos obstáculos e pegar coletáveis. Cada fase é um momento da vida dela. Depois de certa distância aparece o **item do marco**; ao pegá-lo, a fase termina e aparece um **cartão de conquista** com um texto curto e uma pergunta bônus. Na fase final o jogador ganha um **laser** para curar pacientes com catarata.

Duração alvo de uma partida completa: **3 a 4 minutos**.

## Mecânica

### Canvas e escala
- Resolução lógica fixa de **800 × 450**. O canvas é escalado com CSS para caber na tela mantendo a proporção 16:9.
- Usar **deltaTime** (`requestAnimationFrame` + diferença de tempo) para a velocidade não depender do monitor.

### Personagem
- Representada inicialmente por formas simples desenhadas no canvas (retângulos/círculos com cores), com uma animação mínima de corrida (pernas alternando). Sprites são opcionais e podem entrar depois.
- **Pulo** com gravidade simples: `velocidadeY`, `gravidade`, `forcaPulo`. Só pula se estiver no chão. Sem pulo duplo.
- Pulo segurado mais tempo = pulo um pouco mais alto (opcional, só se ficar simples).

### Controles
| Ação | Teclado | Toque / mouse |
|---|---|---|
| Pular | Espaço, ↑ ou W | Botão "PULAR" na tela ou tocar na metade **esquerda** |
| Laser (só fase 5) | X ou Enter | Botão "LASER" na tela ou tocar na metade **direita** |
| Pausar | P ou Esc | Botão de pausa no canto |

Na tela inicial, mostrar os controles de forma visual e simples.

### Vidas, pontos e colisão
- **3 vidas** (corações no canto superior esquerdo).
- Colisão por **retângulos (AABB)** com hitbox um pouco **menor** que o desenho, para ser justo.
- Bater num obstáculo: perde 1 vida, fica piscando e invencível por ~1,5 s.
- Coletável: **+10 pontos**. Item do marco: **+100 pontos**. Paciente curado (fase 5): **+50 pontos**.
- Zerar as vidas: tela de **fim de jogo** com opção "Tentar de novo" (recomeça na fase atual com 3 vidas, mantendo a pontuação anterior à fase) e "Voltar ao início".

### Progressão da fase
- Cada fase tem uma `distancia` (em segundos de corrida). Ao atingir a distância, o item do marco aparece vindo pela direita, sem obstáculos ao redor.
- Obstáculos e coletáveis são gerados aleatoriamente com espaçamento mínimo garantido (nunca impossível de pular).
- A velocidade de cada fase vem de `dados.js` e aumenta de fase para fase.

### Cartão de conquista (entre fases)
- Tela por cima do jogo (HTML, não canvas) com: ícone do item, título, ano, texto de 2 a 3 frases e botão "Continuar".
- Antes do "Continuar", uma **pergunta bônus** de múltipla escolha (3 opções). Acertou: +1 vida (máximo 3) e mensagem positiva. Errou: mostra a resposta certa com explicação curta, sem penalidade.

## Fases

Todas as fases são **dados** em `dados.js`. O motor é o mesmo; só a fase 5 liga a flag `temLaser`.

| # | Nome | Período | Cenário | Coletável | Obstáculos | Item do marco | Velocidade | Duração |
|---|---|---|---|---|---|---|---|---|
| 1 | Infância no Harlem | anos 1950 | Rua do Harlem, prédios de tijolo, céu de fim de tarde | Estrelas | Hidrantes, caixas | Kit de química | 4 | ~35 s |
| 2 | A jovem pesquisadora | 1959–1968 | Escola → universidade | Livros | Pilhas de provas, relógios | Diploma de Medicina | 5 | ~40 s |
| 3 | Harlem Hospital | 1968–1973 | Corredor de hospital | Óculos | Macas, carrinhos | Prancheta com os dados | 5,5 | ~40 s |
| 4 | As barreiras | anos 1970–80 | Universidade → (meio da fase) Europa | Anotações de pesquisa | Portas fechadas, cadeados, placas "Acesso negado" | Feixe de laser | 6,5 | ~45 s |
| 5 | Laserphaco | 1981–1988 | Clínica moderna com equipamentos | — | Poucos e simples | Patente de 1988 | 6 | ~60 s |

Valores de velocidade e duração são pontos de partida para ajuste.

### Detalhes por fase

**Fase 1:** fase tutorial. Primeiros obstáculos bem espaçados. Mostrar a dica "Aperte ESPAÇO ou toque para pular" nos primeiros segundos.

**Fase 4:** na metade da fase, transição de cenário (fade rápido) para representar a ida dela à Europa para continuar a pesquisa. Mostrar um aviso curto na tela: "Rumo à Europa!".

**Fase 5 (final):**
- `temLaser: true`. O botão de laser aparece na tela.
- Surgem **pacientes** caminhando em direção à Patricia, com um círculo cinza/embaçado sobre os olhos.
- O laser é um feixe horizontal curto disparado para a frente, com recarga de ~0,5 s.
- Laser acertou paciente: os olhos clareiam, o paciente sorri, +50 pontos, contador "Pessoas ajudadas" aumenta.
- Paciente que chega até a Patricia sem ser curado **não tira vida**; apenas passa e não conta. (A fase é sobre ajudar, não sobre punir.)
- No fim aparece o item **Patente de 1988**.

### Representação (importante)
- As barreiras da fase 4 representam o preconceito que ela enfrentou e devem ser **simbólicas** (portas, cadeados, placas). **Nunca** usar pessoas ou personagens como obstáculos ou "vilões".
- Representar a Patricia de forma respeitosa: mulher negra, jaleco branco a partir da fase 2.

## Telas

1. **Início:** título "O Caminho da Patricia", subtítulo "Mulheres na Ciência — Patricia Era Bath", botão "Jogar", controles, botão "Créditos".
2. **Jogo:** canvas, HUD com vidas, pontos, nome da fase e barra de progresso da fase.
3. **Cartão de conquista:** descrito acima.
4. **Fim de jogo (perdeu):** pontuação e botões de tentar de novo/início.
5. **Final (venceu):**
   - A tela começa **embaçada** (`filter: blur()`) e clareia em ~2 s.
   - Mostra a pontuação, o número de pessoas ajudadas e a mensagem: **"A visão é um direito humano básico."**
   - Um parágrafo curto de resumo sobre ela.
   - Recorde salvo no `localStorage` (envolver em `try/catch`).
   - Botões: "Jogar de novo", "Créditos".
6. **Créditos:** nomes do grupo, escola, professor, evento (SNCT 2026) e fontes da pesquisa.

## Textos dos cartões

Usar estes textos em `dados.js` (podem ser ajustados pelo grupo):

1. **Kit de química — Harlem, Nova York (1942)**
   Patricia nasceu no Harlem, em Nova York. O pai ensinava astronomia e falava de outras culturas; a mãe, que trabalhava como doméstica e guardava dinheiro para os estudos dos filhos, deu a ela um kit de química. Ali começou a paixão pela ciência.

2. **Diploma de Medicina — Howard University (1968)**
   Aos 16 anos, Patricia participou de um programa de pesquisa sobre câncer e suas descobertas foram apresentadas num congresso científico. Terminou o ensino médio em só dois anos e se formou em Medicina pela Howard University em 1968.

3. **Prancheta com os dados — Harlem Hospital**
   Trabalhando no Harlem Hospital, Patricia percebeu que metade dos pacientes da clínica de olhos era cega ou tinha problemas de visão, muito mais do que em outro hospital da mesma cidade. Ela entendeu que a falta de acesso a cuidados causava cegueira que podia ser evitada e passou a lutar por isso.

4. **Feixe de laser — As barreiras**
   Patricia foi a primeira mulher professora do Jules Stein Eye Institute, da UCLA, e a primeira mulher a chefiar um programa de residência em oftalmologia nos EUA. Mesmo assim, enfrentou preconceito: foi excluída de cirurgias e teve laboratório negado. Ela não desistiu e levou sua pesquisa com laser para a Europa.

5. **Patente de 1988 — A Laserphaco**
   Patricia inventou a sonda Laserphaco, que usa laser para remover a catarata de forma mais precisa e menos dolorosa. Em 1988 recebeu a patente e se tornou a primeira mulher negra médica a patentear uma invenção médica nos EUA. Com seu trabalho, devolveu a visão a pessoas que estavam cegas havia mais de 30 anos.

## Perguntas bônus

Uma pergunta por cartão, sorteada entre as da fase. Cada uma com 3 opções e explicação curta.

**Fase 1**
- Em que bairro de Nova York Patricia nasceu? → **Harlem** | Brooklyn | Manhattan
- Que presente da mãe despertou o interesse dela pela ciência? → **Um kit de química** | Um telescópio | Um microscópio

**Fase 2**
- Sobre que doença foi a pesquisa que Patricia fez aos 16 anos? → **Câncer** | Diabetes | Catarata
- Em quanto tempo ela terminou o ensino médio? → **2 anos** | 3 anos | 4 anos

**Fase 3**
- O que Patricia percebeu no Harlem Hospital? → **Muitos pacientes eram cegos ou tinham problemas de visão** | O hospital não tinha médicos | Os pacientes não queriam ser atendidos
- Qual era a principal causa do problema que ela percebeu? → **Falta de acesso a cuidados com os olhos** | Uso de celular | Falta de óculos escuros

**Fase 4**
- Patricia foi a primeira mulher a chefiar o quê nos EUA? → **Um programa de residência em oftalmologia** | Um hospital | Uma universidade
- O que ela fez quando enfrentou barreiras para pesquisar? → **Levou a pesquisa para a Europa** | Desistiu da medicina | Mudou de profissão

**Fase 5**
- Que doença a Laserphaco ajuda a tratar? → **Catarata** | Miopia | Glaucoma
- Em que ano Patricia recebeu a patente da Laserphaco? → **1988** | 1968 | 2000
- Que instituto Patricia ajudou a fundar? → **Instituto Americano para a Prevenção da Cegueira** | Instituto do Câncer | Instituto de Óculos para Todos

## Visual

- **Cores e fontes:** o site do grupo não vai ficar pronto a tempo, então a paleta do objeto `cores` (`js/dados.js`) é a definitiva — sem mais pendência de cor. Qualquer ajuste de cor é só trocar os valores desse objeto, num só lugar.
- Fontes do sistema (sem fontes externas).
- Cada fase com fundo próprio e 2 camadas de parallax simples (fundo distante mais lento, chão mais rápido).
- Começar tudo com formas desenhadas no canvas. Sprites em `img/` são uma melhoria opcional no final.
- Hitboxes e botões grandes o bastante para toque (mínimo 44 px).
- **Celular em modo retrato (vertical):** mostra um aviso em tela cheia pedindo para girar o celular, já que o jogo é horizontal (16:9). Implementado só com CSS (`media query` de orientação + seletor de irmão), sem JavaScript.

## Fora do escopo

- Som e música (opcional só se sobrar tempo; se entrar, começa mudo com botão para ligar).
- Ranking online, login, backend.
- Fases extras, chefes, loja, power-ups além do laser.
- Bibliotecas de jogo (Phaser etc.).

## Ordem de implementação

Cada marco deve terminar jogável.

1. **Motor + fase 1:** canvas responsivo, loop com deltaTime, pulo, chão, obstáculos, coletáveis, colisão, vidas, HUD, item do marco.
2. **Telas:** início, cartão de conquista com pergunta, fim de jogo.
3. **Fases 2 a 4** como dados em `dados.js`, incluindo a troca de cenário da fase 4.
4. **Fase 5:** laser, pacientes, contador de pessoas ajudadas.
5. **Tela final** com desembaçar, recorde e créditos.
6. **Polimento:** cores do site, ajuste de dificuldade, teste em celular e no notebook, `README.md` para o grupo.

## Critérios de aceite

- [ ] Abre com duplo clique no `index.html`, sem internet e sem erros no console.
- [ ] Funciona com teclado e com toque.
- [ ] As 5 fases são completáveis por alguém que nunca jogou, em 3 a 4 minutos.
- [ ] Nunca gera sequência de obstáculos impossível de pular.
- [ ] Cartões e perguntas aparecem entre todas as fases.
- [ ] Tela final mostra pontuação, pessoas ajudadas e a mensagem final.
- [ ] Todo o código comentado em português e legível para um aluno do 2º ano.
- [ ] `README.md` explica em linguagem simples como cada arquivo funciona.

## Pendências da cliente

- [x] Link ou prints do site (cores e estilo): não vai chegar; paleta definida no próprio projeto (`cores` em `js/dados.js`)
- [x] Aparelho em que o jogo vai rodar no dia: **computador e dispositivos mobile (celular touch)**
- [ ] Requisitos específicos do professor
- [ ] Nomes do grupo, escola e professor para os créditos
