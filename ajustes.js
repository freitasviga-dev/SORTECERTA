/* ============================================================
   AJUSTES DO PARQUE SORTE CERTA
   Este é o único arquivo que você precisa editar para mudar o
   funcionamento do parque. Depois de alterar, suba só este arquivo
   no GitHub. Os números abaixo aparecem na tela dos jogadores.
   ============================================================ */
window.AJUSTES = {

  nomeSite: "Parque Sorte Certa",

  /* Suporte por WhatsApp (só atendimento, o site não recebe pagamentos).
     Número com DDI e DDD, sem espaços. Deixe "" para esconder o botão. */
  whatsapp: "5583996469538",
  mensagemWhatsapp: "Olá! Preciso de ajuda no Parque Sorte Certa.",

  /* TAXA DE RETORNO (RTP) DE CADA JOGO, em %.
     É a parte das moedas apostadas que volta aos jogadores, em média,
     a longo prazo. 95 significa que de cada 100 moedas apostadas, 95
     voltam e 5 ficam com a casa. O valor vale para todos os jogadores,
     é o mesmo que aparece na tela do jogo e fica entre 50 e 99,5. */
  rtp: {
    mines:      95,
    goal:       95,
    plinko:     97,
    dice:       97,
    hilo:       97,
    roleta:     93.33,
    hotline:    97,
    raspadinha: 92,
    foguete:    96,
    bingo:      94
  },

  /* Moedas virtuais: não se compram, não saem e não valem dinheiro. */
  moedasIniciais: 1000,
  apostaMin: 1,
  apostaMax: 500,

  /* Recarga grátis: libera quando o jogador fica com menos moedas
     do que "abaixoDe", no máximo uma vez a cada "minutos". */
  recarga: { valor: 500, abaixoDe: 5, minutos: 30 },

  /* Presente diário: 7 dias seguidos. Perdeu um dia, recomeça no dia 1. */
  presenteDiario: [
    { moedas: 200 },
    { moedas: 300 },
    { moedas: 400, bilhetes: 1 },
    { moedas: 500 },
    { moedas: 700, bilhetes: 1 },
    { moedas: 900 },
    { moedas: 1500, bilhetes: 3 }
  ],

  /* Passe do Parque: para começar uma temporada nova (zera o passe de
     todo mundo), troque o "id" e o nome. */
  temporada: { id: 1, nome: "Temporada de Réveillon" },

  /* Tema que aparece para quem ainda não escolheu outro:
     quermesse, noite, junina ou natal */
  temaPadrao: "quermesse",

  /* Lembrete de pausa, em minutos (0 desliga). O jogador pode mudar. */
  lembreteMinutos: 30,

  /* Recado no topo do lobby. Deixe "" para esconder. */
  aviso: "",

  /* true fecha o parque para manutenção em todas as páginas. */
  manutencao: false
};
