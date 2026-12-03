// =====================================================================
// telas.js
// -----------------------------------------------------------------------
// Funções que controlam as telas (HTML) do jogo: mostrar/esconder,
// atualizar o HUD, montar o cartão de conquista com a pergunta bônus,
// mostrar a tela de fim de jogo, a tela final e os créditos.
// As funções de física e pontuação ficam em jogo.js; aqui só mexemos
// com o HTML da página.
// =====================================================================

// Guarda qual pergunta está sendo mostrada no cartão agora
var perguntaAtual = null;
var perguntaJaRespondida = false;

// Guarda para onde o botão "Voltar" dos créditos deve levar
var telaAntesDosCreditos = 'tela-inicio';

// Guarda qual tela principal está visível agora (usado pelo controle de
// jogo em jogo.js, para saber em qual botão clicar quando aperta A ou B)
var telaPrincipalAtual = 'tela-inicio';

// Guarda o identificador do setTimeout do aviso temporário (ex: "Rumo à Europa!")
var temporizadorAviso = null;

// -----------------------------------------------------------------------
// Troca a tela principal visível (início, jogo, fim, final, créditos).
// Só uma fica visível por vez.
// -----------------------------------------------------------------------
function mostrarTelaPrincipal(id) {
    var telas = document.querySelectorAll('.tela');
    for (var i = 0; i < telas.length; i++) {
        telas[i].classList.add('escondida');
    }
    document.getElementById(id).classList.remove('escondida');
    telaPrincipalAtual = id;
}

// Atualiza a cor ambiente ao redor do canvas (variável CSS
// --cor-ambiente-fase, usada em #tela-jogo no style.css), pra combinar
// com o céu da fase atual. corDoCeu já existe em desenho.js.
function atualizarCorAmbiente(tipoCenario) {
    document.documentElement.style.setProperty('--cor-ambiente-fase', corDoCeu(tipoCenario));
}

// Mostra ou esconde um overlay (pausa ou cartão), que fica por cima do jogo
function mostrarOverlay(id, mostrar) {
    var elemento = document.getElementById(id);
    if (mostrar) {
        elemento.classList.remove('escondida');
    } else {
        elemento.classList.add('escondida');
    }
}

// -----------------------------------------------------------------------
// Atualiza o HUD (corações, pontos, nome da fase, barra de progresso
// e o contador de pessoas ajudadas na fase 5).
// Lê o estado atual direto de jogoEstado e fases (definidos em jogo.js
// e dados.js).
// -----------------------------------------------------------------------
function atualizarHUD() {
    var faseObj = fases[jogoEstado.faseAtual];

    // corações: cheio para quem tem vida, vazio para quem já perdeu
    var coracoes = '';
    for (var i = 0; i < 3; i++) {
        coracoes += (i < jogoEstado.vidas) ? '♥' : '♡';
    }
    document.getElementById('hud-vidas').textContent = coracoes;

    document.getElementById('hud-pontos').textContent = 'Pontos: ' + jogoEstado.pontos;
    document.getElementById('hud-fase').textContent = 'Fase ' + (jogoEstado.faseAtual + 1) + ' — ' + faseObj.nome;

    var progresso = Math.min(1, jogoEstado.distanciaPercorrida / faseObj.duracao) * 100;
    document.getElementById('barra-progresso').style.width = progresso + '%';

    var hudAjudados = document.getElementById('hud-ajudados');
    if (faseObj.temLaser) {
        hudAjudados.classList.remove('escondida');
        hudAjudados.textContent = 'Pessoas ajudadas: ' + jogoEstado.pessoasAjudadas;
    } else {
        hudAjudados.classList.add('escondida');
    }

    var hudRegistrados = document.getElementById('hud-registrados');
    if (faseObj.temRegistro) {
        hudRegistrados.classList.remove('escondida');
        hudRegistrados.textContent = 'Casos registrados: ' + jogoEstado.casosRegistrados;
    } else {
        hudRegistrados.classList.add('escondida');
    }

    // botão de ação genérico: rótulo e visibilidade mudam de acordo com
    // qual mecânica a fase atual tem (nenhuma fase tem mais de uma)
    var botaoAcao = document.getElementById('botao-laser');
    if (faseObj.temLaser) {
        botaoAcao.textContent = 'LASER';
        botaoAcao.classList.remove('escondida');
    } else if (faseObj.temAgachar) {
        botaoAcao.textContent = 'AGACHAR';
        botaoAcao.classList.remove('escondida');
    } else if (faseObj.temRegistro) {
        botaoAcao.textContent = 'REGISTRAR';
        botaoAcao.classList.remove('escondida');
    } else {
        botaoAcao.classList.add('escondida');
    }
}

// Mostra ou esconde a dica inicial de uma fase (texto vem de fase.dica)
function mostrarDicaInicial(texto) {
    var el = document.getElementById('dica-inicial');
    if (texto) {
        el.textContent = texto;
        el.classList.remove('escondida');
    } else {
        el.classList.add('escondida');
    }
}

// Mostra um aviso no meio da tela por alguns segundos (ex: "Rumo à Europa!")
function mostrarAvisoTemporario(texto, duracaoMs) {
    var el = document.getElementById('aviso-temporario');
    el.textContent = texto;
    el.classList.remove('escondida');

    if (temporizadorAviso) {
        clearTimeout(temporizadorAviso);
    }
    temporizadorAviso = setTimeout(function () {
        el.classList.add('escondida');
    }, duracaoMs);
}

// Embaralha a ordem das opções de uma pergunta, para a resposta certa
// não ficar sempre na mesma posição (em dados.js ela sempre vem primeiro).
// Devolve uma pergunta nova; não mexe nos dados originais de dados.js.
function embaralharOpcoes(pergunta) {
    // monta uma lista de índices [0, 1, 2, ...] e embaralha ela
    var indices = [];
    for (var i = 0; i < pergunta.opcoes.length; i++) {
        indices.push(i);
    }
    for (var j = indices.length - 1; j > 0; j--) {
        var k = Math.floor(Math.random() * (j + 1));
        var trocaTemp = indices[j];
        indices[j] = indices[k];
        indices[k] = trocaTemp;
    }

    // monta as opções na nova ordem e descobre pra onde foi a certa
    var novasOpcoes = [];
    var novaCerta = 0;
    for (var m = 0; m < indices.length; m++) {
        novasOpcoes.push(pergunta.opcoes[indices[m]]);
        if (indices[m] === pergunta.certa) {
            novaCerta = m;
        }
    }

    return {
        pergunta: pergunta.pergunta,
        opcoes: novasOpcoes,
        certa: novaCerta,
        explicacao: pergunta.explicacao
    };
}

// -----------------------------------------------------------------------
// Monta e mostra o cartão de conquista com a pergunta bônus da fase.
// -----------------------------------------------------------------------
function mostrarCartaoConquista(indiceFase) {
    var fase = fases[indiceFase];

    // desenha a medalha (o mesmo sprite do item do marco) dentro do cartão
    var canvasMedalha = document.getElementById('cartao-icone-canvas');
    var ctxMedalha = canvasMedalha.getContext('2d');
    ctxMedalha.clearRect(0, 0, canvasMedalha.width, canvasMedalha.height);
    desenharSprite(ctxMedalha, sprites.itemMarco.grade, sprites.itemMarco.paleta, 0, 0, canvasMedalha.width, canvasMedalha.height);

    document.getElementById('cartao-titulo').textContent = fase.cartao.titulo;
    document.getElementById('cartao-ano').textContent = fase.cartao.ano;
    document.getElementById('cartao-texto').textContent = fase.cartao.texto;

    // sorteia uma pergunta entre as da fase
    var indiceSorteado = Math.floor(Math.random() * fase.perguntas.length);
    perguntaAtual = embaralharOpcoes(fase.perguntas[indiceSorteado]);
    perguntaJaRespondida = false;
    indiceOpcaoControle = 0; // reseta o destaque do controle (definido em jogo.js)

    document.getElementById('pergunta-texto').textContent = perguntaAtual.pergunta;

    var resultado = document.getElementById('pergunta-resultado');
    resultado.classList.add('escondida');
    resultado.textContent = '';

    var botaoContinuar = document.getElementById('botao-continuar-cartao');
    botaoContinuar.disabled = true;

    // cria um botão para cada opção da pergunta
    var areaOpcoes = document.getElementById('pergunta-opcoes');
    areaOpcoes.innerHTML = '';
    for (var i = 0; i < perguntaAtual.opcoes.length; i++) {
        var botao = document.createElement('button');
        botao.className = 'botao-opcao';
        botao.textContent = perguntaAtual.opcoes[i];
        botao.setAttribute('data-indice', i);
        botao.onclick = criarRespostaPergunta(i);
        areaOpcoes.appendChild(botao);
    }

    mostrarOverlay('overlay-cartao', true);
}

// Cria a função que responde a pergunta com o índice certo
// (precisa dessa "fábrica de funções" porque os botões são criados
// dentro de um laço, cada um precisa lembrar o seu próprio índice)
function criarRespostaPergunta(indiceEscolhido) {
    return function () {
        responderPergunta(indiceEscolhido);
    };
}

// Trata o clique numa opção da pergunta bônus
function responderPergunta(indiceEscolhido) {
    if (perguntaJaRespondida) {
        return;
    }
    perguntaJaRespondida = true;

    var botoes = document.getElementById('pergunta-opcoes').children;
    var acertou = indiceEscolhido === perguntaAtual.certa;

    // marca visualmente a certa e, se for o caso, a errada escolhida
    botoes[perguntaAtual.certa].classList.add('opcao-certa');
    if (!acertou) {
        botoes[indiceEscolhido].classList.add('opcao-errada');
    }

    var resultado = document.getElementById('pergunta-resultado');
    resultado.classList.remove('escondida');

    if (acertou) {
        ganharVidaBonus();
        resultado.textContent = 'Resposta certa! Você ganhou +1 vida. ' + perguntaAtual.explicacao;
    } else {
        resultado.textContent = 'Essa não foi a resposta certa, mas tudo bem. ' + perguntaAtual.explicacao;
    }

    document.getElementById('botao-continuar-cartao').disabled = false;
}

// -----------------------------------------------------------------------
// Tela de fim de jogo (perdeu todas as vidas)
// -----------------------------------------------------------------------
function mostrarTelaFimDeJogo(pontos) {
    document.getElementById('fim-pontos').textContent = 'Pontuação: ' + pontos;
    mostrarTelaPrincipal('tela-fim');
}

// -----------------------------------------------------------------------
// Tela final (venceu o jogo completando as 5 fases)
// -----------------------------------------------------------------------
function mostrarTelaFinalDeJogo(pontos, pessoasAjudadas) {
    document.getElementById('final-pontos').textContent = 'Pontuação: ' + pontos;
    document.getElementById('final-ajudados').textContent = 'Pessoas ajudadas: ' + pessoasAjudadas;
    document.getElementById('final-mensagem').textContent = textoFinal.mensagem;
    document.getElementById('final-resumo').textContent = textoFinal.resumo;

    var recorde = lerRecorde();
    if (pontos > recorde) {
        recorde = pontos;
        salvarRecorde(recorde);
    }
    document.getElementById('final-recorde').textContent = 'Recorde: ' + recorde;

    var conteudo = document.getElementById('final-conteudo');
    conteudo.classList.add('final-embacado');

    mostrarTelaPrincipal('tela-final');

    // espera um instante e depois clareia a tela (efeito de desembaçar)
    setTimeout(function () {
        conteudo.classList.remove('final-embacado');
    }, 150);
}

// Lê o recorde salvo no navegador (ou 0 se nunca foi salvo / der erro)
function lerRecorde() {
    try {
        var valor = localStorage.getItem('patricia_recorde');
        return valor ? parseInt(valor, 10) : 0;
    } catch (erro) {
        return 0;
    }
}

// Salva um novo recorde no navegador
function salvarRecorde(pontos) {
    try {
        localStorage.setItem('patricia_recorde', String(pontos));
    } catch (erro) {
        // se o navegador bloquear localStorage, o jogo continua funcionando normalmente
    }
}

// -----------------------------------------------------------------------
// Tela de créditos
// -----------------------------------------------------------------------
function mostrarCreditos(telaDeOrigem) {
    telaAntesDosCreditos = telaDeOrigem;

    var html = '';
    html += '<p><strong>Grupo:</strong></p><ul>';
    for (var i = 0; i < creditos.integrantes.length; i++) {
        html += '<li>' + creditos.integrantes[i] + '</li>';
    }
    html += '</ul>';
    html += '<p><strong>Escola:</strong> ' + creditos.escola + '</p>';
    html += '<p><strong>Evento:</strong> ' + creditos.evento + '</p>';
    html += '<p><strong>Fontes da pesquisa:</strong></p><ul>';
    for (var j = 0; j < creditos.fontes.length; j++) {
        html += '<li>' + creditos.fontes[j] + '</li>';
    }
    html += '</ul>';

    document.getElementById('creditos-conteudo').innerHTML = html;
    mostrarTelaPrincipal('tela-creditos');
}

// -----------------------------------------------------------------------
// Liga os botões de tela (os que não são do jogo em si) às funções
// correspondentes. É chamada uma única vez, no final de jogo.js.
// -----------------------------------------------------------------------
function ligarBotoesDeTela() {
    document.getElementById('botao-jogar').onclick = function () {
        tentarTelaCheia();
        iniciarNovoJogo();
    };

    document.getElementById('botao-creditos-inicio').onclick = function () {
        mostrarCreditos('tela-inicio');
    };

    document.getElementById('botao-creditos-final').onclick = function () {
        mostrarCreditos('tela-final');
    };

    document.getElementById('botao-creditos-voltar').onclick = function () {
        mostrarTelaPrincipal(telaAntesDosCreditos);
    };

    document.getElementById('botao-continuar-cartao').onclick = function () {
        mostrarOverlay('overlay-cartao', false);
        continuarAposCartao();
    };

    document.getElementById('botao-continuar-pausa').onclick = function () {
        alternarPausa();
    };

    document.getElementById('botao-voltar-pausa').onclick = function () {
        mostrarOverlay('overlay-pausa', false);
        voltarAoInicio();
    };

    document.getElementById('botao-tentar-de-novo').onclick = function () {
        tentarTelaCheia();
        tentarDeNovo();
    };

    document.getElementById('botao-fim-inicio').onclick = function () {
        voltarAoInicio();
    };

    document.getElementById('botao-jogar-de-novo').onclick = function () {
        tentarTelaCheia();
        iniciarNovoJogo();
    };

    document.getElementById('botao-pausa').onclick = function () {
        alternarPausa();
    };
}

// =====================================================================
// CANVAS DECORATIVO DA TELA DE INÍCIO
// -----------------------------------------------------------------------
// Um canvas pequeno e só de enfeite, com a Patricia correndo em loop.
// Não tem nada a ver com o jogo em si (jogoEstado, fases etc.): só
// reaproveita os sprites e a função desenharSprite que já existem em
// desenho.js. Roda sozinho, com seu próprio requestAnimationFrame,
// independente do loop principal do jogo e do loopControle.
// =====================================================================
var canvasHeroi = document.getElementById('canvas-heroi');
var ctxHeroi = canvasHeroi ? canvasHeroi.getContext('2d') : null;

var quadroHeroiAtual = 0;
var tempoDesdeTrocaDeQuadro = 0;

// desenha um quadro do canvas herói (fundo, estrelinhas e a Patricia correndo)
function desenharHeroiInicio(dt) {
    var largura = canvasHeroi.width;
    var altura = canvasHeroi.height;

    // fundo em degradê, reaproveitando cores que já existem
    var gradiente = ctxHeroi.createLinearGradient(0, 0, 0, altura);
    gradiente.addColorStop(0, cores.ceuEuropa);
    gradiente.addColorStop(1, cores.ceuBarreiras);
    ctxHeroi.fillStyle = gradiente;
    ctxHeroi.fillRect(0, 0, largura, altura);

    // estrelinhas em posições fixas, só pra dar um clima noturno
    ctxHeroi.fillStyle = 'rgba(255, 255, 255, 0.8)';
    var estrelas = [[20, 18], [55, 30], [95, 14], [140, 26], [180, 16], [220, 32], [255, 20]];
    for (var i = 0; i < estrelas.length; i++) {
        ctxHeroi.fillRect(estrelas[i][0], estrelas[i][1], 3, 3);
    }

    // troca de quadro da animação de corrida a cada ~0,12s
    tempoDesdeTrocaDeQuadro += dt;
    if (tempoDesdeTrocaDeQuadro > 0.12) {
        tempoDesdeTrocaDeQuadro = 0;
        quadroHeroiAtual = (quadroHeroiAtual + 1) % 4;
    }

    var quadrosDeCorrida = [sprites.patriciaCorrida1, sprites.patriciaCorrida2, sprites.patriciaCorrida3, sprites.patriciaCorrida4];
    var sprite = quadrosDeCorrida[quadroHeroiAtual];

    // mesma convenção de desenharPersonagem: a cor da roupa (jaleco) é
    // escolhida na hora de desenhar
    paletaPatricia.r = cores.jaleco;
    desenharSprite(ctxHeroi, sprite.grade, sprite.paleta, largura / 2 - 30, altura - 110, 60, 100);
}

// loop só do canvas herói, separado do loop principal do jogo. Só desenha
// de verdade quando a tela de início está visível (telaPrincipalAtual já
// guarda isso), pra não ficar gastando processamento à toa nas outras
// telas — importante porque o jogo roda em celular.
var ultimoTempoHeroi = null;
function loopHeroiInicio(agora) {
    if (ultimoTempoHeroi === null) {
        ultimoTempoHeroi = agora;
    }
    var dt = (agora - ultimoTempoHeroi) / 1000;
    ultimoTempoHeroi = agora;

    if (telaPrincipalAtual === 'tela-inicio') {
        desenharHeroiInicio(dt);
    }
    requestAnimationFrame(loopHeroiInicio);
}

if (ctxHeroi) {
    requestAnimationFrame(loopHeroiInicio);
}
