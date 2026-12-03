// =====================================================================
// jogo.js
// -----------------------------------------------------------------------
// Motor principal do jogo: loop com deltaTime, física do pulo, geração
// de obstáculos/coletáveis/pacientes, colisão, pontuação, vidas e a
// troca de fases. Usa as funções de desenho.js, os dados de dados.js
// e as telas de telas.js.
// =====================================================================

// ------------------- canvas -------------------
var canvas = document.getElementById('canvas-jogo');
var ctx = canvas.getContext('2d');

// ------------------- constantes de física e tamanho -------------------
var GRAVIDADE = 2200;          // pixels por segundo ao quadrado
var FORCA_PULO = -720;         // velocidade inicial do pulo (negativo = para cima)


// segundos antes do fim da fase em que paramos de gerar obstáculo novo,
// coletável ou paciente — dá tempo de sobra pra tela ficar livre antes
// do item do marco aparecer (ele deve vir "sem obstáculos ao redor")
var MARGEM_SEM_OBSTACULOS = 2.5;

// distância horizontal mínima entre tipos diferentes de item nascendo
// (obstáculo, coletável, paciente), para um nunca nascer em cima do outro
var ESPACO_MINIMO_ENTRE_ITENS = 70;

var PATRICIA_X = 90;           // posição horizontal fixa da Patricia
var PATRICIA_LARGURA = 38;
var PATRICIA_ALTURA = 72;
var PATRICIA_Y_CHAO = CHAO_Y - 60; // posição vertical quando está no chão

var PATRICIA_ALTURA_AGACHADA = 42; // altura da Patricia agachada (menos da metade de 72)
var ALTURA_SUSPENSAO = 54; // altura (acima do chão) do fundo do obstáculo suspenso

// maca oscilante (fase 3): balança da posição de repouso (mesma altura
// de uma maca parada) até AMPLITUDE_OSCILACAO*2 acima — nunca afunda no
// chão, só levanta. No pico ela fica um pouco mais alta (e por isso um
// pouco mais justa de pular) que uma maca parada, mas ainda com folga
// de sobra: no pico, o tempo no ar acima dela (~0,45s) é o dobro do
// tempo que ela leva pra passar (~0,22s) — margem parecida com a de
// uma porta na fase 4
var AMPLITUDE_OSCILACAO = 14;
var VELOCIDADE_OSCILACAO = 2 * Math.PI / 1.2; // 1 ciclo a cada 1,2s

// holofote de escrutínio (fase 4): apagado e avisando não colidem,
// aceso colide — mesmo tamanho da porta, pra herdar a margem de pulo já
// validada. Os tempos abaixo foram escolhidos (e confirmados por
// simulação quadro a quadro, não só pela altura do pulo) pra garantir
// que todo holofote já esteja aceso no instante em que cruza a
// Patricia: ele nasce em x=820 e a Patricia fica em x≈92,5-125,5, então
// na velocidade da fase 4 (405) ele passa por ela entre
// (820-125,5)/405≈1,71s e (820-52,5)/405≈1,90s depois de nascer — por
// isso apagado+avisando somam só 1s (bem antes de 1,71s) e aceso dura
// 1,3s (até uns 2,3s, bem depois de 1,90s)
var TEMPO_HOLOFOTE_APAGADO = 0.6;
var TEMPO_HOLOFOTE_AVISANDO = 0.4;
var TEMPO_HOLOFOTE_ACESO = 1.3;

// tamanho de cada tipo de obstáculo (largura e altura em pixels)
var TAMANHOS_OBSTACULOS = {
    hidrante: { largura: 26, altura: 46 },
    caixa: { largura: 34, altura: 34 },
    pilha_provas: { largura: 36, altura: 40 },
    relogio: { largura: 30, altura: 30 },
    aviso_suspenso: { largura: 54, altura: 32, suspenso: true },
    maca: { largura: 50, altura: 36 },
    maca_oscilante: { largura: 50, altura: 36, oscila: true },
    carrinho: { largura: 40, altura: 40 },
    porta: { largura: 40, altura: 70 },
    papelada: { largura: 44, altura: 32, velocidadeExtra: 1.3 },
    holofote: { largura: 40, altura: 70, holofote: true },
    cadeado: { largura: 30, altura: 34 },
    placa: { largura: 50, altura: 30 },
    equipamento: { largura: 40, altura: 50 }
};

// ------------------- estado geral do jogo -------------------
var jogoEstado = {
    faseAtual: 0,
    vidas: 3,
    pontos: 0,
    pontosAoIniciarFase: 0,
    pessoasAjudadas: 0,
    distanciaPercorrida: 0,
    rodando: false,
    pausado: false,
    cartaoAberto: false,
    invencivel: false,
    tempoInvencivel: 0,
    itemMarcoApareceu: false,
    cenarioAtual: 'harlem',
    transicaoFeita: false,
    opacidadeFlash: 0
};

// ------------------- personagem -------------------
var patricia = {
    x: PATRICIA_X,
    y: PATRICIA_Y_CHAO,
    velocidadeY: 0,
    noChao: true,
    animacaoPerna: 0,
    agachada: false
};

// true enquanto o jogador está segurando o botão/tecla de agachar (ver
// iniciarAgachar/pararAgachar); não é o mesmo que patricia.agachada, que
// só fica true quando isso E ela está no chão E a fase tem temAgachar
var querAgachar = false;

// ------------------- objetos na tela -------------------
var listaObstaculos = [];
var listaColetaveis = [];
var listaPacientes = [];
var itemMarco = null;
var laserAtivo = null;

// ------------------- temporizadores de geração e do laser -------------------
var tempoProxObstaculo = 2;
var tempoProxColetavel = 1.5;
var tempoProxPaciente = 2;
var temporizadorLaser = 0;

// ------------------- controle do tempo (deltaTime) -------------------
var ultimoTempo = null;
var deslocamentoFundo = 0;
var deslocamentoChao = 0;

// Sorteia um número entre min e max (os dois podem aparecer)
function aleatorioEntre(min, max) {
    return min + Math.random() * (max - min);
}

// Sorteia um item qualquer de uma lista
function sortearItem(lista) {
    return lista[Math.floor(Math.random() * lista.length)];
}

// Verifica se algum item da lista nasceu há pouco tempo perto do ponto
// onde um item novo vai nascer (ou seja, está perto demais horizontalmente)
function temItemPertoDoSpawn(lista, distanciaMinima) {
    var pontoDeSpawn = LARGURA_JOGO + 20;
    for (var i = 0; i < lista.length; i++) {
        if (Math.abs(lista[i].x - pontoDeSpawn) < distanciaMinima) {
            return true;
        }
    }
    return false;
}

// Verifica se dois retângulos estão se tocando (colisão AABB)
function retangulosColidem(a, b) {
    return a.x < b.x + b.largura &&
        a.x + a.largura > b.x &&
        a.y < b.y + b.altura &&
        a.y + a.altura > b.y;
}

// Calcula a hitbox da Patricia (um pouco menor que o desenho dela,
// para a colisão ficar mais justa com o jogador)
function obterHitboxPatricia() {
    var folga = 5;
    if (patricia.agachada) {
        // agachada ela "desce" o topo do corpo mantendo os pés no chão —
        // mesmo deslocamento (PATRICIA_ALTURA - PATRICIA_ALTURA_AGACHADA)
        // que desenharPersonagem usa pra desenhar a pose agachada no lugar certo
        return {
            x: patricia.x + folga / 2,
            y: (patricia.y + (PATRICIA_ALTURA - PATRICIA_ALTURA_AGACHADA)) + folga / 2,
            largura: PATRICIA_LARGURA - folga,
            altura: PATRICIA_ALTURA_AGACHADA - folga
        };
    }
    return {
        x: patricia.x + folga / 2,
        y: (patricia.y - 12) + folga / 2,
        largura: PATRICIA_LARGURA - folga,
        altura: PATRICIA_ALTURA - folga
    };
}

// =====================================================================
// GERAÇÃO DE OBSTÁCULOS, COLETÁVEIS, PACIENTES E ITEM DO MARCO
// =====================================================================

function gerarObstaculo() {
    // não nasce em cima de um coletável ou de um paciente que acabou de aparecer
    if (temItemPertoDoSpawn(listaColetaveis, ESPACO_MINIMO_ENTRE_ITENS) ||
        temItemPertoDoSpawn(listaPacientes, ESPACO_MINIMO_ENTRE_ITENS)) {
        return;
    }

    var fase = fases[jogoEstado.faseAtual];
    var tipo = sortearItem(fase.obstaculos);
    var tamanho = TAMANHOS_OBSTACULOS[tipo];

    // obstáculo suspenso flutua no ar (só passa por baixo agachando);
    // os outros ficam no chão, como sempre
    var y = tamanho.suspenso ?
        CHAO_Y - ALTURA_SUSPENSAO - tamanho.altura :
        CHAO_Y - tamanho.altura;

    listaObstaculos.push({
        tipo: tipo,
        x: LARGURA_JOGO + 20,
        y: y,
        largura: tamanho.largura,
        altura: tamanho.altura,
        oscila: !!tamanho.oscila,
        yBase: y,
        tempoVida: 0,
        faseOscilacao: aleatorioEntre(0, Math.PI * 2),
        velocidadeExtra: tamanho.velocidadeExtra || 1,
        estadoHolofote: tamanho.holofote ? 'apagado' : null,
        tempoEstado: 0
    });
}

function gerarColetavel() {
    var fase = fases[jogoEstado.faseAtual];
    if (!fase.coletavel) {
        return;
    }
    // não nasce em cima de um obstáculo que acabou de aparecer
    if (temItemPertoDoSpawn(listaObstaculos, ESPACO_MINIMO_ENTRE_ITENS)) {
        return;
    }
    listaColetaveis.push({
        tipo: fase.coletavel.tipo,
        x: LARGURA_JOGO + 20,
        y: CHAO_Y - 70,
        largura: 26,
        altura: 26
    });
}

function gerarPaciente() {
    // não nasce em cima de um obstáculo que acabou de aparecer
    if (temItemPertoDoSpawn(listaObstaculos, ESPACO_MINIMO_ENTRE_ITENS)) {
        return;
    }
    listaPacientes.push({
        x: LARGURA_JOGO + 20,
        y: CHAO_Y - 50,
        largura: 28,
        altura: 60,
        curado: false
    });
}

function gerarItemMarco() {
    var fase = fases[jogoEstado.faseAtual];
    itemMarco = {
        tipo: fase.itemMarco.tipo,
        x: LARGURA_JOGO + 20,
        y: CHAO_Y - 66,
        largura: 48,
        altura: 48
    };
    jogoEstado.itemMarcoApareceu = true;
}

// =====================================================================
// AÇÕES DO JOGADOR
// =====================================================================

// Pular (só funciona se estiver no chão, sem pulo duplo, nem agachada)
function pular() {
    if (!jogoEstado.rodando || jogoEstado.pausado) {
        return;
    }
    if (patricia.agachada) {
        return;
    }
    if (patricia.noChao) {
        patricia.velocidadeY = FORCA_PULO;
        patricia.noChao = false;
    }
}

// Marca que o jogador quer ficar agachado (levanta quando soltar). A
// posição de verdade (patricia.agachada) só é decidida em atualizar(),
// quadro a quadro, checando se ela está no chão e se a fase atual tem
// temAgachar — assim, segurar o botão antes de aterrissar (ou durante a
// descida de um pulo) não perde o agachar: funciona assim que ela toca
// o chão, em vez de só reagir no instante exato do aperto.
function iniciarAgachar() {
    querAgachar = true;
}

// Avisa que o jogador soltou o botão de agachar
function pararAgachar() {
    querAgachar = false;
}

// Disparar o laser (só existe na fase que tem temLaser: true)
function dispararLaser() {
    if (!jogoEstado.rodando || jogoEstado.pausado) {
        return;
    }
    if (!fases[jogoEstado.faseAtual].temLaser) {
        return;
    }
    if (temporizadorLaser > 0) {
        return;
    }

    laserAtivo = {
        x: patricia.x + PATRICIA_LARGURA,
        y: patricia.y + 18,
        largura: 70,
        altura: 8,
        tempoRestante: 0.15
    };
    temporizadorLaser = 0.5; // tempo de recarga
}

// Dispara a ação do botão de ação (toque rápido), de acordo com o que
// a fase atual tem: só existe laser, na fase 5. Nas outras, não faz nada.
function executarAcaoDaFase() {
    if (!jogoEstado.rodando || jogoEstado.pausado) {
        return;
    }
    var fase = fases[jogoEstado.faseAtual];
    if (fase.temLaser) {
        dispararLaser();
    }
}

// Guarda se o botão/zona de ação está realmente pressionado agora. Sem
// isso, "soltar" (mouseup/mouseleave/touchend) dispararia a ação sozinho
// só de o ponteiro passar por cima do elemento (o navegador manda
// "mouseleave" mesmo sem ter apertado antes, por exemplo ao arrastar o
// mouse de uma zona de toque pra outra) — então só reagimos a "soltar"
// se o "pressionar" correspondente aconteceu. O pulo não precisa desse
// cuidado: ele age inteiro no pressionar, não tem nada pra fazer (nem
// pra desfazer) quando solta.
var acaoPressionada = false;

// Chamada ao pressionar o botão/zona de ação. Na fase de agachar, começa
// a agachar; nas outras fases não faz nada (a ação delas é no soltar).
function aoPressionarAcao() {
    acaoPressionada = true;
    iniciarAgachar();
}

// Chamada ao soltar o botão/zona de ação. Levanta (se estava agachada) e
// dispara a ação de toque rápido (laser) — na fase de agachar essa ação
// não faz nada, porque temAgachar não liga temLaser.
function aoSoltarAcao() {
    if (!acaoPressionada) {
        return;
    }
    acaoPressionada = false;
    pararAgachar();
    executarAcaoDaFase();
}

// Perder uma vida e ficar invencível por um tempinho
function perderVida() {
    jogoEstado.vidas--;
    jogoEstado.invencivel = true;
    jogoEstado.tempoInvencivel = 1;

    if (jogoEstado.vidas <= 0) {
        jogoEstado.rodando = false;
        mostrarTelaFimDeJogo(jogoEstado.pontos);
    }
}

// Ganhar uma vida bônus por acertar a pergunta (até no máximo 3).
// Essa função é chamada de dentro de telas.js.
function ganharVidaBonus() {
    if (jogoEstado.vidas < 3) {
        jogoEstado.vidas++;
    }
}

// =====================================================================
// ATUALIZAÇÃO (chamada a cada quadro, com o tempo que passou em "dt")
// =====================================================================

function atualizar(dt) {
    var fase = fases[jogoEstado.faseAtual];
    var velocidade = fase.velocidade;

    // parallax: o fundo anda mais devagar que o chão
    deslocamentoFundo += velocidade * 0.4 * dt;
    deslocamentoChao += velocidade * dt;

    // distância percorrida nesta fase (para de contar quando o item do
    // marco já apareceu)
    if (!jogoEstado.itemMarcoApareceu) {
        jogoEstado.distanciaPercorrida += dt;
    }

    // transição de cenário no meio da fase 4 (viagem para a Europa)
    if (fase.transicao && !jogoEstado.transicaoFeita &&
        jogoEstado.distanciaPercorrida >= fase.duracao * fase.transicao.fracao) {
        jogoEstado.transicaoFeita = true;
        jogoEstado.cenarioAtual = fase.transicao.novoCenario;
        atualizarCorAmbiente(fase.transicao.novoCenario);
        jogoEstado.opacidadeFlash = 1;
        mostrarAvisoTemporario(fase.transicao.aviso, 2500);
    }
    if (jogoEstado.opacidadeFlash > 0) {
        jogoEstado.opacidadeFlash -= dt / 0.6;
        if (jogoEstado.opacidadeFlash < 0) {
            jogoEstado.opacidadeFlash = 0;
        }
    }

    // física do pulo (gravidade simples)
    patricia.velocidadeY += GRAVIDADE * dt;
    patricia.y += patricia.velocidadeY * dt;
    if (patricia.y >= PATRICIA_Y_CHAO) {
        patricia.y = PATRICIA_Y_CHAO;
        patricia.velocidadeY = 0;
        patricia.noChao = true;
    } else {
        patricia.noChao = false;
    }
    if (patricia.noChao) {
        patricia.animacaoPerna += dt * 16;
    }

    // decide se ela fica agachada neste quadro — reagachar sozinha assim
    // que toca o chão, mesmo que o jogador já estivesse segurando o botão
    // antes de aterrissar (ver comentário de iniciarAgachar)
    patricia.agachada = querAgachar && patricia.noChao && fase.temAgachar;

    // invencibilidade temporária depois de levar um golpe
    if (jogoEstado.invencivel) {
        jogoEstado.tempoInvencivel -= dt;
        if (jogoEstado.tempoInvencivel <= 0) {
            jogoEstado.invencivel = false;
        }
    }

    // recarga e duração do laser
    if (temporizadorLaser > 0) {
        temporizadorLaser -= dt;
    }
    if (laserAtivo) {
        laserAtivo.tempoRestante -= dt;
        if (laserAtivo.tempoRestante <= 0) {
            laserAtivo = null;
        }
    }

    var hitboxPatricia = obterHitboxPatricia();

    // true enquanto ainda é cedo pra gerar coisa nova nesta fase (fica
    // false perto do fim, pra garantir que o item do marco apareça com
    // a tela livre de obstáculos, como pede o jogo)
    var podeGerarCoisaNova = !jogoEstado.itemMarcoApareceu &&
        jogoEstado.distanciaPercorrida < fase.duracao - MARGEM_SEM_OBSTACULOS;

    // ---------------- obstáculos ----------------
    // na maioria das vezes o próximo obstáculo vem com folga de sobra pra
    // pular com calma; de vez em quando (30% de chance) vem em "dupla",
    // bem mais perto, exigindo dois pulos certos em seguida — pra não dar
    // pra passar a fase só cutucando espaço sempre no mesmo ritmo. mesmo
    // na dupla o intervalo mínimo de 0,85 s continua maior que o tempo de
    // pulo inteiro (uns 0,65 s), então sempre dá pra pular os dois — EXCETO
    // que não dá pra saber de antemão se o próximo vai ser uma papelada
    // (fase 4), que chega ~0,4s mais cedo que o previsto por ser mais
    // rápida que o cenário (velocidadeExtra); por isso, só nas fases que
    // têm papelada na lista, a dupla já nasce com esse tempo a mais, pra
    // segurar mesmo no pior caso
    if (podeGerarCoisaNova) {
        tempoProxObstaculo -= dt;
        if (tempoProxObstaculo <= 0) {
            gerarObstaculo();
            var temPapelada = fase.obstaculos.indexOf('papelada') !== -1;
            if (Math.random() < 0.3) {
                tempoProxObstaculo = temPapelada ? aleatorioEntre(1.25, 1.45) : aleatorioEntre(0.85, 1.05);
            } else {
                tempoProxObstaculo = aleatorioEntre(1, 1.6);
            }
        }
    }
    for (var i = listaObstaculos.length - 1; i >= 0; i--) {
        var obstaculo = listaObstaculos[i];
        obstaculo.x -= velocidade * obstaculo.velocidadeExtra * dt;

        if (obstaculo.oscila) {
            obstaculo.tempoVida += dt;
            obstaculo.y = obstaculo.yBase - AMPLITUDE_OSCILACAO +
                AMPLITUDE_OSCILACAO * Math.sin(obstaculo.tempoVida * VELOCIDADE_OSCILACAO + obstaculo.faseOscilacao);
        }

        if (obstaculo.estadoHolofote) {
            obstaculo.tempoEstado += dt;
            if (obstaculo.estadoHolofote === 'apagado' && obstaculo.tempoEstado >= TEMPO_HOLOFOTE_APAGADO) {
                obstaculo.estadoHolofote = 'avisando';
                obstaculo.tempoEstado = 0;
            } else if (obstaculo.estadoHolofote === 'avisando' && obstaculo.tempoEstado >= TEMPO_HOLOFOTE_AVISANDO) {
                obstaculo.estadoHolofote = 'aceso';
                obstaculo.tempoEstado = 0;
            } else if (obstaculo.estadoHolofote === 'aceso' && obstaculo.tempoEstado >= TEMPO_HOLOFOTE_ACESO) {
                obstaculo.estadoHolofote = 'apagado';
                obstaculo.tempoEstado = 0;
            }
        }

        var holofoteColide = !obstaculo.estadoHolofote || obstaculo.estadoHolofote === 'aceso';
        if (!jogoEstado.invencivel && holofoteColide && retangulosColidem(hitboxPatricia, obstaculo)) {
            perderVida();
        }
        if (obstaculo.x + obstaculo.largura < 0) {
            listaObstaculos.splice(i, 1);
        }
    }

    // ---------------- coletáveis ----------------
    if (podeGerarCoisaNova && fase.coletavel) {
        tempoProxColetavel -= dt;
        if (tempoProxColetavel <= 0) {
            gerarColetavel();
            tempoProxColetavel = aleatorioEntre(1, 2);
        }
    }
    for (var c = listaColetaveis.length - 1; c >= 0; c--) {
        var coletavel = listaColetaveis[c];
        coletavel.x -= velocidade * dt;

        if (retangulosColidem(hitboxPatricia, coletavel)) {
            jogoEstado.pontos += 10;
            listaColetaveis.splice(c, 1);
            continue;
        }
        if (coletavel.x + coletavel.largura < 0) {
            listaColetaveis.splice(c, 1);
        }
    }

    // ---------------- pacientes (só na fase do laser) ----------------
    if (fase.temLaser) {
        if (podeGerarCoisaNova) {
            tempoProxPaciente -= dt;
            if (tempoProxPaciente <= 0) {
                gerarPaciente();
                tempoProxPaciente = aleatorioEntre(1.5, 3);
            }
        }
        for (var p = listaPacientes.length - 1; p >= 0; p--) {
            var paciente = listaPacientes[p];
            paciente.x -= velocidade * dt;

            if (laserAtivo && !paciente.curado && retangulosColidem(laserAtivo, paciente)) {
                paciente.curado = true;
                jogoEstado.pontos += 50;
                jogoEstado.pessoasAjudadas++;
            }
            // um paciente que passa sem ser curado só some: a fase é
            // sobre ajudar, não sobre punir quem não foi curado a tempo
            if (paciente.x + paciente.largura < 0) {
                listaPacientes.splice(p, 1);
            }
        }
    }

    // ---------------- item do marco ----------------
    if (!jogoEstado.itemMarcoApareceu && jogoEstado.distanciaPercorrida >= fase.duracao) {
        gerarItemMarco();
    }
    if (itemMarco) {
        itemMarco.x -= velocidade * dt;
        // só checa a posição horizontal (não a vertical, como os outros
        // itens): o item do marco não é pra ser pulado por cima nem
        // dodgeado, sempre tem que ser pego — um pulo mal cronometrado
        // (raro, mas já aconteceu) não pode deixar passar batido
        var chegouNoItemMarco = hitboxPatricia.x < itemMarco.x + itemMarco.largura &&
            hitboxPatricia.x + hitboxPatricia.largura > itemMarco.x;
        if (chegouNoItemMarco) {
            jogoEstado.pontos += 100;
            itemMarco = null;
            jogoEstado.cartaoAberto = true;
            jogoEstado.pausado = true;
            mostrarCartaoConquista(jogoEstado.faseAtual);
        }
    }

    atualizarHUD();
}

// =====================================================================
// DESENHO (chamado a cada quadro, depois de atualizar)
// =====================================================================

function desenhar() {
    desenharFundo(ctx, jogoEstado.cenarioAtual, deslocamentoFundo, deslocamentoChao);

    for (var i = 0; i < listaObstaculos.length; i++) {
        desenharObstaculo(ctx, listaObstaculos[i]);
    }
    for (var c = 0; c < listaColetaveis.length; c++) {
        desenharColetavel(ctx, listaColetaveis[c]);
    }
    for (var p = 0; p < listaPacientes.length; p++) {
        desenharPaciente(ctx, listaPacientes[p]);
    }
    if (itemMarco) {
        desenharItemMarco(ctx, itemMarco);
    }
    if (laserAtivo) {
        desenharLaser(ctx, laserAtivo);
    }

    desenharPersonagem(ctx, patricia, jogoEstado.faseAtual, jogoEstado.tempoInvencivel);

    if (jogoEstado.opacidadeFlash > 0) {
        desenharFlashTransicao(ctx, jogoEstado.opacidadeFlash);
    }
}

// =====================================================================
// LOOP PRINCIPAL (requestAnimationFrame + deltaTime)
// =====================================================================

function loopPrincipal(tempoAtual) {
    if (!jogoEstado.rodando) {
        return;
    }

    if (ultimoTempo === null) {
        ultimoTempo = tempoAtual;
    }
    var deltaTime = (tempoAtual - ultimoTempo) / 1000; // segundos
    ultimoTempo = tempoAtual;

    // evita um "salto" grande caso a aba fique em segundo plano
    if (deltaTime > 0.1) {
        deltaTime = 0.1;
    }

    if (!jogoEstado.pausado) {
        atualizar(deltaTime);
    }
    desenhar();

    requestAnimationFrame(loopPrincipal);
}

// =====================================================================
// PREPARAR FASE E TROCAR DE TELA
// =====================================================================

// Prepara tudo para começar (ou recomeçar) a fase indicada
function prepararFase(indice) {
    var fase = fases[indice];

    jogoEstado.distanciaPercorrida = 0;
    jogoEstado.itemMarcoApareceu = false;
    jogoEstado.cartaoAberto = false;
    jogoEstado.transicaoFeita = false;
    jogoEstado.opacidadeFlash = 0;
    jogoEstado.cenarioAtual = fase.tipoCenario;
    atualizarCorAmbiente(fase.tipoCenario);
    jogoEstado.pontosAoIniciarFase = jogoEstado.pontos;
    jogoEstado.invencivel = false;
    jogoEstado.tempoInvencivel = 0;

    listaObstaculos = [];
    listaColetaveis = [];
    listaPacientes = [];
    itemMarco = null;
    laserAtivo = null;
    temporizadorLaser = 0;

    // de propósito, maior que o intervalo normal usado lá na frente (em
    // atualizar()): é um respiro pro jogador se situar assim que a fase
    // começa (ou volta do cartão de conquista), antes da dificuldade
    // "de verdade" entrar
    tempoProxObstaculo = aleatorioEntre(1.5, 2.5);
    tempoProxColetavel = aleatorioEntre(1, 2);
    tempoProxPaciente = aleatorioEntre(1.5, 3);

    patricia.y = PATRICIA_Y_CHAO;
    patricia.velocidadeY = 0;
    patricia.noChao = true;
    patricia.animacaoPerna = 0;
    patricia.agachada = false;
    querAgachar = false;

    atualizarHUD();

    // dica da fase, nos primeiros segundos (cada fase tem a sua, ou
    // nenhuma — fase.dica fica undefined e mostrarDicaInicial esconde)
    mostrarDicaInicial(fase.dica);
    if (fase.dica) {
        setTimeout(function () {
            mostrarDicaInicial(null);
        }, 5000);
    }
}

// Começa um jogo novo do zero (fase 1, 3 vidas, 0 pontos)
function iniciarNovoJogo() {
    jogoEstado.pontos = 0;
    jogoEstado.vidas = 3;
    jogoEstado.pessoasAjudadas = 0;
    jogoEstado.faseAtual = 0;

    prepararFase(0);

    jogoEstado.rodando = true;
    jogoEstado.pausado = false;
    ultimoTempo = null;

    mostrarTelaPrincipal('tela-jogo');
    requestAnimationFrame(loopPrincipal);
}

// Chamado pelo botão "Continuar" do cartão de conquista
function continuarAposCartao() {
    jogoEstado.cartaoAberto = false;
    jogoEstado.faseAtual++;

    if (jogoEstado.faseAtual >= fases.length) {
        // completou as 5 fases: venceu o jogo!
        jogoEstado.rodando = false;
        mostrarTelaFinalDeJogo(jogoEstado.pontos, jogoEstado.pessoasAjudadas);
        return;
    }

    prepararFase(jogoEstado.faseAtual);
    jogoEstado.pausado = false;
}

// Recomeça a fase atual com 3 vidas, mantendo a pontuação de antes dela
function tentarDeNovo() {
    jogoEstado.pontos = jogoEstado.pontosAoIniciarFase;
    jogoEstado.vidas = 3;

    prepararFase(jogoEstado.faseAtual);

    jogoEstado.rodando = true;
    jogoEstado.pausado = false;
    ultimoTempo = null;

    mostrarTelaPrincipal('tela-jogo');
    requestAnimationFrame(loopPrincipal);
}

// Volta para a tela de início, encerrando a partida atual
function voltarAoInicio() {
    jogoEstado.rodando = false;
    jogoEstado.pausado = false;
    mostrarOverlay('overlay-pausa', false);
    mostrarTelaPrincipal('tela-inicio');
}

// Pausa ou despausa o jogo (ignorado enquanto o cartão está aberto)
function alternarPausa() {
    if (!jogoEstado.rodando || jogoEstado.cartaoAberto) {
        return;
    }
    jogoEstado.pausado = !jogoEstado.pausado;
    mostrarOverlay('overlay-pausa', jogoEstado.pausado);
}

// =====================================================================
// CONTROLES (teclado, toque e controle USB/Bluetooth)
// =====================================================================

// Em cada tela sem ser a do jogo em si, qual botão clicar quando o
// jogador aperta A ou B no controle (tabela simples, fácil de editar).
var botaoPrincipalDoControlePorTela = {
    'tela-inicio': 'botao-jogar',
    'tela-fim': 'botao-tentar-de-novo',
    'tela-final': 'botao-jogar-de-novo',
    'tela-creditos': 'botao-creditos-voltar'
};
var botaoSecundarioDoControlePorTela = {
    'tela-fim': 'botao-fim-inicio',
    'tela-final': 'botao-creditos-final'
};

// guarda se cada botão do controle já estava apertado no quadro
// anterior, para reagir só no instante em que aperta (sem isso, o botão
// ficaria repetindo a ação a cada quadro enquanto fica segurado)
var controleBotoesAnteriores = { a: false, b: false, x: false, start: false, cima: false, baixo: false };

// qual opção da pergunta bônus está destacada agora (navegação com D-pad
// ou analógico esquerdo do controle); volta pra 0 sempre que o cartão abre
var indiceOpcaoControle = 0;

// Clica de verdade no botão HTML (reaproveita os onclick já ligados em
// ligarBotoesDeTela, em vez de duplicar a lógica de cada tela aqui)
function clicarBotaoDoControle(id) {
    var botao = document.getElementById(id);
    if (botao) {
        botao.click();
    }
}

// Lê o estado do controle de jogo (USB ou Bluetooth) a cada quadro e
// decide o que fazer de acordo com a tela/overlay que está aberto agora.
// O navegador não avisa quando um botão é apertado (como faz com o
// teclado); por isso precisamos checar o estado a cada quadro, num loop
// próprio que roda sempre, mesmo fora da partida (loopControle, lá embaixo).
function lerControleDeJogo() {
    if (!navigator.getGamepads) {
        return; // navegador sem suporte à Gamepad API
    }

    var controle = navigator.getGamepads()[0]; // sempre o primeiro controle ligado
    if (!controle) {
        return; // nenhum controle conectado
    }

    var apertadoA = !!(controle.buttons[0] && controle.buttons[0].pressed);     // A / Cross
    var apertadoB = !!(controle.buttons[1] && controle.buttons[1].pressed);     // B / Circle
    var apertadoX = !!(controle.buttons[2] && controle.buttons[2].pressed);     // X / Square
    var apertadoStart = !!(controle.buttons[9] && controle.buttons[9].pressed); // Start/Options

    // D-pad (cima/baixo) OU o analógico esquerdo movido pra cima/baixo
    var eixoVertical = controle.axes[1] || 0;
    var apertadoBaixo = !!(controle.buttons[13] && controle.buttons[13].pressed) || eixoVertical > 0.5;
    var apertadoCima = !!(controle.buttons[12] && controle.buttons[12].pressed) || eixoVertical < -0.5;

    // "clicouX" só é true no exato quadro em que o botão foi apertado;
    // "soltouX" só é true no exato quadro em que foi solto
    var clicouA = apertadoA && !controleBotoesAnteriores.a;
    var clicouX = apertadoX && !controleBotoesAnteriores.x;
    var clicouB = apertadoB && !controleBotoesAnteriores.b;
    var clicouStart = apertadoStart && !controleBotoesAnteriores.start;
    var clicouBaixo = apertadoBaixo && !controleBotoesAnteriores.baixo;
    var soltouBaixo = !apertadoBaixo && controleBotoesAnteriores.baixo;
    var clicouCima = apertadoCima && !controleBotoesAnteriores.cima;

    // segurar baixo = querer agachar: só reage no instante de apertar ou
    // soltar (não em todo quadro — senão, com o controle só conectado e
    // sem ninguém mexer no D-pad, ele ficaria "soltando" o agachar toda
    // hora e atrapalharia quem está jogando de teclado/toque). Lido aqui,
    // antes de qualquer "return" dos ramos abaixo, pra nunca perder a
    // soltura do botão se ela acontecer com o jogo pausado ou com o
    // cartão de conquista aberto
    if (clicouBaixo) {
        iniciarAgachar();
    } else if (soltouBaixo) {
        pararAgachar();
    }

    controleBotoesAnteriores.a = apertadoA;
    controleBotoesAnteriores.b = apertadoB;
    controleBotoesAnteriores.x = apertadoX;
    controleBotoesAnteriores.start = apertadoStart;
    controleBotoesAnteriores.baixo = apertadoBaixo;
    controleBotoesAnteriores.cima = apertadoCima;

    // ---- cartão de conquista com a pergunta bônus (prioridade máxima) ----
    if (jogoEstado.cartaoAberto) {
        var opcoes = document.getElementById('pergunta-opcoes').children;
        if (!perguntaJaRespondida) {
            // cima/baixo move o destaque entre as opções
            if (clicouBaixo) {
                indiceOpcaoControle = (indiceOpcaoControle + 1) % opcoes.length;
            } else if (clicouCima) {
                indiceOpcaoControle = (indiceOpcaoControle - 1 + opcoes.length) % opcoes.length;
            }

            // marca visualmente qual opção está destacada agora
            for (var i = 0; i < opcoes.length; i++) {
                opcoes[i].classList.toggle('opcao-focada', i === indiceOpcaoControle);
            }

            // A confirma a opção destacada
            if (clicouA) {
                opcoes[indiceOpcaoControle].click();
            }
        } else if (clicouA || clicouStart) {
            clicarBotaoDoControle('botao-continuar-cartao');
        }
        return;
    }

    // ---- jogo pausado ----
    if (jogoEstado.pausado) {
        if (clicouA || clicouStart) {
            clicarBotaoDoControle('botao-continuar-pausa');
        } else if (clicouB) {
            clicarBotaoDoControle('botao-voltar-pausa');
        }
        return;
    }

    // ---- partida rolando normalmente: controla a Patricia ----
    if (jogoEstado.rodando) {
        // A (igual ESPAÇO/clique): pula — o agachar (D-pad baixo) já foi
        // lido lá em cima, igual em qualquer tela
        if (clicouA) pular();
        // X (igual X/Enter): laser, na fase que tiver
        if (clicouX) executarAcaoDaFase();
        if (clicouStart) alternarPausa();
        return;
    }

    // ---- telas fora da partida (início, fim, final, créditos) ----
    if (clicouA) {
        var idPrincipal = botaoPrincipalDoControlePorTela[telaPrincipalAtual];
        if (idPrincipal) clicarBotaoDoControle(idPrincipal);
    } else if (clicouB) {
        var idSecundario = botaoSecundarioDoControlePorTela[telaPrincipalAtual];
        if (idSecundario) clicarBotaoDoControle(idSecundario);
    }
}

// Roda para sempre, por fora do loop da partida, pra funcionar também
// nos menus (início, fim de jogo, tela final, créditos)
function loopControle() {
    lerControleDeJogo();
    requestAnimationFrame(loopControle);
}

function ligarControles() {
    // se a janela perder o foco (trocar de aba, Alt+Tab) enquanto um
    // botão está sendo segurado, o jogo nunca recebe o "soltar"
    // correspondente (o evento acontece fora da página) — solta tudo
    // por segurança quando isso acontece, pra não ficar presa agachada
    window.addEventListener('blur', function () {
        pararAgachar();
        acaoPressionada = false;
    });

    document.addEventListener('keydown', function (evento) {
        // se a tecla ficar pressionada, o navegador manda vários "keydown"
        // seguidos (auto-repeat); ignoramos esses repetidos pra segurar
        // ESPAÇO não virar pulo infinito assim que a Patricia toca o chão
        if (evento.repeat) {
            return;
        }

        var tecla = evento.key;

        if (tecla === ' ' || tecla === 'Spacebar' || tecla === 'ArrowUp' || tecla === 'w' || tecla === 'W') {
            evento.preventDefault();
            pular();
        } else if (tecla === 'x' || tecla === 'X' || tecla === 'Enter') {
            executarAcaoDaFase();
        } else if (tecla === 'ArrowDown' || tecla === 's' || tecla === 'S') {
            evento.preventDefault(); // ArrowDown rola a página se não travar aqui
            iniciarAgachar();
        } else if (tecla === 'p' || tecla === 'P' || tecla === 'Escape') {
            alternarPausa();
        }
    });

    // "keyup" (soltar a tecla) só importa pro agachar, que fica agachada
    // enquanto a tecla estiver segurada e levanta ao soltar; o pulo age
    // inteiro no "keydown", não tem nada pra fazer quando solta
    document.addEventListener('keyup', function (evento) {
        var tecla = evento.key;
        if (tecla === 'ArrowDown' || tecla === 's' || tecla === 'S') {
            pararAgachar();
        }
    });

    // zona/botão de pular: um toque/clique já pula na hora, não precisa
    // reagir ao soltar
    document.getElementById('toque-esquerda').addEventListener('mousedown', pular);
    document.getElementById('toque-esquerda').addEventListener('touchstart', pular);
    document.getElementById('botao-pular').addEventListener('mousedown', pular);
    document.getElementById('botao-pular').addEventListener('touchstart', pular);

    // botão/zona de ação: na fase do laser é um toque rápido, na fase de
    // agachar precisa ser segurado
    document.getElementById('toque-direita').addEventListener('mousedown', aoPressionarAcao);
    document.getElementById('toque-direita').addEventListener('touchstart', aoPressionarAcao);
    document.getElementById('toque-direita').addEventListener('mouseup', aoSoltarAcao);
    document.getElementById('toque-direita').addEventListener('mouseleave', aoSoltarAcao);
    document.getElementById('toque-direita').addEventListener('touchend', aoSoltarAcao);
    document.getElementById('toque-direita').addEventListener('touchcancel', aoSoltarAcao);

    document.getElementById('botao-laser').addEventListener('mousedown', aoPressionarAcao);
    document.getElementById('botao-laser').addEventListener('touchstart', aoPressionarAcao);
    document.getElementById('botao-laser').addEventListener('mouseup', aoSoltarAcao);
    document.getElementById('botao-laser').addEventListener('mouseleave', aoSoltarAcao);
    document.getElementById('botao-laser').addEventListener('touchend', aoSoltarAcao);
    document.getElementById('botao-laser').addEventListener('touchcancel', aoSoltarAcao);
}

// Pede pro navegador esconder a própria barra (endereço/status) e usar a
// tela toda. Só funciona chamada na hora de um toque/clique de verdade
// (regra do navegador), por isso é chamada dentro dos botões de "Jogar".
// Em alguns navegadores (como o Safari do iPhone) isso não é suportado;
// nesse caso não acontece nada e o jogo continua normal.
function tentarTelaCheia() {
    var elemento = document.documentElement;
    if (elemento.requestFullscreen) {
        elemento.requestFullscreen().catch(function () {
            // navegador recusou ou não suporta: segue o jogo sem tela cheia
        });
    }
}

// =====================================================================
// INICIALIZAÇÃO
// =====================================================================

ligarBotoesDeTela();
ligarControles();
requestAnimationFrame(loopControle);
