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

// pulo carregado (só na fase 4): soltar na hora tem que ser um pulo
// igual ao normal (por isso o mínimo é o próprio FORCA_PULO — um toque
// rápido não pode ficar pior que nas outras fases); segurar até
// TEMPO_MAX_CARGA_PULO segundos dá um pulo mais forte, que só esse
// extra vence o obstáculo alto. Não basta olhar só a altura do pulo: o
// obstáculo também tem largura, e a Patricia precisa estar no ar alto o
// bastante durante todo o tempo em que ele está na frente dela — por
// isso o mínimo (igual ao pulo normal) já teria margem de sobra pra
// vencer os obstáculos baixos de sempre (até 70px), mas fica justo
// demais pro obstáculo alto (110px); só o máximo vence esse com folga
var TEMPO_MAX_CARGA_PULO = 0.35;
var FORCA_PULO_CARREGADO_MIN = FORCA_PULO;
var FORCA_PULO_CARREGADO_MAX = -790;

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

// tamanho de cada tipo de obstáculo (largura e altura em pixels)
var TAMANHOS_OBSTACULOS = {
    hidrante: { largura: 26, altura: 46 },
    caixa: { largura: 34, altura: 34 },
    pilha_provas: { largura: 36, altura: 40 },
    relogio: { largura: 30, altura: 30 },
    aviso_suspenso: { largura: 54, altura: 32, suspenso: true },
    maca: { largura: 50, altura: 36 },
    carrinho: { largura: 40, altura: 40 },
    porta: { largura: 40, altura: 70 },
    porta_alta: { largura: 40, altura: 110 },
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
    casosRegistrados: 0,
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
    agachada: false,
    carregandoPulo: false,
    tempoCarregandoPulo: 0
};

// ------------------- objetos na tela -------------------
var listaObstaculos = [];
var listaColetaveis = [];
var listaPacientes = [];
var listaPaineis = [];
var itemMarco = null;
var laserAtivo = null;

// ------------------- temporizadores de geração e do laser -------------------
var tempoProxObstaculo = 2;
var tempoProxColetavel = 1.5;
var tempoProxPaciente = 2;
var tempoProxPainel = 2;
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
        altura: tamanho.altura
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

function gerarPainel() {
    var fase = fases[jogoEstado.faseAtual];
    if (!fase.painel) {
        return;
    }
    if (temItemPertoDoSpawn(listaObstaculos, ESPACO_MINIMO_ENTRE_ITENS)) {
        return;
    }
    listaPaineis.push({
        tipo: fase.painel.tipo,
        x: LARGURA_JOGO + 20,
        y: CHAO_Y - 70,
        largura: 30,
        altura: 40,
        registrado: false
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

// Começa a carregar o pulo (só na fase com temPuloCarregado, só no chão).
// Nas outras fases, pula na hora, como sempre.
function iniciarCargaPulo() {
    if (!jogoEstado.rodando || jogoEstado.pausado) {
        return;
    }
    if (!fases[jogoEstado.faseAtual].temPuloCarregado) {
        pular();
        return;
    }
    if (!patricia.noChao || patricia.carregandoPulo) {
        return;
    }
    patricia.carregandoPulo = true;
    patricia.tempoCarregandoPulo = 0;
}

// Solta o pulo carregado, com força entre o mínimo e o máximo de acordo
// com quanto tempo ficou segurando (até o teto de TEMPO_MAX_CARGA_PULO)
function soltarPulo() {
    if (!patricia.carregandoPulo) {
        return;
    }
    var fracao = Math.min(patricia.tempoCarregandoPulo / TEMPO_MAX_CARGA_PULO, 1);
    var forca = FORCA_PULO_CARREGADO_MIN + (FORCA_PULO_CARREGADO_MAX - FORCA_PULO_CARREGADO_MIN) * fracao;
    patricia.velocidadeY = forca;
    patricia.noChao = false;
    patricia.carregandoPulo = false;
}

// Agacha (só funciona no chão, só na fase que tem temAgachar)
function iniciarAgachar() {
    if (!jogoEstado.rodando || jogoEstado.pausado) {
        return;
    }
    if (!fases[jogoEstado.faseAtual].temAgachar || !patricia.noChao) {
        return;
    }
    patricia.agachada = true;
}

// Levanta (pode ser chamada a qualquer momento, sem checagem)
function pararAgachar() {
    patricia.agachada = false;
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

// Registra um painel de dados que esteja na frente da Patricia (só
// existe na fase que tem temRegistro: true)
function registrarDado() {
    if (!jogoEstado.rodando || jogoEstado.pausado) {
        return;
    }
    if (!fases[jogoEstado.faseAtual].temRegistro) {
        return;
    }
    var hitboxPatricia = obterHitboxPatricia();
    for (var i = 0; i < listaPaineis.length; i++) {
        var painel = listaPaineis[i];
        if (!painel.registrado && retangulosColidem(hitboxPatricia, painel)) {
            painel.registrado = true;
            jogoEstado.pontos += fases[jogoEstado.faseAtual].painel.pontos;
            jogoEstado.casosRegistrados++;
            return; // só registra um painel por aperto
        }
    }
}

// Dispara a ação do botão de ação (toque rápido), de acordo com o que
// a fase atual tem: laser (fase 5) ou registrar dado (fase 3). Nas
// fases sem nenhum dos dois, não faz nada.
function executarAcaoDaFase() {
    if (!jogoEstado.rodando || jogoEstado.pausado) {
        return;
    }
    var fase = fases[jogoEstado.faseAtual];
    if (fase.temLaser) {
        dispararLaser();
    } else if (fase.temRegistro) {
        registrarDado();
    }
}

// Chamada ao pressionar o botão/zona/tecla de pular. Na fase com pulo
// carregado começa a carregar; nas outras fases pula na hora (decidido
// dentro de iniciarCargaPulo).
// Guardam se o botão/zona de pular e o de ação estão realmente
// pressionados agora. Sem isso, "soltar" (mouseup/mouseleave/touchend)
// dispararia a ação sozinho só de o ponteiro passar por cima do
// elemento (o navegador manda "mouseleave" mesmo sem ter apertado antes,
// por exemplo ao arrastar o mouse de uma zona de toque pra outra) —
// então só reagimos a "soltar" se o "pressionar" correspondente aconteceu.
var pularPressionado = false;
var acaoPressionada = false;

function aoPressionarPular() {
    pularPressionado = true;
    iniciarCargaPulo();
}

// Chamada ao soltar o botão/zona/tecla de pular. Só importa na fase de
// pulo carregado (soltarPulo não faz nada se não estava carregando).
function aoSoltarPular() {
    if (!pularPressionado) {
        return;
    }
    pularPressionado = false;
    soltarPulo();
}

// Chamada ao pressionar o botão/zona de ação. Na fase de agachar, começa
// a agachar; nas outras fases não faz nada (a ação delas é no soltar).
function aoPressionarAcao() {
    acaoPressionada = true;
    iniciarAgachar();
}

// Chamada ao soltar o botão/zona de ação. Levanta (se estava agachada) e
// dispara a ação de toque rápido (laser/registrar) — na fase de agachar
// essa ação não faz nada, porque temAgachar não liga temLaser/temRegistro.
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

    // acumula o tempo de carga do pulo (fase 4), até ser solto
    if (patricia.carregandoPulo) {
        patricia.tempoCarregandoPulo += dt;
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
    // pulo inteiro (uns 0,65 s), então sempre dá pra pular os dois
    if (podeGerarCoisaNova) {
        tempoProxObstaculo -= dt;
        if (tempoProxObstaculo <= 0) {
            gerarObstaculo();
            if (Math.random() < 0.3) {
                tempoProxObstaculo = aleatorioEntre(0.85, 1.05);
            } else {
                tempoProxObstaculo = aleatorioEntre(1, 1.6);
            }
        }
    }
    for (var i = listaObstaculos.length - 1; i >= 0; i--) {
        var obstaculo = listaObstaculos[i];
        obstaculo.x -= velocidade * dt;

        if (!jogoEstado.invencivel && retangulosColidem(hitboxPatricia, obstaculo)) {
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

    // ---------------- painéis (só na fase de registrar dado) ----------------
    // sem colisão automática: só registra quem aperta o botão de ação
    // (registrarDado); um painel ignorado só some, sem punição
    if (podeGerarCoisaNova && fase.painel) {
        tempoProxPainel -= dt;
        if (tempoProxPainel <= 0) {
            gerarPainel();
            tempoProxPainel = aleatorioEntre(2, 3.5);
        }
    }
    for (var pn = listaPaineis.length - 1; pn >= 0; pn--) {
        var p2 = listaPaineis[pn];
        p2.x -= velocidade * dt;
        if (p2.x + p2.largura < 0) {
            listaPaineis.splice(pn, 1);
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
        if (retangulosColidem(hitboxPatricia, itemMarco)) {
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
    for (var pn2 = 0; pn2 < listaPaineis.length; pn2++) {
        desenharPainel(ctx, listaPaineis[pn2]);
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
    listaPaineis = [];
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
    tempoProxPainel = aleatorioEntre(2, 3.5);

    patricia.y = PATRICIA_Y_CHAO;
    patricia.velocidadeY = 0;
    patricia.noChao = true;
    patricia.animacaoPerna = 0;
    patricia.agachada = false;
    patricia.carregandoPulo = false;
    patricia.tempoCarregandoPulo = 0;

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
    jogoEstado.casosRegistrados = 0;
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
    // "soltouX" só é true no exato quadro em que o botão foi solto (usado
    // pelo pulo carregado e pelo agachar, que precisam saber a hora de soltar)
    var clicouA = apertadoA && !controleBotoesAnteriores.a;
    var soltouA = !apertadoA && controleBotoesAnteriores.a;
    var clicouX = apertadoX && !controleBotoesAnteriores.x;
    var clicouB = apertadoB && !controleBotoesAnteriores.b;
    var clicouStart = apertadoStart && !controleBotoesAnteriores.start;
    var clicouBaixo = apertadoBaixo && !controleBotoesAnteriores.baixo;
    var soltouBaixo = !apertadoBaixo && controleBotoesAnteriores.baixo;
    var clicouCima = apertadoCima && !controleBotoesAnteriores.cima;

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
        // A pressiona/solta (igual ESPAÇO): pulo normal ou carregado,
        // conforme a fase — mesmas funções usadas por teclado/toque
        if (clicouA) aoPressionarPular();
        if (soltouA) aoSoltarPular();
        // baixo do D-pad pressiona/solta (igual ↓/S): agachar
        if (clicouBaixo) iniciarAgachar();
        if (soltouBaixo) pararAgachar();
        // X (igual X/Enter): laser ou registrar dado, conforme a fase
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
            aoPressionarPular();
        } else if (tecla === 'x' || tecla === 'X' || tecla === 'Enter') {
            executarAcaoDaFase();
        } else if (tecla === 'ArrowDown' || tecla === 's' || tecla === 'S') {
            evento.preventDefault(); // ArrowDown rola a página se não travar aqui
            iniciarAgachar();
        } else if (tecla === 'p' || tecla === 'P' || tecla === 'Escape') {
            alternarPausa();
        }
    });

    // "keyup" (soltar a tecla) importa pro pulo (pode ser segurado no
    // pulo carregado da fase 4) e pro agachar (fica agachada enquanto
    // a tecla estiver segurada)
    document.addEventListener('keyup', function (evento) {
        var tecla = evento.key;
        if (tecla === ' ' || tecla === 'Spacebar' || tecla === 'ArrowUp' || tecla === 'w' || tecla === 'W') {
            aoSoltarPular();
        } else if (tecla === 'ArrowDown' || tecla === 's' || tecla === 'S') {
            pararAgachar();
        }
    });

    // botão/zona de pular: reage a pressionar e soltar (não só clicar),
    // pra dar tempo de segurar mais ou menos no pulo carregado da fase 4
    document.getElementById('toque-esquerda').addEventListener('mousedown', aoPressionarPular);
    document.getElementById('toque-esquerda').addEventListener('touchstart', aoPressionarPular);
    document.getElementById('toque-esquerda').addEventListener('mouseup', aoSoltarPular);
    document.getElementById('toque-esquerda').addEventListener('mouseleave', aoSoltarPular);
    document.getElementById('toque-esquerda').addEventListener('touchend', aoSoltarPular);
    document.getElementById('toque-esquerda').addEventListener('touchcancel', aoSoltarPular);

    document.getElementById('botao-pular').addEventListener('mousedown', aoPressionarPular);
    document.getElementById('botao-pular').addEventListener('touchstart', aoPressionarPular);
    document.getElementById('botao-pular').addEventListener('mouseup', aoSoltarPular);
    document.getElementById('botao-pular').addEventListener('mouseleave', aoSoltarPular);
    document.getElementById('botao-pular').addEventListener('touchend', aoSoltarPular);
    document.getElementById('botao-pular').addEventListener('touchcancel', aoSoltarPular);

    // botão/zona de ação: na maioria das fases é um toque rápido (laser,
    // registrar dado), mas na fase de agachar precisa ser segurado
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
