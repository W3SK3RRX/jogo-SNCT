# Tela de início mais moderna — design curto

## Intenção e porquê

A tela de início hoje é só fundo escuro liso, título, uma caixa cinza de
texto com os controles e dois botões retos — visual de formulário, não de
jogo. O usuário quer mais "estilo"/visual moderno, mantendo a paleta de
cores atual (nada de cor nova aqui).

## Objetivos

- Fundo com gradiente sutil, cartão central com um pouco de profundidade
  (sombra/leve transparência), tipografia com mais hierarquia.
- Uma pequena animação de entrada (fade/slide) ao abrir a tela.
- Um "herói" visual acima do título: um canvas pequeno, só decorativo,
  reaproveitando os sprites que já existem (a Patricia correndo, já
  animada em 4 quadros) sobre um fundo com gradiente e estrelinhas fixas.
- Lista de controles com mais hierarquia visual (não só texto corrido).

## Não-objetivos

- Não muda a paleta de cores (`:root` do `style.css` e `cores` do
  `dados.js` continuam os mesmos).
- Não mexe nas outras telas (jogo, cartão, fim de jogo, final, créditos).
- Não adiciona imagens externas nem fontes novas.
- O canvas "herói" é só decorativo: não reage a clique, não faz parte do
  jogo em si (`jogo.js` nem sabe que ele existe).

## Restrições herdadas do CLAUDE.md

- Só HTML/CSS/JS puro, sem bibliotecas.
- Funciona em `file://`.
- Código em português, comentado, nível de aluno do 2º ano.
- Botões/áreas de toque com pelo menos 44px.

## Abordagem (aprovada: "B")

1. CSS: gradiente de fundo, cartão com leve transparência/sombra pro bloco
   central, título com brilho sutil, animação de entrada simples
   (`@keyframes`), lista de controles reorganizada com um marcador visual
   em vez de parágrafos soltos.
2. Um `<canvas id="canvas-heroi">` pequeno (tamanho fixo, ex.: 280×130) no
   topo da tela de início, com uma função nova em `telas.js` que desenha
   um fundo em gradiente + estrelinhas fixas + a Patricia correndo
   (reaproveitando `sprites.patriciaCorrida1..4` e `desenharSprite`, que já
   existem em `desenho.js`), animando sozinha com seu próprio
   `requestAnimationFrame`, independente do loop principal do jogo.

## O que fica a cargo de quem implementa

- Valores exatos de gradiente/sombra/tamanho de fonte (dentro da paleta
  atual).
- Posições exatas das estrelinhas do herói (fixas, escritas à mão).
- Nome exato da função/variáveis novas em `telas.js`.
