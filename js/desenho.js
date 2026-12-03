// =====================================================================
// desenho.js
// -----------------------------------------------------------------------
// Funções que desenham tudo no canvas: cenário, personagem, obstáculos,
// coletáveis, itens do marco, pacientes e o laser.
// Nenhuma função aqui muda o estado do jogo, elas só desenham o que
// o jogo.js manda desenhar.
// =====================================================================

// Tamanho lógico do jogo (resolução fixa, depois é escalado com CSS)
var LARGURA_JOGO = 800;
var ALTURA_JOGO = 450;

// Altura em que fica o "chão" (onde os pés da Patricia tocam)
var CHAO_Y = 370;

// -----------------------------------------------------------------------
// Função auxiliar: constrói o contorno de um retângulo com cantos
// arredondados (sem desenhar ainda). Serve de base tanto para preencher
// quanto para só contornar a forma.
// -----------------------------------------------------------------------
function tracarRetanguloArredondado(ctx, x, y, largura, altura, raio) {
    ctx.beginPath();
    ctx.moveTo(x + raio, y);
    ctx.lineTo(x + largura - raio, y);
    ctx.arcTo(x + largura, y, x + largura, y + raio, raio);
    ctx.lineTo(x + largura, y + altura - raio);
    ctx.arcTo(x + largura, y + altura, x + largura - raio, y + altura, raio);
    ctx.lineTo(x + raio, y + altura);
    ctx.arcTo(x, y + altura, x, y + altura - raio, raio);
    ctx.lineTo(x, y + raio);
    ctx.arcTo(x, y, x + raio, y, raio);
    ctx.closePath();
}

// Desenha (preenche) um retângulo com cantos arredondados, usando a cor
// que já estiver em ctx.fillStyle. Deixa as formas menos "quadradas".
function retanguloArredondado(ctx, x, y, largura, altura, raio) {
    tracarRetanguloArredondado(ctx, x, y, largura, altura, raio);
    ctx.fill();
}

// -----------------------------------------------------------------------
// Desenha o céu e as duas camadas de parallax (fundo distante e chão)
// de acordo com o tipo de cenário da fase atual.
// -----------------------------------------------------------------------
function desenharFundo(ctx, tipoCenario, deslocFundo, deslocChao) {
    // céu (cor muda conforme o cenário)
    ctx.fillStyle = corDoCeu(tipoCenario);
    ctx.fillRect(0, 0, LARGURA_JOGO, ALTURA_JOGO);

    // nuvens ou estrelas no céu (só em cenários ao ar livre)
    desenharElementosCeu(ctx, tipoCenario, deslocFundo);

    // camada de fundo (mais lenta, mais longe)
    desenharCamadaFundo(ctx, tipoCenario, deslocFundo);

    // faixa de chão
    ctx.fillStyle = cores.chaoDistante;
    ctx.fillRect(0, CHAO_Y, LARGURA_JOGO, ALTURA_JOGO - CHAO_Y);
    ctx.fillStyle = cores.chaoPerto;
    ctx.fillRect(0, CHAO_Y + 18, LARGURA_JOGO, ALTURA_JOGO - CHAO_Y - 18);

    // pequenas marcas no chão para dar sensação de movimento (camada rápida)
    ctx.fillStyle = '#4a3626';
    var espacamento = 60;
    var x = -(deslocChao % espacamento);
    while (x < LARGURA_JOGO) {
        ctx.fillRect(x, CHAO_Y + 18, 30, 4);
        x += espacamento;
    }
}

// Escolhe a cor do céu de acordo com o cenário da fase
function corDoCeu(tipoCenario) {
    switch (tipoCenario) {
        case 'harlem': return cores.ceuHarlem;
        case 'escola': return cores.ceuEscola;
        case 'hospital': return cores.ceuHospital;
        case 'barreiras': return cores.ceuBarreiras;
        case 'europa': return cores.ceuEuropa;
        case 'clinica': return cores.ceuClinica;
        default: return cores.ceuEscola;
    }
}

// Decide o que colocar no céu: nuvens de dia, estrelas à noite (fase da
// Europa) ou nada nos cenários internos (hospital e clínica)
function desenharElementosCeu(ctx, tipoCenario, desloc) {
    if (tipoCenario === 'europa') {
        desenharEstrelas(ctx, desloc);
    } else if (tipoCenario === 'harlem' || tipoCenario === 'escola' || tipoCenario === 'barreiras') {
        desenharNuvens(ctx, desloc);
    }
}

// Desenha algumas nuvens simples (cada uma é só 3 círculos agrupados)
function desenharNuvens(ctx, desloc) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    var espacamento = 260;
    var x = -((desloc * 0.5) % espacamento);
    while (x < LARGURA_JOGO) {
        ctx.beginPath();
        ctx.arc(x, 55, 16, 0, Math.PI * 2);
        ctx.arc(x + 18, 47, 20, 0, Math.PI * 2);
        ctx.arc(x + 38, 55, 16, 0, Math.PI * 2);
        ctx.fill();
        x += espacamento;
    }
}

// Desenha estrelinhas no céu noturno (fase da Europa)
function desenharEstrelas(ctx, desloc) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    var espacamento = 90;
    var alturas = [40, 70, 55, 90, 35];
    var x = -((desloc * 0.3) % espacamento);
    var indice = 0;
    while (x < LARGURA_JOGO) {
        ctx.fillRect(x, alturas[indice % alturas.length], 3, 3);
        x += espacamento;
        indice++;
    }
}

// Desenha a camada de fundo (prédios, estantes, paredes, portas, árvores,
// placas...), repetindo um padrão que anda mais devagar que o chão.
// Cada cenário tem vários tipos de elemento (configCenarios), e a escolha
// de qual tipo entra em cada posição vem de um "índice absoluto de
// posição" (quantas vezes o fundo já rolou um espaçamento inteiro, mais a
// volta atual do laço). Usar esse índice em vez de só contar 0, 1, 2... a
// cada quadro é o que garante que o MESMO trecho do cenário sempre mostre
// o MESMO elemento, mesmo quando ele sai da tela e volta a aparecer depois.
function desenharCamadaFundo(ctx, tipoCenario, desloc) {
    var espacamento = 160;
    var indiceSlotBase = Math.floor(desloc / espacamento);
    var x = -(desloc % espacamento);
    var i = 0;

    var cenario = configCenarios[tipoCenario];
    if (!cenario) {
        return; // cenário desconhecido: não desenha nada, mas não trava o jogo
    }

    while (x < LARGURA_JOGO) {
        var indiceSlot = indiceSlotBase + i;
        // o "+ cenario.padrao.length) % ..." garante um resto sempre positivo
        var posicaoNoPadrao = ((indiceSlot % cenario.padrao.length) + cenario.padrao.length) % cenario.padrao.length;
        var indiceElemento = cenario.padrao[posicaoNoPadrao];
        var funcaoDeDesenho = cenario.elementos[indiceElemento];
        funcaoDeDesenho(ctx, x);

        x += espacamento;
        i++;
    }
}

// Lista, pra cada cenário, quais elementos de fundo existem (elementos) e
// em que ordem eles aparecem (padrao). O padrao é escrito à mão já
// misturado (em vez de uma conta com módulo), pra não ficar um ciclo óbvio
// tipo 1, 2, 3, 1, 2, 3 e pra não ter bagunça de matemática escondida.
var configCenarios = {
    harlem: {
        elementos: [desenharFundoHarlem, desenharArvoreHarlem, desenharPosteHarlem, desenharBancaHarlem],
        padrao: [0, 2, 1, 3, 1, 0, 3, 2]
    },
    escola: {
        elementos: [desenharFundoEscola, desenharFundoUniversidade, desenharQuadroNegroEscola],
        padrao: [0, 1, 2, 1, 0, 2, 2, 1]
    },
    hospital: {
        elementos: [desenharFundoHospital, desenharEstanteRemediosHospital, desenharMacaFundoHospital, desenharPlacaHospital],
        padrao: [0, 2, 1, 3, 2, 0, 3, 1]
    },
    barreiras: {
        elementos: [desenharFundoBarreiras, desenharPlacaBarreiras, desenharEstatuaBarreiras, desenharBancoBarreiras],
        padrao: [0, 2, 3, 1, 3, 0, 1, 2]
    },
    europa: {
        elementos: [desenharFundoEuropa, desenharFundoEuropa2, desenharLampiaoEuropa],
        padrao: [0, 1, 2, 1, 0, 2, 2, 0, 1]
    },
    clinica: {
        elementos: [desenharFundoClinica, desenharEstanteInstrumentosClinica, desenharJanelaClinica, desenharMacaFundoClinica],
        padrao: [0, 2, 1, 3, 1, 0, 3, 2]
    }
};

// prédios de tijolo com telhado e janelas
function desenharFundoHarlem(ctx, x) {
    ctx.fillStyle = cores.predio;
    retanguloArredondado(ctx, x, 150, 110, CHAO_Y - 150, 6);
    ctx.fillStyle = '#5c4330';
    ctx.fillRect(x, 150, 110, 10);

    ctx.fillStyle = cores.predioJanela;
    retanguloArredondado(ctx, x + 15, 170, 20, 20, 3);
    retanguloArredondado(ctx, x + 55, 170, 20, 20, 3);
    retanguloArredondado(ctx, x + 15, 210, 20, 20, 3);
    retanguloArredondado(ctx, x + 55, 210, 20, 20, 3);
}

// árvore simples: tronco marrom e copa feita de 3 círculos verdes
function desenharArvoreHarlem(ctx, x) {
    ctx.fillStyle = cores.chaoPerto;
    ctx.fillRect(x + 60, 310, 12, CHAO_Y - 310);

    ctx.fillStyle = cores.arvoreFolhas;
    ctx.beginPath();
    ctx.arc(x + 66, 300, 26, 0, Math.PI * 2);
    ctx.arc(x + 45, 315, 20, 0, Math.PI * 2);
    ctx.arc(x + 87, 315, 20, 0, Math.PI * 2);
    ctx.fill();
}

// poste de luz: haste fina com uma lâmpada redonda no topo
function desenharPosteHarlem(ctx, x) {
    ctx.fillStyle = cores.poste;
    ctx.fillRect(x + 70, 220, 6, CHAO_Y - 220);
    ctx.fillRect(x + 58, 230, 26, 6);

    ctx.fillStyle = cores.luzPoste;
    ctx.beginPath();
    ctx.arc(x + 73, 216, 10, 0, Math.PI * 2);
    ctx.fill();
}

// banca de jornal: caixa de madeira com um toldo laranja por cima
function desenharBancaHarlem(ctx, x) {
    ctx.fillStyle = cores.predio;
    retanguloArredondado(ctx, x + 20, 300, 80, CHAO_Y - 300, 4);

    ctx.fillStyle = cores.bancaToldo;
    ctx.fillRect(x + 12, 288, 96, 14);
}

// estante de livros / prédio da universidade
function desenharFundoEscola(ctx, x) {
    ctx.fillStyle = cores.predio;
    retanguloArredondado(ctx, x, 190, 90, CHAO_Y - 190, 6);

    ctx.fillStyle = cores.predioJanela;
    ctx.fillRect(x + 15, 210, 60, 15);
    ctx.fillRect(x + 15, 235, 60, 15);

    // lombadas de livros (linhas verticais finas sobre as prateleiras)
    ctx.fillStyle = '#8a6a4f';
    for (var i = 0; i < 6; i++) {
        ctx.fillRect(x + 17 + i * 10, 210, 2, 15);
        ctx.fillRect(x + 17 + i * 10, 235, 2, 15);
    }
}

// prédio da universidade: mais largo, com colunas e um telhado triangular
function desenharFundoUniversidade(ctx, x) {
    ctx.fillStyle = cores.predio;
    retanguloArredondado(ctx, x, 160, 120, CHAO_Y - 160, 6);

    ctx.beginPath();
    ctx.moveTo(x, 160);
    ctx.lineTo(x + 60, 135);
    ctx.lineTo(x + 120, 160);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = cores.universidadeColuna;
    for (var c = 0; c < 4; c++) {
        ctx.fillRect(x + 15 + c * 25, 190, 8, CHAO_Y - 190);
    }
}

// parede com uma janela mostrando um quadro-negro com traços de giz
function desenharQuadroNegroEscola(ctx, x) {
    ctx.fillStyle = cores.predio;
    retanguloArredondado(ctx, x, 190, 90, CHAO_Y - 190, 6);

    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(x + 15, 205, 60, 50);

    ctx.fillStyle = cores.quadroNegro;
    ctx.fillRect(x + 20, 210, 50, 40);

    ctx.fillStyle = cores.textoClaro;
    ctx.fillRect(x + 25, 220, 30, 3);
    ctx.fillRect(x + 25, 230, 22, 3);
}

// corredor de hospital: paredes claras com uma porta e uma cruz médica
function desenharFundoHospital(ctx, x) {
    ctx.fillStyle = cores.paredeHospital2;
    retanguloArredondado(ctx, x, 190, 130, CHAO_Y - 190, 4);
    ctx.fillStyle = cores.paredeHospital;
    retanguloArredondado(ctx, x + 20, 230, 40, CHAO_Y - 230, 4);

    ctx.fillStyle = '#e74c3c';
    ctx.fillRect(x + 80, 210, 20, 6);
    ctx.fillRect(x + 87, 203, 6, 20);
}

// estante com prateleiras e potes de remédio coloridos
function desenharEstanteRemediosHospital(ctx, x) {
    ctx.fillStyle = cores.paredeHospital2;
    retanguloArredondado(ctx, x, 210, 80, CHAO_Y - 210, 4);

    ctx.fillStyle = cores.texto;
    ctx.fillRect(x + 5, 235, 70, 4);
    ctx.fillRect(x + 5, 265, 70, 4);

    var coresPotes = ['#e74c3c', '#f1c40f', '#3498db'];
    for (var p = 0; p < coresPotes.length; p++) {
        ctx.fillStyle = coresPotes[p];
        ctx.fillRect(x + 12 + p * 22, 222, 12, 12);
        ctx.fillRect(x + 12 + p * 22, 252, 12, 12);
    }
}

// versão pequena e simplificada de uma maca, só de decoração ao fundo
function desenharMacaFundoHospital(ctx, x) {
    ctx.fillStyle = cores.paredeHospital;
    retanguloArredondado(ctx, x + 10, 300, 90, CHAO_Y - 300, 4);

    ctx.fillStyle = cores.texto;
    ctx.fillRect(x + 18, CHAO_Y - 6, 8, 6);
    ctx.fillRect(x + 94, CHAO_Y - 6, 8, 6);
}

// placa com o nome do hospital
function desenharPlacaHospital(ctx, x) {
    ctx.fillStyle = cores.paredeHospital2;
    retanguloArredondado(ctx, x + 10, 200, 110, 34, 4);

    ctx.strokeStyle = cores.texto;
    ctx.lineWidth = 2;
    tracarRetanguloArredondado(ctx, x + 10, 200, 110, 34, 4);
    ctx.stroke();

    ctx.font = 'bold 11px Arial';
    ctx.textAlign = 'center';
    ctx.fillStyle = cores.texto;
    ctx.fillText('HARLEM HOSPITAL', x + 65, 221);
}

// prédio universitário com uma porta fechada ao fundo (as barreiras)
function desenharFundoBarreiras(ctx, x) {
    ctx.fillStyle = cores.predio;
    retanguloArredondado(ctx, x, 170, 110, CHAO_Y - 170, 6);

    ctx.fillStyle = cores.portaBarreira;
    retanguloArredondado(ctx, x + 35, 260, 40, CHAO_Y - 260, 4);

    ctx.fillStyle = '#d4af37';
    ctx.beginPath();
    ctx.arc(x + 68, 290, 3, 0, Math.PI * 2);
    ctx.fill();
}

// placa de aviso: "ACESSO RESTRITO" em duas linhas
function desenharPlacaBarreiras(ctx, x) {
    ctx.fillStyle = cores.textoClaro;
    retanguloArredondado(ctx, x + 20, 230, 90, 36, 4);

    ctx.strokeStyle = cores.texto;
    ctx.lineWidth = 2;
    tracarRetanguloArredondado(ctx, x + 20, 230, 90, 36, 4);
    ctx.stroke();

    ctx.font = 'bold 10px Arial';
    ctx.textAlign = 'center';
    ctx.fillStyle = cores.vida;
    ctx.fillText('ACESSO', x + 65, 244);
    ctx.fillText('RESTRITO', x + 65, 258);
}

// estátua abstrata (bloco + coluna), só pra decorar o cenário — nunca uma
// pessoa, porque os obstáculos/elementos da fase 4 são sempre simbólicos
function desenharEstatuaBarreiras(ctx, x) {
    ctx.fillStyle = cores.estatua;
    ctx.fillRect(x + 40, 330, 40, CHAO_Y - 330);
    retanguloArredondado(ctx, x + 50, 270, 20, 60, 3);
}

// banco de praça: assento de madeira com duas pernas escuras
function desenharBancoBarreiras(ctx, x) {
    ctx.fillStyle = cores.bancoPerna;
    ctx.fillRect(x + 25, 320, 8, CHAO_Y - 320);
    ctx.fillRect(x + 97, 320, 8, CHAO_Y - 320);

    ctx.fillStyle = cores.predio;
    ctx.fillRect(x + 20, 318, 90, 10);
}

// prédios europeus: mais altos, escuros e com telhado pontudo
function desenharFundoEuropa(ctx, x) {
    ctx.fillStyle = '#2f3b5c';
    retanguloArredondado(ctx, x, 120, 100, CHAO_Y - 120, 6);

    ctx.beginPath();
    ctx.moveTo(x, 120);
    ctx.lineTo(x + 50, 95);
    ctx.lineTo(x + 100, 120);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = cores.predioJanela;
    retanguloArredondado(ctx, x + 15, 150, 15, 15, 2);
    retanguloArredondado(ctx, x + 50, 150, 15, 15, 2);
    retanguloArredondado(ctx, x + 15, 185, 15, 15, 2);
    retanguloArredondado(ctx, x + 50, 185, 15, 15, 2);
}

// segundo prédio europeu, com telhado reto e uma cornija no lugar do
// telhado pontudo do outro, pra variar a silhueta da rua
function desenharFundoEuropa2(ctx, x) {
    ctx.fillStyle = '#3a4a73';
    retanguloArredondado(ctx, x, 130, 100, CHAO_Y - 130, 6);

    ctx.fillStyle = cores.telhadoEuropa2;
    ctx.fillRect(x - 4, 128, 108, 8);

    ctx.fillStyle = cores.predioJanela;
    retanguloArredondado(ctx, x + 15, 160, 15, 15, 2);
    retanguloArredondado(ctx, x + 50, 160, 15, 15, 2);
    retanguloArredondado(ctx, x + 70, 160, 15, 15, 2);
    retanguloArredondado(ctx, x + 15, 195, 15, 15, 2);
    retanguloArredondado(ctx, x + 50, 195, 15, 15, 2);
    retanguloArredondado(ctx, x + 70, 195, 15, 15, 2);
}

// lampião de rua: poste com uma luz quente no topo e um brilho suave atrás
function desenharLampiaoEuropa(ctx, x) {
    ctx.fillStyle = 'rgba(255, 244, 194, 0.35)';
    ctx.beginPath();
    ctx.arc(x + 73, 210, 20, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = cores.poste;
    ctx.fillRect(x + 70, 220, 6, CHAO_Y - 220);

    ctx.fillStyle = cores.luzPoste;
    ctx.beginPath();
    ctx.arc(x + 73, 212, 11, 0, Math.PI * 2);
    ctx.fill();
}

// clínica moderna: paredes claras, um equipamento redondo e uma cruz médica
function desenharFundoClinica(ctx, x) {
    ctx.fillStyle = cores.clinicaParede;
    retanguloArredondado(ctx, x, 200, 130, CHAO_Y - 200, 4);

    ctx.fillStyle = cores.clinicaDetalhe;
    ctx.beginPath();
    ctx.arc(x + 65, 250, 18, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#e74c3c';
    ctx.fillRect(x + 20, 220, 16, 5);
    ctx.fillRect(x + 25, 215, 5, 16);
}

// estante com instrumentos metálicos alinhados numa prateleira
function desenharEstanteInstrumentosClinica(ctx, x) {
    ctx.fillStyle = cores.clinicaParede;
    retanguloArredondado(ctx, x, 210, 80, CHAO_Y - 210, 4);

    ctx.fillStyle = cores.texto;
    ctx.fillRect(x + 5, 240, 70, 4);

    ctx.fillStyle = cores.metalInstrumento;
    for (var m = 0; m < 4; m++) {
        ctx.fillRect(x + 10 + m * 17, 220, 8, 18);
    }
}

// janela com as esquadrias em cruz, na cor de detalhe da clínica
function desenharJanelaClinica(ctx, x) {
    ctx.fillStyle = cores.clinicaParede;
    retanguloArredondado(ctx, x, 200, 90, CHAO_Y - 200, 4);

    ctx.fillStyle = cores.clinicaDetalhe;
    retanguloArredondado(ctx, x + 15, 215, 60, 60, 4);

    ctx.fillStyle = cores.clinicaParede;
    ctx.fillRect(x + 42, 215, 6, 60);
    ctx.fillRect(x + 15, 242, 60, 6);
}

// versão pequena e simplificada de uma maca, só de decoração ao fundo
function desenharMacaFundoClinica(ctx, x) {
    ctx.fillStyle = cores.clinicaParede;
    retanguloArredondado(ctx, x + 10, 300, 90, CHAO_Y - 300, 4);

    ctx.fillStyle = cores.texto;
    ctx.fillRect(x + 18, CHAO_Y - 6, 8, 6);
    ctx.fillRect(x + 94, CHAO_Y - 6, 8, 6);
}

// -----------------------------------------------------------------------
// Desenha um "sprite" feito de pixels: a grade é uma lista de textos,
// onde cada linha é uma linha de pixels e cada caractere é uma cor da
// paleta. Um ponto '.' quer dizer "não desenha nada ali" (transparente).
// As posições são arredondadas pra não deixar frestas entre os pixels.
// -----------------------------------------------------------------------
function desenharSprite(ctx, grade, paleta, x, y, largura, altura) {
    var linhas = grade.length;
    var colunas = grade[0].length;

    for (var linha = 0; linha < linhas; linha++) {
        var y0 = Math.round((linha / linhas) * altura);
        var y1 = Math.round(((linha + 1) / linhas) * altura);

        for (var coluna = 0; coluna < colunas; coluna++) {
            var caractere = grade[linha][coluna];
            if (caractere === '.') {
                continue;
            }
            var cor = paleta[caractere];
            if (!cor) {
                continue;
            }

            var x0 = Math.round((coluna / colunas) * largura);
            var x1 = Math.round(((coluna + 1) / colunas) * largura);

            ctx.fillStyle = cor;
            ctx.fillRect(x + x0, y + y0, x1 - x0, y1 - y0);
        }
    }
}

// -----------------------------------------------------------------------
// Desenha a Patricia (personagem principal) em pixel art.
// faseIndice: número da fase atual (a partir da fase 1 ela usa jaleco)
// tempoInvencivel: > 0 enquanto ela está invencível (faz ela piscar)
// -----------------------------------------------------------------------
function desenharPersonagem(ctx, patricia, faseIndice, tempoInvencivel) {
    // enquanto invencível, a personagem pisca (alterna visível/invisível)
    if (tempoInvencivel > 0 && Math.floor(tempoInvencivel * 10) % 2 === 0) {
        return;
    }

    // escolhe a pose: pulando, agachada, ou parada/um dos 4 quadros do
    // ciclo de corrida, de acordo com o tempo de animação
    var sprite;
    var altura = PATRICIA_ALTURA;
    var y = patricia.y;
    if (!patricia.noChao) {
        sprite = sprites.patriciaPulo;
    } else if (patricia.agachada) {
        sprite = sprites.patriciaAgachada;
        altura = PATRICIA_ALTURA_AGACHADA;
        // mantém os pés no chão, só o topo do corpo desce (mesma conta
        // de obterHitboxPatricia, em jogo.js)
        y = patricia.y + (PATRICIA_ALTURA - PATRICIA_ALTURA_AGACHADA);
    } else {
        var quadros = [sprites.patriciaCorrida1, sprites.patriciaCorrida2, sprites.patriciaCorrida3, sprites.patriciaCorrida4];
        var indice = Math.floor(patricia.animacaoPerna / (Math.PI / 2)) % quadros.length;
        sprite = quadros[indice];
    }

    // a cor da roupa muda a partir da fase 2 (jaleco branco)
    paletaPatricia.r = faseIndice >= 1 ? cores.jaleco : cores.roupaFase1;

    desenharSprite(ctx, sprite.grade, sprite.paleta, patricia.x, y, PATRICIA_LARGURA, altura);
}

// -----------------------------------------------------------------------
// Desenha um obstáculo, usando o sprite de pixel art guardado em
// dados.js (a chave é o mesmo texto usado em obstaculo.tipo).
// -----------------------------------------------------------------------
function desenharObstaculo(ctx, obstaculo) {
    var sprite = sprites[obstaculo.tipo];
    if (!sprite) {
        return;
    }
    desenharSprite(ctx, sprite.grade, sprite.paleta, obstaculo.x, obstaculo.y, obstaculo.largura, obstaculo.altura);
}

// -----------------------------------------------------------------------
// Desenha um coletável, usando o sprite de pixel art correspondente.
// -----------------------------------------------------------------------
function desenharColetavel(ctx, coletavel) {
    var sprite;
    switch (coletavel.tipo) {
        case 'estrela': sprite = sprites.estrela; break;
        case 'livro': sprite = sprites.livro; break;
        case 'anotacao': sprite = sprites.livro; break; // mesmo desenho do livro
        case 'oculos': sprite = sprites.oculos; break;
        default: sprite = sprites.coletavelPadrao;
    }
    desenharSprite(ctx, sprite.grade, sprite.paleta, coletavel.x, coletavel.y, coletavel.largura, coletavel.altura);
}

// -----------------------------------------------------------------------
// Desenha o item do marco (a mesma medalha em todas as fases)
// -----------------------------------------------------------------------
function desenharItemMarco(ctx, item) {
    var sprite = sprites.itemMarco;
    desenharSprite(ctx, sprite.grade, sprite.paleta, item.x, item.y, item.largura, item.altura);

    // escreve "CHEGADA" acima da medalha, pra avisar que é pra pular NELA
    // (pra pegar), e não pular por cima dela
    var centroX = item.x + item.largura / 2;
    var textoY = item.y - 10;

    ctx.font = 'bold 14px Arial';
    ctx.textAlign = 'center';

    ctx.strokeStyle = cores.texto; // contorno escuro, pra ler em qualquer fundo
    ctx.lineWidth = 3;
    ctx.strokeText('CHEGADA', centroX, textoY);

    ctx.fillStyle = cores.destaque;
    ctx.fillText('CHEGADA', centroX, textoY);
}

// -----------------------------------------------------------------------
// Desenha um paciente da fase 5 (com os olhos embaçados ou curados)
// -----------------------------------------------------------------------
function desenharPaciente(ctx, paciente) {
    var sprite = paciente.curado ? sprites.pacienteCurado : sprites.pacienteEmbacado;
    desenharSprite(ctx, sprite.grade, sprite.paleta, paciente.x, paciente.y, paciente.largura, paciente.altura);
}

// -----------------------------------------------------------------------
// Desenha um painel de dados (fase 3) — o mesmo desenho, registrado ou não
// -----------------------------------------------------------------------
function desenharPainel(ctx, painel) {
    var sprite = painel.registrado ? sprites.painelRegistrado : sprites.painel;
    desenharSprite(ctx, sprite.grade, sprite.paleta, painel.x, painel.y, painel.largura, painel.altura);
}

// -----------------------------------------------------------------------
// Desenha o feixe de laser (fase 5), com um brilho ao redor do núcleo
// -----------------------------------------------------------------------
function desenharLaser(ctx, laser) {
    // brilho externo (mais fraco e um pouco maior que o feixe)
    ctx.fillStyle = 'rgba(255, 59, 59, 0.4)';
    ctx.fillRect(laser.x - 2, laser.y - 3, laser.largura + 4, laser.altura + 6);

    // núcleo do feixe
    ctx.fillStyle = cores.laser;
    ctx.fillRect(laser.x, laser.y, laser.largura, laser.altura);

    // linha clara no meio, para parecer mais intenso
    ctx.fillStyle = '#fff2b0';
    ctx.fillRect(laser.x, laser.y + laser.altura / 2 - 1, laser.largura, 2);
}

// -----------------------------------------------------------------------
// Desenha um "flash" branco por cima de tudo (usado na transição da fase 4)
// opacidade vai de 0 (transparente) a 1 (branco total)
// -----------------------------------------------------------------------
function desenharFlashTransicao(ctx, opacidade) {
    ctx.fillStyle = 'rgba(255, 255, 255, ' + opacidade + ')';
    ctx.fillRect(0, 0, LARGURA_JOGO, ALTURA_JOGO);
}
