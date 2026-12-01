# Cenários variados — design curto

## Intenção e porquê

Hoje cada cenário (`desenho.js`) desenha só **um** elemento de fundo repetido a
cada 160px (ex.: sempre o mesmo "prédio" no Harlem). O usuário achou os
cenários simples demais e quer mais variedade visual — vários tipos de
elemento se alternando por cenário (ex.: no Harlem, prédio + árvore + poste +
banca, não só prédio).

A cor do site do grupo não vai mais chegar (pendência fechada): o Claude
escolhe as cores daqui pra frente, usando/ampliando a paleta provisória que já
existe em `cores` (`dados.js`).

## Objetivos

- Cada cenário passa a alternar entre 3–4 elementos de fundo diferentes, não
  só um.
- A ordem dos elementos ao longo do cenário parece misturada, não uma
  sequência óbvia tipo 1,2,3,1,2,3.
- Nenhum "pulo"/troca de elemento ao rolar a tela: o mesmo trecho do cenário
  sempre mostra o mesmo elemento, mesmo quando sai e volta a aparecer.

## Não-objetivos / fora do escopo

- Não é pra trocar os obstáculos, coletáveis, personagem ou itens de marco —
  só o fundo (camada de parallax lenta).
- Não é pra adicionar sprites externos (`img/`) nem bibliotecas; tudo
  continua sendo formas de canvas, no mesmo estilo visual das já existentes.
- Não é pra mudar o número de camadas de parallax (continuam sendo 2: fundo
  lento + chão rápido).

## Restrições (herdadas do CLAUDE.md)

- Só HTML/CSS/JS puro, sem frameworks/bibliotecas/build.
- Funciona em `file://` sem servidor.
- Código em português, comentado, nível de aluno do 2º ano: funções curtas,
  sem classes/padrões avançados.
- `dados.js` continua só dados; a lógica de desenho fica em `desenho.js`.

## Abordagem escolhida

Cada cenário ganha uma lista de 3–4 funções de desenho (`elementos`) e uma
lista maior de índices nessa lista, escrita à mão já misturada (`padrao`,
ex.: `[0, 2, 1, 3, 1, 0, 3, 2]`), em vez de uma fórmula com módulo/
multiplicação — mais simples de explicar e sem casos degenerados (ex.: com 3
elementos, `indice * 7 % 3` sempre dá a mesma ordem sequencial, o que a gente
descobriu ser um problema da alternativa por fórmula).

Isso fica guardado num objeto `configCenarios` em `desenho.js` (fica perto
das funções que referencia; `dados.js` continua só dados/texto/cor).

Pra cada posição não "pular" de elemento ao rolar, o laço de desenho passa a
calcular um **índice absoluto de posição** (`indiceSlotBase + i`, onde
`indiceSlotBase = Math.floor(desloc / espacamento)`) em vez de só contar
`0, 1, 2...` a cada quadro — assim a mesma posição do mundo sempre cai no
mesmo índice do `padrao`, não importa quando ela aparece na tela.

## Elementos por cenário (aprovado pelo usuário)

- **Harlem:** prédio (já existe), árvore, poste de luz, banca de jornal
- **Escola:** estante (já existe), prédio da universidade, quadro-negro numa janela
- **Hospital:** parede com porta/cruz (já existe), estante de remédios, maca ao fundo, placa "Harlem Hospital"
- **Barreiras:** prédio com porta trancada (já existe), placa "Acesso restrito", estátua, banco
- **Europa:** prédio alto (já existe), prédio com telhado diferente, lampião de rua
- **Clínica:** parede com equipamento (já existe), estante de instrumentos, janela, maca ao fundo

## O que fica a cargo de quem implementa

- Formas exatas, cores exatas (dentro da paleta/estilo existente) e nomes de
  função de cada elemento novo.
- Quais cores novas precisam entrar em `cores` (`dados.js`) e com que nome.
- Exceto Hospital/Barreiras, que precisam de texto (placa), os outros
  elementos não usam `ctx.fillText` — mantém no estilo de formas geométricas
  simples já usado.
