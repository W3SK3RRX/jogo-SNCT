// =====================================================================
// dados.js
// -----------------------------------------------------------------------
// Este arquivo só guarda DADOS: cores, fases, textos dos cartões e
// perguntas bônus. Não tem lógica de jogo aqui, só variáveis.
// Se quiser mudar um texto, uma cor ou o tempo de uma fase, é aqui
// que se mexe.
// =====================================================================

// Paleta de cores provisória. Quando chegarem as cores do site do
// grupo, é só trocar os valores aqui que o jogo inteiro muda.
var cores = {
    // cores do céu de cada fase
    ceuHarlem: '#f3a35b',
    ceuEscola: '#8fc6e8',
    ceuHospital: '#e8e8f0',
    ceuBarreiras: '#6b7fbf',
    ceuEuropa: '#3f4f7a',
    ceuClinica: '#dff1f5',

    // cores de chão e construções
    chaoDistante: '#9a7a5c',
    chaoPerto: '#5c4330',
    predio: '#8a6a4f',
    predioJanela: '#f3d98b',
    paredeHospital: '#ffffff',
    paredeHospital2: '#cfd8e8',
    portaBarreira: '#5a3b2b',
    clinicaParede: '#ffffff',
    clinicaDetalhe: '#8ad4e0',
    arvoreFolhas: '#3f7d4a',
    poste: '#444444',
    luzPoste: '#fff4c2',
    bancaToldo: '#d35400',
    quadroNegro: '#1b2e1b',
    universidadeColuna: '#f5f0e1',
    estatua: '#9a9a9a',
    bancoPerna: '#2c2c2c',
    telhadoEuropa2: '#2a3658',
    metalInstrumento: '#c7d3da',

    // personagem
    pele: '#6b4226',
    cabelo: '#1a1a1a',
    roupaFase1: '#c0392b',
    jaleco: '#ffffff',
    calca: '#2c3e63',

    // interface
    texto: '#222222',
    textoClaro: '#ffffff',
    destaque: '#ffcc00',
    vida: '#e74c3c',
    vidaVazia: '#555555',
    botao: '#2d6cdf',
    obstaculo: '#8b3a3a',
    coletavel: '#ffd93d',
    itemMarco: '#2ecc71',
    paciente: '#d9a066',
    olhoEmbacado: '#b5b5b5',
    olhoCurado: '#ffffff',
    laser: '#ff3b3b'
};

// =========================================================================
// SPRITES EM PIXEL ART
// -------------------------------------------------------------------------
// Cada sprite é desenhado como uma "grade de pixels": uma lista de textos,
// onde cada linha do texto é uma linha de pixels e cada caractere é uma
// cor. O caractere '.' quer dizer "não pinta nada aqui" (fica transparente).
// A "paleta" diz qual cor de verdade (do objeto `cores`) cada caractere usa.
// Quem lê essa grade e desenha de verdade é a função desenharSprite(),
// que está em desenho.js.
// =========================================================================

// paleta da Patricia (o caractere 'r', a cor da roupa, é escolhido na
// hora de desenhar, porque muda conforme a fase — veja desenharPersonagem)
// 'n' é o contorno escuro que dá acabamento em todos os sprites
var paletaPatricia = {
    c: cores.cabelo,
    p: cores.pele,
    o: cores.texto,
    k: cores.calca,
    n: cores.texto
};

var sprites = {
    // --------- Patricia: corrida com 4 quadros (em vez de só 2), pra
    // parecer uma passada de verdade (perna esticando pra frente e pra
    // trás) em vez de uma "escalada". O corpo de cima (cabeça e tronco)
    // é sempre igual e sempre inclinado pra frente; só pernas e braços
    // mudam de quadro pra quadro. Ordem do ciclo: 1 -> 2 -> 3 -> 4 -> 1 ---------
    patriciaCorrida1: {
        // perna da frente em contato com o chão, perna de trás arrastando
        paleta: paletaPatricia,
        grade: [
            ".......nn.ncccn...",
            "......nccncccccn..",
            ".....ncccccccccpn.",
            ".....ncccccccccppn",
            ".....nccccpcccpppn",
            "......nccpppppoppn",
            ".......npppppppppn",
            ".......npppppppppn",
            "......nrpppprpppn.",
            "......nrpppprrrn..",
            "......nrppprrrrn..",
            ".......nrrrrrrrn..",
            "......nrrrrrrrn...",
            "......nrrrrrppn...",
            "......nrrrrppppn..",
            "......nrrrrppppn..",
            ".....nrrrrrrppn...",
            ".....nrkkkkkkn....",
            ".....nkkkkkkkkn...",
            ".....nkkkkkkkkn...",
            "....nkkkknnkkkkn..",
            "....nkkkknnkkkkkn.",
            "...nkkkkn..nkkkkn.",
            "...nkkkkn...nkkkkn",
            "..nkkkkn....nkkkkn",
            ".nkkkkkn.....nkkkk",
            ".nkkkkn......nkkkk",
            "..nkkn........nkkk",
            "...nn.........nkkk",
            "...............nkk"
        ]
    },
    patriciaCorrida2: {
        // perna da frente vira apoio (esticada), a outra passa dobrada por baixo
        paleta: paletaPatricia,
        grade: [
            ".......nn.ncccn...",
            "......nccncccccn..",
            ".....ncccccccccpn.",
            ".....ncccccccccppn",
            ".....nccccpcccpppn",
            "......nccpppppoppn",
            ".......npppppppppn",
            ".......npppppppppn",
            "......nrrrppppppn.",
            "......nrrrrrrrrn..",
            "......nrrrrrrrrn..",
            "......nrrrrrrrrn..",
            "......nrppppprrn..",
            "......nrppppppn...",
            "......nrppppppn...",
            "......nrpppppn....",
            ".....nrrrrrrrn....",
            ".....nrkkkkkkn....",
            ".....nrkkkkkkn....",
            ".....nkkkkkkkn....",
            ".....nkkknkkkn....",
            "....nkkkknkkkn....",
            "....nkkkknkkkn....",
            "...nkkkknnkkkn....",
            "...nkkkknnkkkn....",
            "...nkkkknnkkkn....",
            "....nnnn.nkkkn....",
            "........nkkkkkn...",
            ".........nkkkn....",
            "..........nkn....."
        ]
    },
    patriciaCorrida3: {
        // perna de trás agora em contato à frente, a outra arrastando (espelho do 1)
        paleta: paletaPatricia,
        grade: [
            ".......nn.ncccn...",
            "......nccncccccn..",
            ".....ncccccccccpn.",
            ".....ncccccccccppn",
            ".....nccccpcccpppn",
            "......nccpppppoppn",
            ".......npppppppppn",
            "....nnnnpppppppppn",
            "...nppprrpppppppn.",
            "...nppprrrrrrrrn..",
            "...nppprrrrrrrrrn.",
            "....nnnnrrrrrrrrn.",
            "......nrrrrrrrrrrn",
            "......nrrrrrrrrrrr",
            "......nrrrrrrnnrrp",
            "......nrrrrrrnnrpp",
            ".....nrrrrrrrn.npp",
            ".....nrkkkkkkn..np",
            ".....nrkkkkkkn...n",
            "......nkkkkkkn....",
            ".......nkkkkn.....",
            ".......nkkkkkn....",
            "......nkkkkkkn....",
            "......nkkkkkkkn...",
            ".....nkkkkkkkkn...",
            "....nkkkkknkkkkn..",
            "....nkkkknnkkkkkn.",
            ".....nkkn..nkkkkn.",
            "......nn...nkkkkn.",
            "............nkkn.."
        ]
    },
    patriciaCorrida4: {
        // perna de trás é apoio, a outra passa dobrada (espelho do 2)
        paleta: paletaPatricia,
        grade: [
            ".......nn.ncccn...",
            "......nccncccccn..",
            ".....ncccccccccpn.",
            ".....ncccccccccppn",
            ".....nccccpcccpppn",
            "......nccpppppoppn",
            ".......npppppppppn",
            ".......npppppppppn",
            "......nrrrppppppn.",
            "......nrrrrrrrrn..",
            "......nrrrrrrrrn..",
            "......nrrrrrrrrn..",
            "......nrppppprrn..",
            "......nrppppppn...",
            "......nrppppppn...",
            "......nrpppppn....",
            ".....nrrrrrrrn....",
            ".....nrkkkkkkn....",
            ".....nrkkkkkkn....",
            "......nkkkkkkn....",
            "......nkkkkkn.....",
            "......nkkkkkn.....",
            "......nkkkkkn.....",
            "......nkkkkn......",
            "......nkkkkn......",
            "......nkkkkn......",
            "......nkkkn.......",
            ".....nkkkkkn......",
            "......nkkkn.......",
            ".......nkn........"
        ]
    },
    patriciaPulo: {
        paleta: paletaPatricia,
        grade: [
            ".......ncccn......",
            "...nnnncccccn.....",
            "..ncccccccccpn....",
            "..ncccccccccppn...",
            "nnnccccpcccpppn.nn",
            "ppnnnppopppoppnnpp",
            "pppnnpppppppppnppp",
            "ppprnppppppppprppp",
            "pprrrnppppppprrrpp",
            "nnrrrrrrrrrrrrrrnn",
            "..nrrrrrrrrrrrrn..",
            "...nrrrrrrrrrrn...",
            "....nrrrrrrrrn....",
            "....nrrrrrrrrn....",
            ".....nrrrrrrn.....",
            ".....nrrrrrrn.....",
            ".....nrrrrrrn.....",
            ".....nkkkkkkn.....",
            ".....nkkkkkkn.....",
            "....nkkkkkkkkn....",
            "....nkkkkkkkkn....",
            "...nkkkknnkkkkn...",
            "...nkkkknnkkkkn...",
            "..nkkkkn..nkkkkn..",
            "..nkkkkn..nkkkkn..",
            "..nkkkkn..nkkkkn..",
            "...nnnn....nnnn...",
            "..................",
            "..................",
            ".................."
        ]
    },
    // pose agachada (fase 2): corpo curvado pra frente, mais baixa que as
    // outras poses — por isso a grade é mais larga que alta
    patriciaAgachada: {
        paleta: paletaPatricia,
        grade: [
            "...nccccn......",
            "..ncccccccn....",
            "..ncpppppcn....",
            "...npppppn.....",
            "..nrrrrrrrrn...",
            ".nrrrrrrrrrrn..",
            "nrrrrrrrrrrrrn.",
            "nrrrkkkkkrrrrn.",
            ".nkkkkkkkkkkn..",
            "..nkkkk.kkkkn..",
            "...nnnn..nnnn.."
        ]
    },

    // --------- obstáculos (as chaves são iguais ao `tipo` usado em fases) ---------
    hidrante: {
        paleta: { 1: cores.obstaculo, 2: cores.texto, n: cores.texto },
        grade: [
            "..n2222n..",
            ".n122221n.",
            ".n111111n.",
            "n11111111n",
            ".n111111n.",
            ".n111111n.",
            "nn111111nn",
            "1111111111",
            "1111111111",
            "1111111111",
            "nn122221nn",
            ".n122221n.",
            ".n111111n.",
            ".n111111n.",
            ".n111111n.",
            ".n111111n.",
            "..nnnnnn..",
            ".........."
        ]
    },
    caixa: {
        paleta: { 1: cores.obstaculo, 3: cores.texto, 4: cores.destaque, n: cores.texto },
        grade: [
            ".nnnnnnnnnnn.",
            "n44443344444n",
            "n44443344444n",
            "n44443344444n",
            "n11113311111n",
            "n33333333333n",
            "n33333333333n",
            "n11113311111n",
            "n11113311111n",
            "n11113311111n",
            "n11113311111n",
            "n11113311111n",
            ".nnnnnnnnnnn."
        ]
    },
    pilha_provas: {
        paleta: { 4: cores.textoClaro, 3: cores.texto, n: cores.texto },
        grade: [
            "444444444444n.",
            "444444444444n.",
            "4444444444444n",
            "4444444444444n",
            "4333333333334n",
            "4444444444444n",
            "4444444444444n",
            "4444444444444n",
            "4333333333334n",
            "4444444444444n",
            "4444444444444n",
            "4333333333334n",
            "4444444444444n",
            "n444444444444n",
            "n444444444444n"
        ]
    },
    relogio: {
        paleta: { 1: cores.obstaculo, 4: cores.textoClaro, 3: cores.texto, n: cores.texto },
        grade: [
            "....nnnn....",
            "..nn1111nn..",
            ".n11111111n.",
            "n1114444111n",
            "n1144434411n",
            "114444344411",
            "114444344411",
            "114444333411",
            "114444444411",
            "n1144444411n",
            "n1114444111n",
            ".n11111111n.",
            "..nn1111nn..",
            "....n33n...."
        ]
    },
    // aviso suspenso (fase 2): fica no ar, pendurado — só passa por baixo
    // agachando; em pé ou pulando bate nele
    aviso_suspenso: {
        paleta: { 1: cores.destaque, 2: cores.texto, n: cores.texto },
        grade: [
            "...n......n...",
            "...n......n...",
            "n............n",
            "n1111111111n..",
            "n1221111221n..",
            "n1111221111n..",
            "n1221111221n..",
            "n1111111111n..",
            ".nnnnnnnnnn..."
        ]
    },
    maca: {
        paleta: { 4: cores.textoClaro, 1: cores.obstaculo, 3: cores.texto, n: cores.texto },
        grade: [
            ".nnnnnnnnnnnnnnnnn.",
            "n33333333333333333n",
            "n33333333333333333n",
            "n44444444444444444n",
            "n44444444444444444n",
            "1444444444444444441",
            "1111111111111111111",
            "1111111111111111111",
            "1111111111111111111",
            "1111111111111111111",
            "1111111111111111111",
            "1133311111111113331",
            "n33333nnnnnnnn33333",
            "n33333n......n33333",
            "n33333n......n33333"
        ]
    },
    carrinho: {
        paleta: { 1: cores.obstaculo, 3: cores.texto, n: cores.texto },
        grade: [
            "............nn.",
            "...........n11n",
            "...........n11n",
            "nnnnnnnnnnnn11n",
            "111111111111111",
            "111111111111111",
            "133333333333331",
            "111111111111111",
            "111111111111111",
            "111111111111111",
            "111111111111111",
            "113331111133311",
            "n33333nnn33333n",
            "n33333n.n33333n",
            "n33333n.n33333n",
            ".n333n...n333n."
        ]
    },
    porta: {
        paleta: { 1: cores.obstaculo, 3: cores.texto, 2: cores.destaque, n: cores.texto },
        grade: [
            "n1111111111111n",
            "n1111111111111n",
            "n1133333333311n",
            "n1131111111311n",
            "n1131111111311n",
            "n1131111111311n",
            "n1131111111311n",
            "n1131111111311n",
            "n1131111111311n",
            "n1131111111311n",
            "n1131111111311n",
            "n1131111111311n",
            "n1131111112311n",
            "n1133333322211n",
            "n1131111122211n",
            "n1131111112311n",
            "n1131111111311n",
            "n1131111111311n",
            "n1131111111311n",
            "n1131111111311n",
            "n1131111111311n",
            "n1131111111311n",
            "n1131111111311n",
            "n1131111111311n",
            "n1133333333311n",
            "n1111111111111n",
            "n1111111111111n"
        ]
    },
    cadeado: {
        paleta: { 1: cores.obstaculo, 3: cores.texto, n: cores.texto },
        grade: [
            ".....nnn....",
            "....n111n...",
            "...n11111n..",
            "..n11nnn11n.",
            ".nn11nnn11n.",
            "n1111111111n",
            "n1111111111n",
            "n1111111111n",
            "n1111333111n",
            "n1111333111n",
            "n1111333111n",
            "n1111111111n",
            "n1111111111n"
        ]
    },
    placa: {
        paleta: { 4: cores.textoClaro, 2: cores.vida, n: cores.texto },
        grade: [
            ".nnnnnnnnnnnnnnnnn.",
            "n44444444444444444n",
            "n44444422222444444n",
            "n44444422222244444n",
            "n44444222244224444n",
            "n44444244224424444n",
            "n44442244422422444n",
            "n44444244442224444n",
            "n44444224444224444n",
            "n44444422222244444n",
            "n44444442222444444n",
            ".nnnnnnnnnnnnnnnnn."
        ]
    },
    equipamento: {
        paleta: { 1: cores.obstaculo, 2: cores.clinicaDetalhe, 3: cores.texto, n: cores.texto },
        grade: [
            ".nnnnnnnnnnnnn.",
            "n1111111111111n",
            "n1111111111111n",
            "n1122222232211n",
            "n1122322232211n",
            "n1123232322211n",
            "n1132232322211n",
            "n1122223222211n",
            "n1122222222211n",
            "n1122222222211n",
            "n1111111111111n",
            "n1111111111111n",
            "n1133313331111n",
            "n1133313331111n",
            "n1111111111111n",
            "n1111111111111n",
            "n1111111111111n",
            "n1111111111111n",
            ".nnnnnnnnnnnnn."
        ]
    },

    // --------- coletáveis ---------
    estrela: {
        paleta: { 1: cores.coletavel, n: cores.texto },
        grade: [
            "....n1n...",
            "....n1n...",
            ".nnn1n1nnn",
            "n111111111",
            ".n1111111n",
            "..n11111n.",
            "..n11111n.",
            "..n1111n1n",
            ".n111n111n",
            ".n1nn.nn1n"
        ]
    },
    livro: {
        // usado também pelo coletável "anotacao" (mesmo desenho)
        paleta: { 1: cores.coletavel, 2: cores.destaque, 3: cores.texto, n: cores.texto },
        grade: [
            ".nnnnnnnn.",
            "n11122111n",
            "n11122111n",
            "n13332333n",
            "n11122111n",
            "n11122111n",
            "n13332333n",
            "n11122111n",
            "n11122111n",
            ".nnnnnnnn."
        ]
    },
    oculos: {
        paleta: { 1: cores.coletavel, 2: cores.textoClaro, n: cores.texto },
        grade: [
            "..............",
            "..............",
            ".nnnnn..nnnnn.",
            "n11111nn11111n",
            "1122n111122n11",
            "n1nnn1111nnn1n",
            "n1nnn1nn1nnn1n",
            "n11111nn11111n",
            ".nnnnn..nnnnn.",
            ".............."
        ]
    },
    // prancheta de dados (fase 3): não é coletável automático, precisa
    // registrar apertando o botão de ação perto dela
    painel: {
        paleta: { 3: cores.texto, 4: cores.textoClaro, 2: cores.destaque, n: cores.texto },
        grade: [
            "..n3333n....",
            ".n333333n...",
            "n44444444n..",
            "n42222224n..",
            "n44444444n..",
            "n42222224n..",
            "n44444444n..",
            "n42222224n..",
            "n44444444n..",
            "n44444444n..",
            ".nnnnnnnn..."
        ]
    },
    // mesmo painel, mas com as linhas de dados em verde: mostra que foi
    // registrado (feedback visual pro jogador, não só o número no HUD)
    painelRegistrado: {
        paleta: { 3: cores.texto, 4: cores.textoClaro, 2: cores.itemMarco, n: cores.texto },
        grade: [
            "..n3333n....",
            ".n333333n...",
            "n44444444n..",
            "n42222224n..",
            "n44444444n..",
            "n42222224n..",
            "n44444444n..",
            "n42222224n..",
            "n44444444n..",
            "n44444444n..",
            ".nnnnnnnn..."
        ]
    },
    coletavelPadrao: {
        paleta: { 1: cores.coletavel, n: cores.texto },
        grade: [
            "..nn111nn.",
            ".n1111111n",
            "n111111111",
            "n111111111",
            "1111111111",
            "1111111111",
            "1111111111",
            "n111111111",
            "n111111111",
            ".n1111111n"
        ]
    },

    // --------- item do marco (medalha com fita, mesma em todas as fases) ---------
    itemMarco: {
        paleta: { 2: cores.itemMarco, 1: cores.destaque, 3: cores.textoClaro, n: cores.texto },
        grade: [
            "....n33n..n33n....",
            "....n33n..n33n....",
            "....n33n..n33n....",
            "....n33n..n33n....",
            "....n33222223n....",
            ".......nnnn.......",
            ".....nn2222nn.....",
            "...nn22222222nn...",
            "..nn2222222222nn..",
            "..n222211112222n..",
            ".n22221111112222n.",
            ".n22211111111222n.",
            ".n22211111111222n.",
            ".n22111111111122n.",
            ".n22211111111222n.",
            ".n22211111111222n.",
            ".n22221111112222n.",
            "..n222211112222n..",
            "..nn2222222222nn..",
            "...nn22222222nn...",
            ".....nn2222nn.....",
            ".......nnnn......."
        ]
    },

    // --------- paciente da fase 5 ---------
    pacienteEmbacado: {
        paleta: { 5: cores.pele, 7: cores.olhoEmbacado, 1: cores.paciente, n: cores.texto },
        grade: [
            "...nn555nn..",
            "..n5555555n.",
            "..n5775775n.",
            ".n577777775n",
            ".n577777775n",
            ".n577777775n",
            "..n5555555n.",
            "..n5555555n.",
            ".n11155511n.",
            ".n111111111n",
            "n11111111111",
            "n11111111111",
            "111111111111",
            "111111111111",
            "1111111111n1",
            "1111111111n1",
            "1n11111111nn",
            "nn11111111n.",
            ".n11111111n.",
            ".n11111111n.",
            ".n11111111n.",
            ".n11111111n.",
            ".n11111111n.",
            "..nnnnnnnn.."
        ]
    },
    pacienteCurado: {
        paleta: { 5: cores.pele, 6: cores.olhoCurado, 3: cores.texto, 1: cores.paciente, n: cores.texto },
        grade: [
            "...nn555nn..",
            "..n5555555n.",
            "..n5555555n.",
            ".n555555555n",
            ".n556555565n",
            ".n555555555n",
            "..n5333335n.",
            "..n5555555n.",
            ".n11155511n.",
            ".n111111111n",
            "n11111111111",
            "n11111111111",
            "111111111111",
            "111111111111",
            "1111111111n1",
            "1111111111n1",
            "1n11111111nn",
            "nn11111111n.",
            ".n11111111n.",
            ".n11111111n.",
            ".n11111111n.",
            ".n11111111n.",
            ".n11111111n.",
            "..nnnnnnnn.."
        ]
    }
};

// porta alta (fase 4): só passa com o pulo carregado; reaproveita o
// mesmo desenho da porta normal — desenharSprite estica a grade pro
// tamanho que for pedido, então só muda o tamanho (em jogo.js), não o desenho
sprites.porta_alta = sprites.porta;

// -----------------------------------------------------------------------
// Lista das 5 fases do jogo. Cada fase tem:
// - duracao: quantos segundos de corrida até o item do marco aparecer
// - velocidade: velocidade de rolagem da fase (pixels por segundo)
// - tipoCenario: usado em desenho.js para saber o que desenhar no fundo
// - coletavel: item pequeno que dá pontos (null na fase 5)
// - obstaculos: lista de tipos de obstáculo que podem aparecer
// - itemMarco: o item grande que aparece no fim da fase
// - cartao: textos mostrados na tela de conquista
// - perguntas: perguntas bônus da fase
// -----------------------------------------------------------------------
var fases = [

    // ---------------- FASE 1 ----------------
    {
        nome: 'Infância no Harlem',
        periodo: 'Nova York, anos 1950',
        tipoCenario: 'harlem',
        duracao: 35,
        velocidade: 315,
        temLaser: false,
        temAgachar: false,
        temRegistro: false,
        temPuloCarregado: false,
        dica: 'Aperte ESPAÇO ou toque na tela para pular',
        coletavel: { tipo: 'estrela', pontos: 10 },
        obstaculos: ['hidrante', 'caixa'],
        itemMarco: { tipo: 'kit_quimica', nome: 'Kit de química' },
        cartao: {
            titulo: 'Kit de química',
            ano: '1942',
            texto: 'Patricia nasceu no Harlem, em Nova York. O pai ensinava astronomia e falava de outras culturas; a mãe, que trabalhava como doméstica e guardava dinheiro para os estudos dos filhos, deu a ela um kit de química. Ali começou a paixão pela ciência.'
        },
        perguntas: [
            {
                pergunta: 'Em que bairro de Nova York Patricia nasceu?',
                opcoes: ['Harlem', 'Brooklyn', 'Manhattan'],
                certa: 0,
                explicacao: 'Patricia nasceu no Harlem, em Nova York, em 1942.'
            },
            {
                pergunta: 'Que presente da mãe despertou o interesse dela pela ciência?',
                opcoes: ['Um kit de química', 'Um telescópio', 'Um microscópio'],
                certa: 0,
                explicacao: 'A mãe deu a ela um kit de química quando ela era criança.'
            }
        ]
    },

    // ---------------- FASE 2 ----------------
    {
        nome: 'A jovem pesquisadora',
        periodo: '1959 – 1968',
        tipoCenario: 'escola',
        duracao: 40,
        velocidade: 355,
        temLaser: false,
        temAgachar: true,
        temRegistro: false,
        temPuloCarregado: false,
        dica: 'Segure o botão de AGACHAR (ou ↓ / S) para passar por baixo dos avisos suspensos',
        coletavel: { tipo: 'livro', pontos: 10 },
        obstaculos: ['pilha_provas', 'relogio', 'aviso_suspenso'],
        itemMarco: { tipo: 'diploma', nome: 'Diploma de Medicina' },
        cartao: {
            titulo: 'Diploma de Medicina',
            ano: '1968',
            texto: 'Aos 16 anos, Patricia participou de um programa de pesquisa sobre câncer e suas descobertas foram apresentadas num congresso científico. Terminou o ensino médio em só dois anos e se formou em Medicina pela Howard University em 1968.'
        },
        perguntas: [
            {
                pergunta: 'Sobre que doença foi a pesquisa que Patricia fez aos 16 anos?',
                opcoes: ['Câncer', 'Diabetes', 'Catarata'],
                certa: 0,
                explicacao: 'Aos 16 anos ela pesquisou sobre câncer.'
            },
            {
                pergunta: 'Em quanto tempo ela terminou o ensino médio?',
                opcoes: ['2 anos', '3 anos', '4 anos'],
                certa: 0,
                explicacao: 'Patricia terminou o ensino médio em apenas 2 anos.'
            }
        ]
    },

    // ---------------- FASE 3 ----------------
    {
        nome: 'Harlem Hospital',
        periodo: '1968 – 1973',
        tipoCenario: 'hospital',
        duracao: 40,
        velocidade: 370,
        temLaser: false,
        temAgachar: false,
        temRegistro: true,
        temPuloCarregado: false,
        dica: 'Aperte REGISTRAR (ou X / Enter) perto de um painel para registrar o dado',
        painel: { tipo: 'painel_dados', pontos: 20 },
        coletavel: { tipo: 'oculos', pontos: 10 },
        obstaculos: ['maca', 'carrinho'],
        itemMarco: { tipo: 'prancheta', nome: 'Prancheta com os dados' },
        cartao: {
            titulo: 'Prancheta com os dados',
            ano: '1970',
            texto: 'Trabalhando no Harlem Hospital, Patricia percebeu que metade dos pacientes da clínica de olhos era cega ou tinha problemas de visão, muito mais do que em outro hospital da mesma cidade. Ela entendeu que a falta de acesso a cuidados causava cegueira que podia ser evitada e passou a lutar por isso.'
        },
        perguntas: [
            {
                pergunta: 'O que Patricia percebeu no Harlem Hospital?',
                opcoes: ['Muitos pacientes eram cegos ou tinham problemas de visão', 'O hospital não tinha médicos', 'Os pacientes não queriam ser atendidos'],
                certa: 0,
                explicacao: 'Metade dos pacientes da clínica de olhos era cega ou tinha problemas de visão.'
            },
            {
                pergunta: 'Qual era a principal causa do problema que ela percebeu?',
                opcoes: ['Falta de acesso a cuidados com os olhos', 'Uso de celular', 'Falta de óculos escuros'],
                certa: 0,
                explicacao: 'A falta de acesso a cuidados com os olhos causava cegueira evitável.'
            }
        ]
    },

    // ---------------- FASE 4 ----------------
    {
        nome: 'As barreiras',
        periodo: 'Anos 1970 – 1980',
        tipoCenario: 'barreiras',
        duracao: 45,
        velocidade: 405,
        temLaser: false,
        temAgachar: false,
        temRegistro: false,
        temPuloCarregado: true,
        dica: 'Segure o botão de PULAR mais tempo para pular mais alto e vencer barreiras altas',
        coletavel: { tipo: 'anotacao', pontos: 10 },
        obstaculos: ['porta', 'cadeado', 'placa', 'porta_alta'],
        itemMarco: { tipo: 'feixe_laser', nome: 'Feixe de laser' },
        transicao: {
            fracao: 0.5,
            aviso: 'Rumo à Europa!',
            novoCenario: 'europa'
        },
        cartao: {
            titulo: 'Feixe de laser',
            ano: '1980',
            texto: 'Patricia foi a primeira mulher professora do Jules Stein Eye Institute, da UCLA, e a primeira mulher a chefiar um programa de residência em oftalmologia nos EUA. Mesmo assim, enfrentou preconceito: foi excluída de cirurgias e teve laboratório negado. Ela não desistiu e levou sua pesquisa com laser para a Europa.'
        },
        perguntas: [
            {
                pergunta: 'Patricia foi a primeira mulher a chefiar o quê nos EUA?',
                opcoes: ['Um programa de residência em oftalmologia', 'Um hospital', 'Uma universidade'],
                certa: 0,
                explicacao: 'Ela foi a primeira mulher a chefiar um programa de residência em oftalmologia.'
            },
            {
                pergunta: 'O que ela fez quando enfrentou barreiras para pesquisar?',
                opcoes: ['Levou a pesquisa para a Europa', 'Desistiu da medicina', 'Mudou de profissão'],
                certa: 0,
                explicacao: 'Ela levou sua pesquisa com laser para a Europa.'
            }
        ]
    },

    // ---------------- FASE 5 ----------------
    {
        nome: 'Laserphaco',
        periodo: '1981 – 1988',
        tipoCenario: 'clinica',
        duracao: 60,
        velocidade: 360,
        temLaser: true,
        temAgachar: false,
        temRegistro: false,
        temPuloCarregado: false,
        coletavel: null,
        obstaculos: ['equipamento'],
        itemMarco: { tipo: 'patente', nome: 'Patente de 1988' },
        cartao: {
            titulo: 'Patente de 1988',
            ano: '1988',
            texto: 'Patricia inventou a sonda Laserphaco, que usa laser para remover a catarata de forma mais precisa e menos dolorosa. Em 1988 recebeu a patente e se tornou a primeira mulher negra médica a patentear uma invenção médica nos EUA. Com seu trabalho, devolveu a visão a pessoas que estavam cegas havia mais de 30 anos.'
        },
        perguntas: [
            {
                pergunta: 'Que doença a Laserphaco ajuda a tratar?',
                opcoes: ['Catarata', 'Miopia', 'Glaucoma'],
                certa: 0,
                explicacao: 'A Laserphaco remove a catarata com laser.'
            },
            {
                pergunta: 'Em que ano Patricia recebeu a patente da Laserphaco?',
                opcoes: ['1988', '1968', '2000'],
                certa: 0,
                explicacao: 'A patente foi recebida em 1988.'
            },
            {
                pergunta: 'Que instituto Patricia ajudou a fundar?',
                opcoes: ['Instituto Americano para a Prevenção da Cegueira', 'Instituto do Câncer', 'Instituto de Óculos para Todos'],
                certa: 0,
                explicacao: 'Ela ajudou a fundar o Instituto Americano para a Prevenção da Cegueira.'
            }
        ]
    }
];

// Texto e dados da tela final (quando o jogador vence o jogo)
var textoFinal = {
    mensagem: 'A visão é um direito humano básico.',
    resumo: 'Patricia Era Bath (1942–2019) foi uma oftalmologista e inventora norte-americana. Criou a sonda Laserphaco para cirurgia de catarata a laser, lutou contra o preconceito racial e de gênero na medicina e dedicou a vida a levar cuidado com os olhos a quem não tinha acesso a ele.'
};

// Créditos do grupo (preencher com os dados reais antes da apresentação)
var creditos = {
    integrantes: [
        'Nícollas Daniel Alves de Sousa',
        'Maria Vitória Pereira Duarte',
        'Fabrício Duarte Guimarães',
        'Jaime Francisco Magalhães de Carvalho',
        'Nadson Ryan de Sousa Nascimento'
    ],
    escola: 'Instituto Federal de Educação, Ciência e Tecnologia do Piauí - Campus Floriano',
    evento: 'SNCT 2026 — Semana Nacional de Ciência e Tecnologia',
    fontes: [
        'Changing the Face of Medicine — National Library of Medicine (NIH)',
        'National Inventors Hall of Fame — Patricia Bath',
        'American Academy of Ophthalmology — biografia de Patricia Bath'
    ]
};
