# O Caminho da Patricia

Jogo educativo sobre a vida de **Patricia Era Bath**, feito para a SNCT. É um
"jogo do dinossauro" com 5 fases: a Patricia corre sozinha e o jogador
**pula** para desviar de obstáculos e pegar itens — e cada fase de 2 a 4
soma uma mecânica nova (agachar, registrar dado, pulo carregado), além do
laser da fase 5.

## Como abrir o jogo

Dá um **duplo clique no `index.html`**. Não precisa de internet, não precisa
instalar nada. Funciona no notebook, no celular e no computador do estande.

## Como jogar

| Ação | Teclado | Toque / mouse | Controle USB/Bluetooth |
|---|---|---|---|
| Pular | Espaço, ↑ ou W | Botão "PULAR" ou metade esquerda da tela | Botão A (Xbox) / Cross (PlayStation) |
| Agachar (só na fase 2) | Segurar ↓ ou S | Segurar o botão "AGACHAR" ou a metade direita da tela | Segurar D-pad para baixo |
| Registrar dado (só na fase 3) | X ou Enter | Botão "REGISTRAR" ou metade direita da tela | Botão X (Xbox) / Square (PlayStation) |
| Pulo carregado (só na fase 4) | Segurar o botão/tecla de pular mais tempo pula mais alto | (mesmo gesto, no botão "PULAR"/metade esquerda) | (mesmo gesto, segurando o botão A) |
| Laser (só na fase 5) | X ou Enter | Botão "LASER" ou metade direita da tela | Botão X (Xbox) / Square (PlayStation) |
| Pausar | P ou Esc | Botão de pausa (canto superior direito) | Start / Options |

As mecânicas de agachar, registrar dado e laser são **exclusivas de cada
fase** (cada uma liga um flag diferente em `fases`, dentro de `js/dados.js`:
`temAgachar`, `temRegistro`, `temLaser`) — por isso usam o mesmo botão/zona
da direita, só trocando de rótulo (`atualizarHUD`, em `js/telas.js`). O pulo
carregado é parecido, mas no próprio botão de pular (`temPuloCarregado`).

No celular, ao apertar "Jogar"/"Tentar de novo"/"Jogar de novo" o jogo também
pede pro navegador entrar em **tela cheia** (função `tentarTelaCheia` em
`js/jogo.js`), escondendo a barra de endereço e sobrando mais espaço pro
jogo. Em navegadores que não suportam isso (ex: Safari do iPhone), o jogo
simplesmente continua normal, sem tela cheia.

O controle é lido pela **Gamepad API** do navegador (`js/jogo.js`, função
`lerControleDeJogo`), que já vem pronta em qualquer navegador moderno —
não precisa instalar driver nem biblioteca. Basta ligar o controle no
computador antes ou durante o jogo.

O controle também funciona fora da corrida, sempre com os botões A e B:

| Momento | D-pad / analógico | Botão A | Botão B |
|---|---|---|---|
| Tela de início | — | Jogar | — |
| Pergunta bônus (cartão) | Cima/baixo move a seleção | Confirma a opção destacada | — |
| Pergunta já respondida | — | Continuar | — |
| Jogo pausado | — | Continuar | Voltar ao início |
| Fim de jogo (perdeu) | — | Tentar de novo | Voltar ao início |
| Tela final (venceu) | — | Jogar de novo | Créditos |
| Créditos | — | Voltar | — |

Essa tabela fica em duas variáveis simples no topo da seção de controles
de `jogo.js` (`botaoPrincipalDoControlePorTela` e
`botaoSecundarioDoControlePorTela`): cada uma diz, pra cada tela, qual
botão HTML deve ser "clicado" quando o jogador aperta A ou B no
controle. Pra mudar o comportamento de uma tela, basta editar essa
tabela.

## Como o jogo é organizado (para quem for mexer no código)

```
jogo-patricia-bath/
├── index.html        → o "esqueleto" da página: as telas, o canvas e a ordem dos scripts
├── style.css          → a aparência de tudo (cores, tamanhos, responsivo)
├── js/
│   ├── dados.js       → só dados: cores, fases, textos dos cartões e perguntas
│   ├── desenho.js      → funções que DESENHAM coisas no canvas (não mudam nada, só desenham)
│   ├── telas.js        → funções que mostram/escondem telas, HUD, cartão e perguntas (mexem no HTML)
│   └── jogo.js         → o "motor" do jogo: física do pulo, colisão, pontos, o loop principal
└── img/               → pasta reservada para sprites, se um dia quiserem trocar os desenhos simples por imagens
```

Os scripts são carregados nessa ordem (veja o fim do `index.html`):
`dados.js` → `desenho.js` → `telas.js` → `jogo.js`. É por isso que o código
está dividido assim: cada arquivo usa coisas que o arquivo anterior já
definiu.

### Se você quiser mudar um texto do cartão ou uma pergunta

Abra `js/dados.js` e procure a fase que você quer mudar, dentro da lista
`fases`. Cada fase tem um `cartao` (título, ano, texto) e uma lista de
`perguntas`.

### Se você quiser mudar as cores

Também é no `js/dados.js`, no objeto `cores`, no topo do arquivo. Se mudar
uma cor lá, o desenho do jogo todo muda. As cores do fundo da página (telas
de HTML, botões) ficam no `style.css`, nas variáveis que começam com `--cor-`
lá no topo do arquivo.

### Se você quiser mudar a dificuldade de uma fase

No `js/dados.js`, cada fase tem `velocidade` (quanto mais alto, mais rápido
ela corre) e `duracao` (quantos segundos até aparecer o item do marco que
termina a fase).

### Como o jogo decide o que desenhar

`js/desenho.js` tem uma função para cada coisa que aparece na tela
(`desenharPersonagem`, `desenharObstaculo`, `desenharColetavel`, etc.). Elas
recebem um objeto (por exemplo, um obstáculo com `x`, `y`, `largura` e
`altura`) e só desenham — quem decide onde esse objeto está é o `jogo.js`.

A Patricia, os obstáculos, os coletáveis, o paciente e o item do marco são
desenhados em **pixel art**: cada um é uma "grade" de texto guardada em
`js/dados.js` (dentro do objeto `sprites`), onde cada caractere é uma cor.
Por exemplo, um pedaço da grade do hidrante é assim:

```
"..122221..",
"..111111..",
```

O `1` é a cor principal do obstáculo e o `2` é um detalhe mais escuro; o
`.` quer dizer "não pinta nada aqui" (fica transparente). Cada sprite tem
uma `paleta` do lado da grade dizendo qual cor de verdade (do objeto
`cores`) cada caractere usa. Quem lê essa grade e desenha os quadradinhos
de verdade é a função `desenharSprite()`, em `js/desenho.js` — ela é
genérica, então serve para qualquer sprite.

**Se quiser mudar o desenho de alguém:** abra `js/dados.js`, procure o
sprite dentro de `sprites` (ex.: `sprites.hidrante`) e edite os textos da
`grade` ou as cores da `paleta`. Não precisa mexer em `desenho.js`.

### Como o jogo decide o que mostrar na tela (HTML)

`js/telas.js` cuida das telas que não são o canvas: início, cartão de
conquista, fim de jogo, tela final e créditos. Quando um botão é clicado, ele
chama uma função do `jogo.js` (por exemplo, "Jogar" chama `iniciarNovoJogo()`).

### Como o jogo funciona por dentro

`js/jogo.js` tem um loop principal (`loopPrincipal`) que roda a cada quadro:
ele atualiza a física e a posição de tudo (`atualizar`) e depois desenha
(`desenhar`). A velocidade do jogo não depende do computador porque usamos o
tempo real entre um quadro e outro (`deltaTime`), em vez de contar quadros.

## Pendências (ver CLAUDE.md, seção "Pendências da cliente")

- [ ] Cores e fontes do site do grupo (por enquanto o jogo usa uma paleta
      provisória, fácil de trocar depois)
- [ ] Nomes do grupo, escola e professor em `js/dados.js` (objeto `creditos`)
- [ ] Testar no aparelho real que vai ser usado no dia da apresentação
