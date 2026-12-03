# Relatório de Desenvolvimento — "O Caminho da Patricia"

Este documento explica **como o jogo foi desenvolvido**: tecnologias usadas,
decisões de projeto, cenários e etapas do trabalho. É o material de apoio da
equipe para explicar o desenvolvimento ao professor e aos visitantes do
estande na SNCT.

> Para instruções de como o código funciona por dentro (para quem for mexer
> nele), veja o `README.md`. Este arquivo é sobre o **processo e as decisões**
> do desenvolvimento, não sobre como editar o código.

## 1. Sobre o projeto

O jogo "O Caminho da Patricia" foi criado para a mostra de **Mulheres na
Ciência** da SNCT (Semana Nacional de Ciência e Tecnologia), apresentado num
estande ao lado de um site com o mesmo tema, feito pelo mesmo grupo.

O jogo conta a história de **Patricia Era Bath (1942–2019)**, oftalmologista
e inventora norte-americana, criadora da sonda **Laserphaco** para cirurgia
de catarata a laser — e a primeira mulher negra médica a patentear uma
invenção médica nos EUA.

A ideia é usar um formato de jogo simples e já conhecido (o estilo "jogo do
dinossauro" do Google, de correr e pular) para contar, em poucos minutos, a
trajetória de vida dela, de criança no Harlem até a invenção que devolveu a
visão a milhares de pessoas.

## 2. Tecnologias utilizadas e por quê

O jogo foi feito só com **HTML, CSS e JavaScript puro** — sem frameworks
(React, Phaser, etc.), sem bibliotecas externas, sem processo de build e sem
precisar instalar nada (`npm`, Node, etc.). O desenho do jogo em si é feito
no elemento `<canvas>` do HTML, usando a API 2D do canvas (`getContext('2d')`),
que já vem pronta em qualquer navegador.

Essa escolha foi proposital, por causa de como o jogo vai ser usado no dia da
apresentação:

- **Precisa abrir com duplo clique**, direto no `index.html`, sem servidor e
  **sem internet** — o estande pode não ter conexão estável. Por isso o jogo
  não usa `import`/`export` (ES Modules, que exigem servidor) nem `fetch`
  (que também não funciona abrindo o arquivo direto do disco, no protocolo
  `file://`). Todos os dados do jogo (fases, textos, perguntas, sprites)
  ficam em variáveis JavaScript comuns, dentro de `js/dados.js`.
- **Precisa ser simples de explicar.** Como o grupo é do 2º ano do técnico em
  informática, o código evita padrões avançados (classes complexas,
  programação orientada a objetos elaborada, closures difíceis, etc.) e usa
  nomes de variáveis e funções em português (`pular()`, `faseAtual`,
  `vidas`), com comentários explicando cada bloco.
- **Precisa funcionar em qualquer aparelho do estande** — notebook, projetor
  e celular (touch) — sem depender de performance de bibliotecas pesadas.

### Resolução e desempenho

O jogo desenha tudo numa resolução lógica fixa de **800×450 pixels**
(proporção 16:9) e o CSS escala esse canvas pra caber na tela de qualquer
aparelho, mantendo a proporção. A velocidade do jogo não depende de quão
rápido é o computador: usamos o **tempo real entre um quadro e outro**
(`deltaTime`), em vez de simplesmente contar quadros — assim o jogo roda no
mesmo ritmo num notebook, num celular ou num computador do estande, mais
rápido ou mais lento.

### Arte: pixel art desenhada por código

Em vez de usar imagens prontas (que exigiriam arquivos externos e um
programa de desenho), os personagens, obstáculos e itens são **pixel art
descrita em texto**, dentro de `js/dados.js`: cada sprite é uma "grade" de
linhas de texto, onde cada caractere representa uma cor (por exemplo, a
Patricia correndo é um conjunto de grades, uma para cada quadro da corrida).
Uma função genérica (`desenharSprite`, em `js/desenho.js`) lê essa grade e
pinta os quadradinhos no canvas. Isso permite desenhar e editar os
personagens só mexendo em texto, sem precisar de um editor de imagens.

### Controles

O jogo foi pensado para três formas de controle, pensando no público
variado de um estande (crianças, adultos, quem só tem o celular na mão):

- **Teclado** (Espaço/↑/W para pular, X/Enter para o laser) — para quem usa
  notebook.
- **Toque na tela** (botões "PULAR"/"LASER" ou tocar na metade da tela) —
  para celular.
- **Controle de videogame USB/Bluetooth**, lido pela **Gamepad API** do
  navegador (sem precisar instalar driver nenhum) — pensado para o estande,
  onde um controle físico é mais convidativo para quem está passando.

## 3. Estrutura do projeto

```
jogo-patricia-bath/
├── index.html    → telas do jogo (início, canvas, cartão, fim) em HTML
├── style.css     → aparência e responsividade
├── js/
│   ├── dados.js    → fases, textos, perguntas e sprites (só dados)
│   ├── desenho.js  → funções que desenham personagem, cenário e sprites
│   ├── telas.js    → mostrar/esconder telas, HUD, cartão e perguntas
│   └── jogo.js     → loop principal, física do pulo, colisão, pontuação
├── img/          → pasta reservada para sprites em imagem (não usada; tudo é pixel art por código)
└── README.md     → manual técnico do código, para a equipe
```

Os scripts são carregados nessa ordem fixa (sem módulos): `dados.js` →
`desenho.js` → `telas.js` → `jogo.js`. Essa ordem existe porque cada arquivo
usa coisas que o arquivo anterior já definiu — por exemplo, `jogo.js` usa as
fases que `dados.js` declarou.

## 4. Como o jogo foi pensado (game design)

O jogo é um **runner horizontal**: a Patricia corre sozinha para a direita e
o jogador só precisa **pular**, com um pulo simples de física (gravidade,
velocidade vertical, sem pulo duplo), para desviar de obstáculos e pegar
coletáveis.

Cada uma das **5 fases** representa um momento da vida real dela, nesta
ordem cronológica:

| # | Fase | Período | O que representa |
|---|---|---|---|
| 1 | Infância no Harlem | anos 1950 | Nascimento e primeiro contato com a ciência (o kit de química que a mãe deu) |
| 2 | A jovem pesquisadora | 1959–1968 | Os estudos dela até se formar em Medicina pela Howard University |
| 3 | Harlem Hospital | 1968–1973 | O momento em que ela percebeu a desigualdade no acesso a cuidados com os olhos |
| 4 | As barreiras | anos 1970–80 | O preconceito racial e de gênero que ela enfrentou na carreira, e a ida à Europa para continuar a pesquisa |
| 5 | Laserphaco | 1981–1988 | A invenção da sonda a laser e a patente de 1988 |

Ao final de cada fase, o jogador pega um **item do marco** (por exemplo, o
"kit de química" na fase 1, a "patente de 1988" na fase 5), que abre um
**cartão de conquista**: uma tela com um pequeno texto histórico sobre
aquele momento da vida dela e uma **pergunta de múltipla escolha** sobre o
que acabou de ser lido — reforçando o aprendizado antes de seguir para a
próxima fase. Acertar a pergunta dá uma vida extra, como incentivo; errar só
mostra a explicação, sem punir o jogador.

A **fase 5** é diferente das outras: em vez de só pulsar obstáculos, o
jogador ganha um **laser** para "curar" pacientes com catarata que aparecem
andando em sua direção — uma forma de deixar o jogador sentir, na prática,
o que a invenção da Laserphaco significou.

### Cuidado na representação

Um ponto importante do design: as **barreiras da fase 4** (portas fechadas,
cadeados, placas de "acesso negado") representam o preconceito que ela
enfrentou de forma **simbólica** — o jogo nunca usa pessoas ou personagens
como obstáculos/vilões, justamente para não transformar preconceito racial e
de gênero em um "inimigo" caricato dentro do jogo.

## 5. Etapas do desenvolvimento

O jogo foi construído em marcos, cada um terminando **jogável**, para
sempre ter algo funcionando que pudesse ser testado:

1. **Motor do jogo + fase 1** — canvas responsivo, loop com `deltaTime`,
   física do pulo, obstáculos, coletáveis, colisão, vidas, HUD.
2. **Telas** — início, cartão de conquista com pergunta, fim de jogo.
3. **Fases 2 a 4**, como dados em `js/dados.js`, incluindo a troca de
   cenário no meio da fase 4 (quando ela vai para a Europa).
4. **Fase 5** — o laser, os pacientes e o contador de "pessoas ajudadas".
5. **Tela final** — desembaçar da tela, recorde salvo no navegador
   (`localStorage`) e créditos.
6. **Polimento** — pixel art dos personagens, ajuste de dificuldade,
   suporte a toque e a controle de videogame, testes em celular e notebook.

## 6. Testes realizados

- Verificação de sintaxe do código JavaScript a cada mudança (`node --check`).
- Testes manuais no navegador, em notebook e em celular (incluindo o aviso
  de "gire o celular" quando o aparelho está na vertical).
- Ajustes de responsividade feitos depois de testar especificamente no
  celular (tamanho do canvas, posição dos botões de toque).
- Teste da leitura de controle de videogame via Gamepad API.
- O jogo está publicado on-line (para testes e demonstração remota) em
  `jogosnct.infinityforge.com.br`, além de funcionar localmente com duplo
  clique no `index.html`, sem internet.

## 7. Equipe e fontes de pesquisa

**Integrantes:** Nícollas Daniel Alves de Sousa, Maria Vitória Pereira
Duarte, Fabrício Duarte Guimarães, Jaime Francisco Magalhães de Carvalho,
Nadson Ryan de Sousa Nascimento.

**Escola:** Instituto Federal de Educação, Ciência e Tecnologia do Piauí —
Campus Floriano.

**Evento:** SNCT 2026 — Semana Nacional de Ciência e Tecnologia.

**Fontes de pesquisa sobre Patricia Bath:**
- Changing the Face of Medicine — National Library of Medicine (NIH)
- National Inventors Hall of Fame — Patricia Bath
- American Academy of Ophthalmology — biografia de Patricia Bath
