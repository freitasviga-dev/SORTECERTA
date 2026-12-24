/* Parque Sorte Certa · núcleo compartilhado · v1.0.0
   Arquivo gerado; para mudar regras e taxas, edite só o ajustes.js. */
(function () {
'use strict';
/* Parque Sorte Certa · núcleo compartilhado.
   Os ajustes de funcionamento ficam em ajustes.js; aqui não precisa mexer. */
const G = typeof window !== 'undefined' ? window : globalThis;
const DOC = G.document;
const VERSAO = '1.0.0';

const PADRAO = {
  nomeSite: 'Parque Sorte Certa', whatsapp: '', mensagemWhatsapp: 'Olá! Preciso de ajuda no Parque Sorte Certa.',
  rtp: { mines: 95, goal: 95, plinko: 97, dice: 97, hilo: 97, roleta: 93.33, hotline: 97, raspadinha: 92, foguete: 96, bingo: 94 },
  moedasIniciais: 1000, apostaMin: 1, apostaMax: 500,
  recarga: { valor: 500, abaixoDe: 5, minutos: 30 },
  presenteDiario: [{ moedas: 200 }, { moedas: 300 }, { moedas: 400, bilhetes: 1 }, { moedas: 500 }, { moedas: 700, bilhetes: 1 }, { moedas: 900 }, { moedas: 1500, bilhetes: 3 }],
  temporada: { id: 1, nome: 'Temporada de Réveillon' },
  temaPadrao: 'quermesse', lembreteMinutos: 30, aviso: '', manutencao: false
};
function mesclar(base, extra) {
  for (const k in extra) {
    const v = extra[k];
    if (v && typeof v === 'object' && !Array.isArray(v) && base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) mesclar(base[k], v);
    else base[k] = v;
  }
  return base;
}
const A = mesclar(JSON.parse(JSON.stringify(PADRAO)), G.AJUSTES || {});

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const r2 = x => Math.round((x + Number.EPSILON) * 100) / 100;
const $ = (s, r) => (r || DOC).querySelector(s);
const $$ = (s, r) => Array.from((r || DOC).querySelectorAll(s));

function h(tag, attrs, ...kids) {
  const e = DOC.createElement(tag);
  if (attrs) for (const k in attrs) {
    const v = attrs[k];
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k === 'style' && typeof v === 'object') { for (const sk in v) { if (sk.slice(0, 2) === '--') e.style.setProperty(sk, v[sk]); else e.style[sk] = v[sk]; } }
    else if (k.slice(0, 2) === 'on' && typeof v === 'function') e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(Infinity)) {
    if (c == null || c === false) continue;
    e.append(c.nodeType ? c : DOC.createTextNode(String(c)));
  }
  return e;
}

const fmt = {
  moedas(c) { const v = c / 100; return v.toLocaleString('pt-BR', { minimumFractionDigits: Number.isInteger(v) ? 0 : 2, maximumFractionDigits: 2 }); },
  num(n, d = 0) { return Number(n).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d }); },
  mult(x) { return (x >= 1000 ? Math.round(x).toLocaleString('pt-BR') : x.toFixed(2).replace('.', ',')) + '×'; },
  multT(x) { return (x >= 1000 ? Math.round(x).toLocaleString('pt-BR') : Number(x.toFixed(3)).toLocaleString('pt-BR', { maximumFractionDigits: 3, minimumFractionDigits: x < 100 && Number.isInteger(x * 100) ? 2 : 0 })) + '×'; },
  pctT(x) { return Number(x.toFixed(2)).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + '%'; },
  pct(x, d = 2) { return x.toFixed(d).replace('.', ',') + '%'; },
  tempo(ms) {
    const s = Math.max(0, Math.floor(ms / 1000)), hh = Math.floor(s / 3600), mm = Math.floor((s % 3600) / 60), ss = s % 60;
    return hh > 0 ? `${hh}h ${String(mm).padStart(2, '0')}min` : mm > 0 ? `${mm}min ${String(ss).padStart(2, '0')}s` : `${ss}s`;
  }
};

function dia(d) {
  d = d || new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function semanaId(d) {
  d = d || new Date();
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dn = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - dn);
  const y = t.getUTCFullYear(), ys = new Date(Date.UTC(y, 0, 1));
  return y + '-S' + String(Math.ceil(((t - ys) / 86400000 + 1) / 7)).padStart(2, '0');
}
function diasEntre(a, b) {
  const pa = a.split('-').map(Number), pb = b.split('-').map(Number);
  return Math.round((Date.UTC(pb[0], pb[1] - 1, pb[2]) - Date.UTC(pa[0], pa[1] - 1, pa[2])) / 86400000);
}
function msAteAmanha() {
  const n = new Date(), a = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1);
  return a - n;
}

const ouvintes = {};
function on(ev, fn) { (ouvintes[ev] = ouvintes[ev] || []).push(fn); return () => { ouvintes[ev] = ouvintes[ev].filter(f => f !== fn); }; }
function emit(ev, d) { (ouvintes[ev] || []).slice().forEach(fn => { try { fn(d); } catch (e) { console.error(e); } }); }

/* RTP de um jogo (0,5 a 0,995), vindo de ajustes.js */
function rtpDe(jogo) {
  const v = Number(A.rtp[jogo]);
  return clamp((isFinite(v) ? v : 95) / 100, 0.5, 0.995);
}

/* ---------- Sorteio ----------
   Tudo que é sorteado no parque usa crypto.getRandomValues (o gerador
   seguro do navegador). Nenhum resultado depende do saldo do jogador
   nem de qualquer outra coisa além do próprio sorteio. */
const CR = G.crypto || (G.msCrypto);
/* Os números vêm do gerador seguro do navegador, buscados em lotes para ficar rápido. */
const LOTE = new Uint32Array(1024); let posLote = LOTE.length;
function u32() { if (posLote >= LOTE.length) { CR.getRandomValues(LOTE); posLote = 0; } return LOTE[posLote++]; }
function rand() { return ((u32() >>> 5) * 67108864 + (u32() >>> 6)) / 9007199254740992; }
function randInt(n) {
  if (n <= 1) return 0;
  const lim = Math.floor(4294967296 / n) * n;
  let x; do { x = u32(); } while (x >= lim);
  return x % n;
}
const sorteia = arr => arr[randInt(arr.length)];
function embaralha(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = randInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function porPeso(itens, pesoDe) {
  let tot = 0; for (const it of itens) tot += pesoDe(it);
  let r = rand() * tot;
  for (const it of itens) { r -= pesoDe(it); if (r < 0) return it; }
  return itens[itens.length - 1];
}
/* Sorteio com semente (usado no Desafio do Dia: mesmo tabuleiro para todo mundo na data) */
function semente(str) {
  let hh = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) { hh = Math.imul(hh ^ str.charCodeAt(i), 3432918353); hh = (hh << 13) | (hh >>> 19); }
  hh = Math.imul(hh ^ (hh >>> 16), 2246822507); hh = Math.imul(hh ^ (hh >>> 13), 3266489909); hh = (hh ^ (hh >>> 16)) >>> 0;
  let a = hh;
  const f = function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.int = n => Math.floor(f() * n);
  return f;
}

/* ---------- Matemática dos jogos ----------
   Cada multiplicador é calculado como RTP ÷ probabilidade de acertar,
   com o RTP vindo de ajustes.js. Os multiplicadores dos jogos de rodada contínua
   (Mines, Goal, Hilo, Dice) não são arredondados; só o valor pago é arredondado ao
   centavo mais próximo, o que não favorece nenhum lado. Nos jogos de tabela fixa
   (Plinko, Roleta, Hotline, Bingo) a tabela é arredondada em 2 casas e o retorno
   mostrado na tela é calculado a partir da própria tabela. */
function comb(n, k) { if (k < 0 || k > n) return 0; let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return r; }

const PLINKO_BASE = {
  verde:    [18, 3.2, 1.6, 1.3, 1.2, 1.1, 1, 0.5, 1, 1.1, 1.2, 1.3, 1.6, 3.2, 18],
  amarelo:  [55, 12, 5.6, 3.2, 1.6, 1, 0.7, 0.2, 0.7, 1, 1.6, 3.2, 5.6, 12, 55],
  vermelho: [353, 49, 14, 5.3, 2.1, 0.5, 0.2, 0, 0.2, 0.5, 2.1, 5.3, 14, 49, 353]
};
const HOTLINE_P = { vermelho: 0.485, preto: 0.485, fogo: 0.03 };
const RASPA_SIMBOLOS = [
  { id: 'trevo',    emoji: '🍀', nome: 'Trevo',      mult: 1.5, peso: 40 },
  { id: 'sino',     emoji: '🔔', nome: 'Sino',       mult: 2,   peso: 30 },
  { id: 'balao',    emoji: '🎈', nome: 'Balão',      mult: 3,   peso: 18 },
  { id: 'estrela',  emoji: '⭐', nome: 'Estrela',    mult: 5,   peso: 8 },
  { id: 'coroa',    emoji: '👑', nome: 'Coroa',      mult: 10,  peso: 3 },
  { id: 'diamante', emoji: '💎', nome: 'Diamante',   mult: 20,  peso: 1 },
  { id: 'carrossel',emoji: '🎠', nome: 'Carrossel',  mult: 100, peso: 0.12 },
  { id: 'trofeu',   emoji: '🏆', nome: 'Troféu',     mult: 500, peso: 0.01 }
];
const KENO_BASE = {
  1: [0, 3.76], 2: [0, 1.05, 9], 3: [0, 0, 3.77, 30], 4: [0, 0, 1.24, 9.97, 80], 5: [0, 0, 0, 5.07, 31.85, 200],
  6: [0, 0, 0, 2.04, 12.75, 79.85, 500], 7: [0, 0, 0, 1.08, 5.95, 32.84, 181, 1000],
  8: [0, 0, 0, 0, 3.57, 18.37, 94.51, 486, 2500], 9: [0, 0, 0, 0, 1.92, 9.25, 44.59, 215, 1037, 5000],
  10: [0, 0, 0, 0, 1.11, 5.07, 23.13, 105, 481, 2193, 10000]
};

const r3 = x => Math.round((x + Number.EPSILON) * 1000) / 1000;
/* Ajuste fino das tabelas fixas: depois de arredondar, mexe de centavo em centavo (em pares
   simétricos quando existe espelho) até o retorno da tabela chegar a 0,02 ponto do alvo. */
function afinar(t, p, alvo, espelho) {
  const calc = () => t.reduce((s, m, i) => s + m * p[i], 0);
  let eff = calc();
  for (let it = 0; it < 80 && Math.abs(alvo - eff) > 0.0002; it++) {
    let melhor = null, erro = Math.abs(alvo - eff);
    for (let i = 0; i < t.length; i++) {
      if (!t[i] || t[i] >= 100) continue;
      const j = espelho ? espelho(i) : i; if (j < i) continue;
      const peso = j === i ? p[i] : p[i] + p[j];
      for (const d of [-0.01, 0.01]) {
        const nv = r2(t[i] + d); if (nv <= 0) continue;
        const e2 = eff + (nv - t[i]) * peso;
        if (Math.abs(alvo - e2) < erro - 1e-12) { erro = Math.abs(alvo - e2); melhor = [i, j, nv, e2]; }
      }
    }
    if (!melhor) break;
    t[melhor[0]] = melhor[2]; t[melhor[1]] = melhor[2]; eff = melhor[3];
  }
  return t;
}

const MAT = {
  comb,
  /* Mines: 25 casas, M minas. Chance de abrir g gemas seguidas = Π (25-M-i)/(25-i) */
  minesMult(minas, gemas, rtp) {
    if (gemas <= 0) return 1;
    let p = 1; for (let i = 0; i < gemas; i++) p *= (25 - minas - i) / (25 - i);
    return rtp / p;
  },
  /* Goal: uma bomba por coluna; chance de passar uma coluna = (linhas-1)/linhas */
  goalMult(linhas, passos, rtp) {
    if (passos <= 0) return 1;
    return rtp / Math.pow((linhas - 1) / linhas, passos);
  },
  /* Hilo: 13 valores (2 a A=14). "Alta" vale para carta igual ou maior; "Baixa", igual ou menor. */
  hiloProb(rank) { return { alta: (15 - rank) / 13, baixa: (rank - 1) / 13 }; },
  hiloMult(p, rtp) { return p >= 0.9999 ? null : rtp / p; },
  /* multiplicador acumulado depois de uma sequência de acertos: o retorno é aplicado uma vez só,
     então a cadeia inteira devolve exatamente o RTP, não importa quantas cartas */
  hiloTotal(ps, rtp) { let q = 1; for (const p of ps) q *= p; return ps.length ? rtp / q : 1; },
  /* Dice: resultado de 0,00 a 99,99 (10 000 possibilidades) */
  diceMult(chance, rtp) { return rtp * 100 / chance; },
  diceChanceMax(rtp) { return Math.floor(rtp * 100 / 1.10 * 100) / 100; },
  diceVence(n, chance, tipo) {
    const c = Math.round(chance * 100);
    return tipo === 'abaixo' ? n < c : n >= 10000 - c;
  },
  diceLimite(chance, tipo) { return tipo === 'abaixo' ? chance : (10000 - Math.round(chance * 100) - 1) / 100; },
  /* Plinko: 14 fileiras, 15 casas, cada quique é 50% para cada lado */
  plinkoTabela(cor, rtp) {
    const t = PLINKO_BASE[cor].map(m => r2(m * rtp / 0.97));
    return afinar(t, t.map((_, k) => comb(14, k) / 16384), rtp, k => 14 - k);
  },
  plinkoRtp(tab) { let s = 0; for (let k = 0; k <= 14; k++) s += comb(14, k) / 16384 * tab[k]; return s; },
  plinkoProb(k) { return comb(14, k) / 16384; },
  /* Roleta Imperial: 15 casas (0 verde, 7 vermelhas, 7 pretas) */
  roletaPag(rtp) { const s = rtp / (14 / 15); return { vermelho: r3(2 * s), preto: r3(2 * s), verde: r3(14 * s) }; },
  roletaRtp(pag) { return { cor: pag.vermelho * 7 / 15, verde: pag.verde / 15 }; },
  /* Hotline */
  hotlineP: HOTLINE_P,
  hotlinePag(cor, rtp) { return r3(rtp / HOTLINE_P[cor]); },
  /* Foguete: ponto de explosão. Com probabilidade (1 - RTP) explode já em 1,00×. */
  fogueteExplosao(u, rtp) {
    const x = rtp / (1 - u);
    return x < 1 ? 1 : Math.min(Math.floor(x * 100) / 100, 100000);
  },
  /* Raspadinha: 3 símbolos iguais ganham o prêmio do símbolo. A chance de ganhar
     é ajustada para o RTP configurado. */
  raspaSimbolos: RASPA_SIMBOLOS,
  raspaTabela(rtp) {
    let sp = 0, sm = 0;
    for (const s of RASPA_SIMBOLOS) { sp += s.peso; sm += s.peso * s.mult; }
    const pGanhar = rtp / (sm / sp);
    return { pGanhar, itens: RASPA_SIMBOLOS.map(s => ({ ...s, p: pGanhar * s.peso / sp })) };
  },
  raspaRtp(tab) { let s = 0; for (const i of tab.itens) s += i.p * i.mult; return s; },
  /* Bingo (80 bolas, 20 sorteadas, 1 a 10 números escolhidos) */
  kenoProb(k, h) { return comb(20, h) * comb(60, k - h) / comb(80, k); },
  kenoTabela(k, rtp) {
    const base = KENO_BASE[k]; let b = 0;
    for (let h = 0; h <= k; h++) b += MAT.kenoProb(k, h) * base[h];
    const f = rtp / b;
    const t = base.map(m => (m ? (m * f < 100 ? r2(m * f) : Math.round(m * f)) : 0));
    return afinar(t, t.map((_, h) => MAT.kenoProb(k, h)), rtp, null);
  },
  kenoRtp(k, tab) { let s = 0; for (let h = 0; h <= k; h++) s += MAT.kenoProb(k, h) * tab[h]; return s; },
  /* retorno que aparece na tela: calculado a partir das tabelas que realmente pagam */
  rtpEfetivo(id, rtp) {
    switch (id) {
      case 'plinko': return ['verde', 'amarelo', 'vermelho'].reduce((s, c) => s + MAT.plinkoRtp(MAT.plinkoTabela(c, rtp)), 0) / 3;
      case 'roleta': { const p = MAT.roletaPag(rtp); return (p.vermelho * 7 / 15 + p.preto * 7 / 15 + p.verde / 15) / 3; }
      case 'hotline': return ['vermelho', 'preto', 'fogo'].reduce((s, c) => s + HOTLINE_P[c] * MAT.hotlinePag(c, rtp), 0) / 3;
      case 'bingo': { let s = 0; for (let k = 1; k <= 10; k++) s += MAT.kenoRtp(k, MAT.kenoTabela(k, rtp)); return s / 10; }
      default: return rtp;
    }
  }
};

/* ---------- Sorteios de cada jogo ----------
   Todos os jogos chamam estas funções. Nenhuma delas olha para o saldo,
   para o histórico ou para quem está jogando. */
const SORT = {
  mines(minas) {
    const pos = embaralha(Array.from({ length: 25 }, (_, i) => i)), m = new Array(25).fill(false);
    for (let i = 0; i < minas; i++) m[pos[i]] = true;
    return m;
  },
  goal(linhas, colunas) { return Array.from({ length: colunas }, () => randInt(linhas)); },
  plinko() { const caminho = []; let k = 0; for (let i = 0; i < 14; i++) { const d = randInt(2); caminho.push(d); k += d; } return { k, caminho }; },
  dice() { return randInt(10000); },
  hiloCarta() { return 2 + randInt(13); },
  roleta() { return randInt(15); },
  roletaCor(i) { return i === 0 ? 'verde' : (i % 2 === 1 ? 'vermelho' : 'preto'); },
  hotline() { const u = rand(); return u < HOTLINE_P.fogo ? 'fogo' : (u < HOTLINE_P.fogo + HOTLINE_P.vermelho ? 'vermelho' : 'preto'); },
  foguete(rtp) { return MAT.fogueteExplosao(rand(), rtp); },
  bingo() { return embaralha(Array.from({ length: 80 }, (_, i) => i + 1)).slice(0, 20); },
  raspa(rtp) {
    const tab = MAT.raspaTabela(rtp), u = rand(); let acc = 0, ganho = null;
    for (const it of tab.itens) { acc += it.p; if (u < acc) { ganho = it; break; } }
    const ids = RASPA_SIMBOLOS.map(s => s.id);
    for (;;) {
      const cels = new Array(9), cont = {};
      let ok = true, pos = embaralha([0, 1, 2, 3, 4, 5, 6, 7, 8]), resto = pos;
      if (ganho) { pos.slice(0, 3).forEach(p => { cels[p] = ganho.id; }); cont[ganho.id] = 3; resto = pos.slice(3); }
      for (const p of resto) {
        const s = sorteia(ids);
        if ((cont[s] || 0) >= 2) { ok = false; break; }
        cont[s] = (cont[s] || 0) + 1; cels[p] = s;
      }
      if (ok) return { ganho, cels };
    }
  }
};

/* ---------- Estado do jogador (fica só neste aparelho) ----------
   Tudo é guardado no localStorage do navegador sob a chave "psc_v1".
   Os valores em moedas ficam em centavos inteiros (1 moeda = 100). */
const CHAVE = 'psc_v1';
const memoria = {};
let semArmazenamento = false;
const Arm = {
  ler(k) { try { return G.localStorage.getItem(k); } catch (e) { semArmazenamento = true; return memoria[k] == null ? null : memoria[k]; } },
  gravar(k, v) { try { G.localStorage.setItem(k, v); } catch (e) { semArmazenamento = true; memoria[k] = v; } },
  apagar(k) { try { G.localStorage.removeItem(k); } catch (e) { delete memoria[k]; } }
};

const AVATARES_INICIAIS = ['🎠', '🎡', '🎪', '🧸'];
const TEMAS = {
  quermesse: { nome: 'Quermesse', cor: '#3FB8E8', emoji: '🎪' },
  noite:     { nome: 'Noite no parque', cor: '#1B1F5C', emoji: '🌙' },
  junina:    { nome: 'Arraiá', cor: '#FFB81F', emoji: '🌽' },
  natal:     { nome: 'Natal', cor: '#1E8F5A', emoji: '🎄' }
};

function estadoNovo() {
  const t = Date.now();
  return {
    v: 1, criado: t,
    perfil: { nome: '', avatar: '🎠', tema: A.temaPadrao, som: true, vib: true, idadeOk: false, lembrete: A.lembreteMinutos, vitrine: [], ultAposta: {} },
    saldo: Math.round(A.moedasIniciais * 100), bilhetes: 1, xp: 0, xpBilhete: 0,
    stats: { rodadas: 0, apostado: 0, pago: 0, vitorias: 0, seq: 0, maiorSeq: 0, maiorMult: 0, maiorGanho: 0, porJogo: {}, missoesFeitas: 0, gemasMax: 0, apostouMax: false, usouRecarga: 0 },
    hist: [], serie: [],
    sessao: { ini: t, ult: t, r: 0, ap: 0, pg: 0, ativo: 0, saldo0: Math.round(A.moedasIniciais * 100) },
    pend: {}, rec: {},
    presente: { ultimo: '', seq: 0, melhor: 0 },
    roda: { ultimo: '', giros: 0, pend: null },
    missoes: { dia: '', lista: [], jogos: [], semana: '', sem: null, semJogos: [] },
    conquistas: {},
    prateleira: {}, caixas: 0,
    desbloq: { avatares: AVATARES_INICIAIS.slice(), temas: ['quermesse'] },
    passe: { temporada: A.temporada.id, xp: 0, resgatados: [] },
    recarga: { ultimo: 0 },
    desafio: { dia: '', feito: false, gemas: 0, mult: 0, premio: 0, total: 0, seq: 0, ultimoFeito: '', abertas: [] }
  };
}
function completar(alvo, pad) {
  for (const k in pad) {
    if (alvo[k] === undefined) alvo[k] = JSON.parse(JSON.stringify(pad[k]));
    else if (pad[k] && typeof pad[k] === 'object' && !Array.isArray(pad[k]) && alvo[k] && typeof alvo[k] === 'object' && !Array.isArray(alvo[k])) completar(alvo[k], pad[k]);
  }
  return alvo;
}
let S = null;
function carregar() {
  const bruto = Arm.ler(CHAVE);
  if (bruto) {
    try {
      const o = JSON.parse(bruto);
      if (o && typeof o === 'object' && typeof o.saldo === 'number') { S = completar(o, estadoNovo()); return; }
    } catch (e) { /* cai no estado novo, guardando cópia do que estava lá */ }
    Arm.gravar(CHAVE + '_corrompido', bruto);
  }
  S = estadoNovo();
  salvar();
}
function salvar() {
  S.ultimo = Date.now();
  Arm.gravar(CHAVE, JSON.stringify(S));
}

/* ---------- Código de backup (para levar o progresso para outro aparelho) ---------- */
function paraB64(str) {
  const b = new TextEncoder().encode(str); let bin = '';
  for (let i = 0; i < b.length; i += 0x8000) bin += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
  return btoa(bin);
}
function deB64(b64) {
  const bin = atob(b64), b = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(b);
}
function soma(str) { let x = 2166136261; for (let i = 0; i < str.length; i++) { x ^= str.charCodeAt(i); x = Math.imul(x, 16777619); } return (x >>> 0).toString(36); }
const Backup = {
  gerar() {
    Eco.fecharPendentes();
    const o = JSON.parse(JSON.stringify(S));
    o.hist = o.hist.slice(-40); o.serie = o.serie.slice(-120); o.pend = {};
    const json = JSON.stringify(o);
    return 'PSC1.' + paraB64(json) + '.' + soma(json);
  },
  ler(codigo) {
    const t = String(codigo || '').trim().replace(/\s+/g, '');
    const p = t.split('.');
    if (p.length !== 3 || p[0] !== 'PSC1') throw new Error('Esse código não parece ser do Parque Sorte Certa.');
    let json;
    try { json = deB64(p[1]); } catch (e) { throw new Error('O código está incompleto. Copie de novo, do começo ao fim.'); }
    if (soma(json) !== p[2]) throw new Error('O código está com algum caractere errado. Copie de novo, do começo ao fim.');
    const o = JSON.parse(json);
    if (!o || typeof o.saldo !== 'number' || !o.perfil || !o.stats) throw new Error('O código não tem um progresso válido.');
    return completar(o, estadoNovo());
  },
  aplicar(novo) {
    /* quem se declarou menor de 18 continua bloqueado, mesmo restaurando um código antigo */
    if (S && S.perfil && S.perfil.menor) novo.perfil.menor = true;
    S = novo; salvar();
  },
  zerar() {
    const n = estadoNovo();
    n.perfil.idadeOk = !!S.perfil.idadeOk; if (S.perfil.menor) n.perfil.menor = true;
    S = n; salvar();
  }
};

/* ---------- Economia das moedas virtuais ----------
   Fluxo de uma rodada:
     Eco.apostar  -> tira a aposta do saldo e abre uma rodada pendente
     Eco.decidir  -> registra quanto a rodada vai pagar (o sorteio já aconteceu)
     Eco.encerrar -> paga, atualiza estatísticas e dispara missões/conquistas
   A rodada pendente fica salva: se a página fechar no meio, o resultado
   é pago na próxima abertura, sem ganhar nem perder nada a mais. */
const JOGOS = {
  mines:      { nome: 'Mines',          emoji: '💎', cor: '#F0432F', desc: 'Abra casas e fuja das minas' },
  goal:       { nome: 'Goal',           emoji: '⚽', cor: '#12B886', desc: 'Dribles até o gol, sem cartão' },
  plinko:     { nome: 'Plinko',         emoji: '🔴', cor: '#7B5CFF', desc: 'Solte a bolinha e torça' },
  dice:       { nome: 'Dice',           emoji: '🎲', cor: '#FFB81F', desc: 'Escolha a chance, role o dado' },
  hilo:       { nome: 'Hilo',           emoji: '🃏', cor: '#FF7EB6', desc: 'Maior ou menor? Sequência de cartas' },
  roleta:     { nome: 'Roleta Imperial', emoji: '👑', cor: '#F0432F', desc: 'Vermelho, preto ou verde' },
  hotline:    { nome: 'Hotline',        emoji: '🔥', cor: '#FF7A1A', desc: 'Cor da rodada, com chance de fogo' },
  raspadinha: { nome: 'Raspadinha',     emoji: '🎟️', cor: '#12B886', desc: 'Raspe com o dedo, ache 3 iguais' },
  foguete:    { nome: 'Foguete',        emoji: '🚀', cor: '#2D5BE3', desc: 'Suba e saia antes de explodir' },
  bingo:      { nome: 'Bingo',          emoji: '🎱', cor: '#7B5CFF', desc: 'Escolha números, 20 são sorteados' }
};
const ORDEM_JOGOS = ['mines', 'foguete', 'plinko', 'dice', 'roleta', 'goal', 'hilo', 'hotline', 'raspadinha', 'bingo'];

const pagar = (ap, mult) => Math.max(0, Math.round(ap * mult));
function novoId() { return Date.now().toString(36) + randInt(46656).toString(36); }
function apostaValida(ap) { return Number.isInteger(ap) && ap >= Math.round(A.apostaMin * 100) && ap <= Math.round(A.apostaMax * 100); }

function xpDaRodada(ap) { return 5 + Math.min(25, Math.floor(Math.sqrt(ap / 100) * 2)); }
function xpTotalNivel(n) { return 50 * (n - 1) * n; }
function nivelDeXp(xp) { let n = 1; while (xp >= xpTotalNivel(n + 1)) n++; return n; }
function tituloDoNivel(n) {
  return n >= 30 ? 'Dono do Parque' : n >= 20 ? 'Lenda da Quermesse' : n >= 12 ? 'Veterano' : n >= 7 ? 'Habitué' : n >= 3 ? 'Frequentador' : 'Visitante';
}

function iniciarSessao() {
  const t = Date.now(), s = S.sessao;
  if (t - s.ult > 20 * 60000) S.sessao = { ini: t, ult: t, r: 0, ap: 0, pg: 0, ativo: 0, saldo0: S.saldo };
}

const Eco = {
  get saldo() { return S.saldo; },
  pagar,
  aposta: { valida: apostaValida },
  pendente(jogo) {
    for (const id in S.pend) if (S.pend[id].jogo === jogo) return Object.assign({ id }, S.pend[id]);
    return null;
  },
  pendentes(jogo) { return Object.keys(S.pend).filter(id => S.pend[id].jogo === jogo).map(id => Object.assign({ id }, S.pend[id])); },
  temAberta() { return Object.keys(S.pend).some(id => S.pend[id].est === 'aberta'); },
  apostar(jogo, ap, info) {
    ap = Math.round(ap);
    if (A.manutencao) { UI.toast('O parque está fechado para manutenção.', 'erro'); return null; }
    if (!apostaValida(ap)) { UI.toast(`A aposta vai de ${fmt.moedas(A.apostaMin * 100)} a ${fmt.moedas(A.apostaMax * 100)} moedas.`, 'erro'); return null; }
    if (ap > S.saldo) { UI.toast('Você não tem moedas suficientes para essa aposta.', 'erro'); emit('semsaldo'); return null; }
    iniciarSessao();
    const id = novoId();
    S.saldo -= ap;
    S.pend[id] = { jogo, ap, est: 'aberta', t: Date.now(), info: info || {}, pg: 0 };
    if (ap >= Math.round(A.apostaMax * 100)) S.stats.apostouMax = true;
    salvar(); emit('saldo', -ap);
    return id;
  },
  info(id, info) { const p = S.pend[id]; if (p) { p.info = Object.assign(p.info || {}, info); salvar(); } },
  decidir(id, pg, info) {
    const p = S.pend[id]; if (!p) return;
    p.est = 'decidida'; p.pg = Math.max(0, Math.round(pg));
    if (info) p.info = Object.assign(p.info || {}, info);
    salvar();
  },
  cancelar(id) {
    const p = S.pend[id]; if (!p) return;
    S.saldo += p.ap; delete S.pend[id]; salvar(); emit('saldo', p.ap);
  },
  encerrar(id) {
    const p = S.pend[id]; if (!p) return null;
    const pg = p.est === 'decidida' ? p.pg : 0;
    S.saldo += pg;
    delete S.pend[id];
    const lucro = pg - p.ap, mult = p.ap ? pg / p.ap : 0, ganhou = pg > p.ap;
    const st = S.stats;
    st.rodadas++; st.apostado += p.ap; st.pago += pg;
    if (ganhou) { st.vitorias++; st.seq++; if (st.seq > st.maiorSeq) st.maiorSeq = st.seq; } else st.seq = 0;
    if (mult > st.maiorMult) st.maiorMult = mult;
    if (lucro > st.maiorGanho) st.maiorGanho = lucro;
    const j = st.porJogo[p.jogo] || (st.porJogo[p.jogo] = { r: 0, ap: 0, pg: 0, v: 0, mm: 0 });
    j.r++; j.ap += p.ap; j.pg += pg; if (ganhou) j.v++; if (mult > j.mm) j.mm = mult;
    if (p.info && p.info.gemas > st.gemasMax && p.jogo === 'mines') st.gemasMax = p.info.gemas;
    S.hist.push({ t: Date.now(), j: p.jogo, ap: p.ap, pg }); if (S.hist.length > 200) S.hist.splice(0, S.hist.length - 200);
    S.serie.push(S.saldo); if (S.serie.length > 300) S.serie.splice(0, S.serie.length - 300);
    iniciarSessao();
    const ss = S.sessao; ss.ult = Date.now(); ss.r++; ss.ap += p.ap; ss.pg += pg;
    const res = { jogo: p.jogo, ap: p.ap, pg, lucro, mult, ganhou, info: p.info || {} };
    const xp = xpDaRodada(p.ap);
    Prem.processarRodada(res, xp);
    salvar();
    emit('saldo', pg);
    emit('rodada', res);
    return res;
  },
  /* usado quando o jogo já tem tudo decidido na hora */
  fecharPendentes(exceto) {
    for (const id of Object.keys(S.pend)) {
      const p = S.pend[id];
      if (exceto && p.jogo === exceto) continue;
      if (p.est === 'decidida') Eco.encerrar(id);
      else if (p.info && p.info.fimEm && Date.now() >= p.info.fimEm) { Eco.decidir(id, p.info.pgFim || 0); Eco.encerrar(id); }
      else if (Date.now() - p.t > 24 * 3600000) Eco.encerrar(id);
    }
  },
  /* moedas que entram sem aposta (presentes, missões, passe...) */
  creditar(moedas, motivo) {
    const c = Math.round(moedas * 100); if (c <= 0) return;
    S.saldo += c; S.serie.push(S.saldo); if (S.serie.length > 300) S.serie.splice(0, S.serie.length - 300);
    salvar(); emit('saldo', c); emit('credito', { moedas, motivo });
  },
  bilhetes(n) { if (n > 0) { S.bilhetes += n; salvar(); emit('bilhetes', n); } },
  /* recarga grátis quando acabam as moedas */
  recarga: {
    disponivel() {
      const r = A.recarga;
      return S.saldo < Math.round(r.abaixoDe * 100) && !Eco.temAberta() && Date.now() - S.recarga.ultimo >= r.minutos * 60000;
    },
    aguardando() { return S.saldo < Math.round(A.recarga.abaixoDe * 100) && !Eco.temAberta() && !Eco.recarga.disponivel(); },
    restante() { return Math.max(0, S.recarga.ultimo + A.recarga.minutos * 60000 - Date.now()); },
    pegar() {
      if (!Eco.recarga.disponivel()) return false;
      S.recarga.ultimo = Date.now(); S.stats.usouRecarga++;
      Eco.creditar(A.recarga.valor, 'recarga');
      return true;
    }
  }
};

/* ---------- Barraca de Prêmios: presente, roda, missões, conquistas, prateleira e passe ---------- */
const AVATARES = ['🎠', '🎡', '🎪', '🧸', '🦊', '🐼', '🦄', '🐸', '🐙', '🦖', '🐯', '🦁', '👑'];

const RODA = [
  { m: 50 }, { m: 100 }, { m: 50 }, { m: 150 }, { m: 100 }, { m: 200 }, { m: 50 }, { m: 300 },
  { m: 100 }, { m: 150 }, { m: 200 }, { b: 1 }, { m: 100 }, { m: 500 }, { m: 50 }, { m: 1000 }
];

const PASSE = [
  { m: 100 }, { m: 150, av: '🦊' }, { m: 150 }, { b: 1 }, { tema: 'noite' },
  { m: 200 }, { m: 200, av: '🐼' }, { b: 1 }, { m: 250 }, { m: 300, av: '🦄' },
  { m: 300 }, { b: 1 }, { m: 300, av: '🐸' }, { m: 350 }, { tema: 'junina' },
  { m: 400 }, { b: 2 }, { m: 400, av: '🐙' }, { m: 450 }, { m: 500, av: '🦖' },
  { m: 500 }, { b: 1 }, { m: 500, av: '🐯' }, { m: 600 }, { tema: 'natal' },
  { m: 700 }, { b: 2 }, { m: 700, av: '🦁' }, { m: 800 }, { m: 2000, b: 3, av: '👑' }
];
const XP_POR_NIVEL_PASSE = 120;

const RARIDADES = {
  comum:    { nome: 'Comum',    chance: 68, consolo: 20,  cor: '#8FA3C7' },
  raro:     { nome: 'Raro',     chance: 24, consolo: 60,  cor: '#2E86F0' },
  epico:    { nome: 'Épico',    chance: 7,  consolo: 200, cor: '#7C4DEB' },
  lendario: { nome: 'Lendário', chance: 1,  consolo: 600, cor: '#FFB81F' }
};
const ITENS = [
  { id: 'ursinho', e: '🧸', n: 'Ursinho de pelúcia', r: 'comum' }, { id: 'pirulito', e: '🍭', n: 'Pirulito gigante', r: 'comum' },
  { id: 'balao', e: '🎈', n: 'Balão de gás', r: 'comum' }, { id: 'pipoca', e: '🍿', n: 'Pipoca doce', r: 'comum' },
  { id: 'ioio', e: '🪀', n: 'Ioiô', r: 'comum' }, { id: 'corneta', e: '🎺', n: 'Corneta de festa', r: 'comum' },
  { id: 'maca', e: '🍎', n: 'Maçã do amor', r: 'comum' }, { id: 'cupcake', e: '🧁', n: 'Cupcake', r: 'comum' },
  { id: 'carrossel', e: '🎠', n: 'Cavalinho do carrossel', r: 'raro' }, { id: 'roda', e: '🎡', n: 'Roda-gigante', r: 'raro' },
  { id: 'pipa', e: '🪁', n: 'Pipa colorida', r: 'raro' }, { id: 'alvo', e: '🎯', n: 'Alvo do tiro ao prêmio', r: 'raro' },
  { id: 'presente', e: '🎁', n: 'Presente embrulhado', r: 'raro' }, { id: 'flamingo', e: '🦩', n: 'Flamingo inflável', r: 'raro' },
  { id: 'trevo', e: '🍀', n: 'Trevo de quatro folhas', r: 'raro' }, { id: 'sax', e: '🎷', n: 'Saxofone dourado', r: 'raro' },
  { id: 'unicornio', e: '🦄', n: 'Unicórnio', r: 'epico' }, { id: 'dragao', e: '🐉', n: 'Dragão de papel', r: 'epico' },
  { id: 'foguete', e: '🚀', n: 'Foguete de festa', r: 'epico' }, { id: 'arco', e: '🌈', n: 'Arco-íris', r: 'epico' },
  { id: 'bola', e: '🔮', n: 'Bola de cristal', r: 'epico' },
  { id: 'coroa', e: '👑', n: 'Coroa do parque', r: 'lendario' }, { id: 'castelo', e: '🏰', n: 'Castelo de areia', r: 'lendario' },
  { id: 'trofeu', e: '🏆', n: 'Troféu Sorte Certa', r: 'lendario' }
];

/* ---------- Missões ---------- */
const MISSOES = [
  { id: 'r15', tipo: 'rodadas', meta: 15, txt: 'Jogue 15 rodadas', rec: { m: 150, xp: 40 } },
  { id: 'r30', tipo: 'rodadas', meta: 30, txt: 'Jogue 30 rodadas', rec: { m: 300, xp: 80 } },
  { id: 'v5', tipo: 'vitorias', meta: 5, txt: 'Ganhe 5 rodadas', rec: { m: 150, xp: 40 } },
  { id: 'v12', tipo: 'vitorias', meta: 12, txt: 'Ganhe 12 rodadas', rec: { m: 300, b: 1, xp: 80 } },
  { id: 'ap300', tipo: 'apostado', meta: 300, txt: 'Aposte 300 moedas no total', rec: { m: 150, xp: 40 } },
  { id: 'ap1000', tipo: 'apostado', meta: 1000, txt: 'Aposte 1.000 moedas no total', rec: { m: 350, xp: 80 } },
  { id: 'm3', tipo: 'mult', meta: 3, txt: 'Chegue a um multiplicador de 3×', rec: { m: 150, xp: 40 } },
  { id: 'm10', tipo: 'mult', meta: 10, txt: 'Chegue a um multiplicador de 10×', rec: { m: 350, b: 1, xp: 80 } },
  { id: 'j3', tipo: 'jogos', meta: 3, txt: 'Jogue em 3 barracas diferentes', rec: { m: 200, xp: 50 } },
  { id: 'j5', tipo: 'jogos', meta: 5, txt: 'Jogue em 5 barracas diferentes', rec: { m: 400, b: 1, xp: 90 } },
  { id: 'g1', tipo: 'rodadas', jogo: 'mines', meta: 8, txt: 'Jogue 8 rodadas no Mines', rec: { m: 200, xp: 50 } },
  { id: 'g2', tipo: 'rodadas', jogo: 'plinko', meta: 8, txt: 'Jogue 8 rodadas no Plinko', rec: { m: 200, xp: 50 } },
  { id: 'g3', tipo: 'rodadas', jogo: 'dice', meta: 8, txt: 'Jogue 8 rodadas no Dice', rec: { m: 200, xp: 50 } },
  { id: 'g4', tipo: 'rodadas', jogo: 'foguete', meta: 6, txt: 'Jogue 6 rodadas no Foguete', rec: { m: 200, xp: 50 } },
  { id: 'g5', tipo: 'rodadas', jogo: 'raspadinha', meta: 5, txt: 'Raspe 5 cartelas', rec: { m: 200, xp: 50 } },
  { id: 'g6', tipo: 'rodadas', jogo: 'roleta', meta: 8, txt: 'Jogue 8 rodadas na Roleta Imperial', rec: { m: 200, xp: 50 } },
  { id: 'g7', tipo: 'rodadas', jogo: 'bingo', meta: 6, txt: 'Jogue 6 rodadas no Bingo', rec: { m: 200, xp: 50 } },
  { id: 'g8', tipo: 'rodadas', jogo: 'hilo', meta: 8, txt: 'Jogue 8 rodadas no Hilo', rec: { m: 200, xp: 50 } },
  { id: 'g9', tipo: 'rodadas', jogo: 'goal', meta: 6, txt: 'Jogue 6 rodadas no Goal', rec: { m: 200, xp: 50 } },
  { id: 'g10', tipo: 'rodadas', jogo: 'hotline', meta: 8, txt: 'Jogue 8 rodadas no Hotline', rec: { m: 200, xp: 50 } }
];
const MISSOES_SEMANA = [
  { id: 's1', tipo: 'rodadas', meta: 150, txt: 'Jogue 150 rodadas nesta semana', rec: { m: 1500, b: 2, xp: 300 } },
  { id: 's2', tipo: 'vitorias', meta: 60, txt: 'Ganhe 60 rodadas nesta semana', rec: { m: 1500, b: 2, xp: 300 } },
  { id: 's3', tipo: 'jogos', meta: 8, txt: 'Jogue em 8 barracas diferentes nesta semana', rec: { m: 1800, b: 3, xp: 300 } },
  { id: 's4', tipo: 'apostado', meta: 5000, txt: 'Aposte 5.000 moedas no total nesta semana', rec: { m: 1500, b: 2, xp: 300 } }
];
function defMissao(id) { return MISSOES.find(m => m.id === id) || MISSOES_SEMANA.find(m => m.id === id); }

function garantirMissoes() {
  const M = S.missoes, hoje = dia(), sem = semanaId();
  if (M.dia !== hoje) {
    const rnd = semente('m' + hoje);
    const gerais = MISSOES.filter(m => !m.jogo), porJogo = MISSOES.filter(m => m.jogo);
    const a = gerais.filter(m => m.tipo === 'rodadas')[rnd.int(2)];
    const b = porJogo[rnd.int(porJogo.length)];
    const rest = gerais.filter(m => m.tipo !== 'rodadas');
    const c = rest[rnd.int(rest.length)];
    M.dia = hoje; M.jogos = [];
    M.lista = [a, b, c].map(m => ({ id: m.id, prog: 0, res: false }));
  }
  if (M.semana !== sem) {
    const rnd = semente('s' + sem);
    M.semana = sem; M.semJogos = [];
    M.sem = { id: MISSOES_SEMANA[rnd.int(MISSOES_SEMANA.length)].id, prog: 0, res: false };
  }
}
function progMissao(item, res) {
  const d = defMissao(item.id); if (!d || item.res) return;
  if (d.jogo && d.jogo !== res.jogo) return;
  if (d.tipo === 'rodadas') item.prog += 1;
  else if (d.tipo === 'vitorias') { if (res.ganhou) item.prog += 1; }
  else if (d.tipo === 'apostado') item.prog += res.ap / 100;
  else if (d.tipo === 'mult') item.prog = Math.max(item.prog, res.mult);
  /* 'jogos' é calculado a partir da lista de jogos do dia/semana */
}
function missaoOk(item) { const d = defMissao(item.id); return d && item.prog >= d.meta; }

/* ---------- Conquistas ---------- */
const CONQUISTAS = [
  { id: 'primeira', e: '🎟️', n: 'Primeira rodada', d: 'Jogue uma rodada em qualquer barraca.', rec: { m: 50 }, ok: s => s.stats.rodadas >= 1 },
  { id: 'r10', e: '🎯', n: 'Pegando o jeito', d: 'Jogue 10 rodadas.', rec: { m: 100 }, ok: s => s.stats.rodadas >= 10 },
  { id: 'r100', e: '🎡', n: 'Frequentador', d: 'Jogue 100 rodadas.', rec: { m: 300, b: 1 }, ok: s => s.stats.rodadas >= 100 },
  { id: 'r500', e: '🎪', n: 'Cliente de casa', d: 'Jogue 500 rodadas.', rec: { m: 800, b: 2 }, ok: s => s.stats.rodadas >= 500 },
  { id: 'r2000', e: '🏟️', n: 'Mora no parque', d: 'Jogue 2.000 rodadas.', rec: { m: 2000, b: 3 }, ok: s => s.stats.rodadas >= 2000 },
  { id: 'v1', e: '✨', n: 'Primeira vitória', d: 'Ganhe uma rodada.', rec: { m: 50 }, ok: s => s.stats.vitorias >= 1 },
  { id: 'seq5', e: '🔥', n: 'Mão quente', d: 'Ganhe 5 rodadas seguidas.', rec: { m: 200 }, ok: s => s.stats.maiorSeq >= 5 },
  { id: 'seq10', e: '☄️', n: 'Cometa', d: 'Ganhe 10 rodadas seguidas.', rec: { m: 1000, b: 2 }, ok: s => s.stats.maiorSeq >= 10 },
  { id: 'm10', e: '💥', n: 'Dez vezes mais', d: 'Chegue a um multiplicador de 10×.', rec: { m: 200 }, ok: s => s.stats.maiorMult >= 10 },
  { id: 'm100', e: '🌠', n: 'Chuva de estrelas', d: 'Chegue a um multiplicador de 100×.', rec: { m: 800, b: 1 }, ok: s => s.stats.maiorMult >= 100 },
  { id: 'm1000', e: '🌋', n: 'Erupção', d: 'Chegue a um multiplicador de 1.000×.', rec: { m: 3000, b: 3 }, ok: s => s.stats.maiorMult >= 1000 },
  { id: 'todos', e: '🗺️', n: 'Volta completa', d: 'Jogue em todas as 10 barracas.', rec: { m: 1000, b: 2 }, ok: s => ORDEM_JOGOS.every(j => s.stats.porJogo[j] && s.stats.porJogo[j].r > 0) },
  { id: 'gemas10', e: '💎', n: 'Garimpeiro', d: 'Abra 10 gemas numa rodada do Mines.', rec: { m: 1500, b: 2 }, ok: s => s.stats.gemasMax >= 10 },
  { id: 'max', e: '🎰', n: 'Ousadia', d: 'Faça uma aposta no valor máximo.', rec: { m: 100 }, ok: s => s.stats.apostouMax },
  { id: 'n5', e: '⭐', n: 'Nível 5', d: 'Chegue ao nível 5.', rec: { m: 300 }, ok: s => nivelDeXp(s.xp) >= 5 },
  { id: 'n10', e: '🌟', n: 'Nível 10', d: 'Chegue ao nível 10.', rec: { m: 700, b: 2 }, ok: s => nivelDeXp(s.xp) >= 10 },
  { id: 'n20', e: '🏅', n: 'Nível 20', d: 'Chegue ao nível 20.', rec: { m: 2000, b: 3 }, ok: s => nivelDeXp(s.xp) >= 20 },
  { id: 'p3', e: '🎁', n: 'Três dias seguidos', d: 'Pegue o presente diário 3 dias seguidos.', rec: { m: 100 }, ok: s => s.presente.melhor >= 3 },
  { id: 'p7', e: '📅', n: 'Semana completa', d: 'Pegue o presente diário 7 dias seguidos.', rec: { m: 500, b: 1 }, ok: s => s.presente.melhor >= 7 },
  { id: 'p30', e: '🗓️', n: 'Mês de parque', d: 'Pegue o presente diário 30 dias seguidos.', rec: { m: 5000, b: 5 }, ok: s => s.presente.melhor >= 30 },
  { id: 'd1', e: '🧩', n: 'Desafiante', d: 'Complete um Desafio do Dia.', rec: { m: 200 }, ok: s => s.desafio.total >= 1 },
  { id: 'd7', e: '🏁', n: 'Maratona', d: 'Complete 7 Desafios do Dia.', rec: { m: 1500, b: 2 }, ok: s => s.desafio.total >= 7 },
  { id: 'roda', e: '🎡', n: 'Girou a sorte', d: 'Gire a roda do dia.', rec: { m: 50 }, ok: s => s.roda.giros >= 1 },
  { id: 'c10', e: '🧺', n: 'Colecionador', d: 'Tenha 10 itens diferentes na prateleira.', rec: { m: 500, b: 1 }, ok: s => Object.keys(s.prateleira).length >= 10 },
  { id: 'c24', e: '🏛️', n: 'Museu completo', d: 'Complete a prateleira com os 24 itens.', rec: { m: 5000, b: 5 }, ok: s => Object.keys(s.prateleira).length >= ITENS.length },
  { id: 'lend', e: '👑', n: 'Achado raro', d: 'Tire um item lendário de uma caixa-surpresa.', rec: { m: 1000 }, ok: s => ITENS.some(i => i.r === 'lendario' && s.prateleira[i.id]) },
  { id: 'miss10', e: '📋', n: 'Tarefeiro', d: 'Conclua 10 missões.', rec: { m: 500, b: 1 }, ok: s => s.stats.missoesFeitas >= 10 },
  { id: 'passe10', e: '🎫', n: 'Passe nível 10', d: 'Chegue ao nível 10 do Passe do Parque.', rec: { m: 500 }, ok: s => nivelPasse() >= 10 },
  { id: 'passe30', e: '🏆', n: 'Passe completo', d: 'Chegue ao nível 30 do Passe do Parque.', rec: { m: 3000, b: 3 }, ok: s => nivelPasse() >= 30 },
  { id: 'rico', e: '💰', n: 'Cofre cheio', d: 'Chegue a 10.000 moedas.', rec: { b: 1 }, ok: s => s.saldo >= 1000000 }
];

function nivelPasse() { return Math.min(PASSE.length, Math.floor(S.passe.xp / XP_POR_NIVEL_PASSE)); }

const Prem = {
  AVATARES, RODA, PASSE, ITENS, RARIDADES, MISSOES, CONQUISTAS, XP_POR_NIVEL_PASSE,
  nivelPasse,
  garantirMissoes,

  /* chamado pelo Eco.encerrar a cada rodada */
  processarRodada(res, xp) {
    garantirMissoes();
    const M = S.missoes;
    if (M.jogos.indexOf(res.jogo) < 0) M.jogos.push(res.jogo);
    if (M.semJogos.indexOf(res.jogo) < 0) M.semJogos.push(res.jogo);
    M.lista.forEach(it => { progMissao(it, res); if (defMissao(it.id).tipo === 'jogos') it.prog = M.jogos.length; });
    if (M.sem) { progMissao(M.sem, res); if (defMissao(M.sem.id).tipo === 'jogos') M.sem.prog = M.semJogos.length; }
    Prem.darXp(xp);
    S.xpBilhete += 1;
    if (S.xpBilhete >= 25) { S.xpBilhete -= 25; S.bilhetes += 1; UI.toast('Você ganhou 1 bilhete: 25 rodadas jogadas.', 'bilhete'); }
    Prem.verConquistas();
  },
  darXp(xp) {
    const antes = nivelDeXp(S.xp), npAntes = nivelPasse();
    S.xp += xp; S.passe.xp += xp;
    const depois = nivelDeXp(S.xp);
    if (depois > antes) {
      for (let n = antes + 1; n <= depois; n++) {
        const m = 100 * n, b = n % 5 === 0 ? 1 : 0;
        S.saldo += m * 100; if (b) S.bilhetes += b;
        UI.toast(`Nível ${n}: ${tituloDoNivel(n)}! +${fmt.num(m)} moedas${b ? ' e 1 bilhete' : ''}.`, 'nivel');
      }
      emit('nivel', depois);
    }
    if (nivelPasse() > npAntes) UI.toast(`Passe do Parque: nível ${nivelPasse()} liberado.`, 'passe');
  },
  verConquistas() {
    let novas = 0;
    for (const c of CONQUISTAS) {
      if (S.conquistas[c.id]) continue;
      let ok = false; try { ok = c.ok(S); } catch (e) { ok = false; }
      if (!ok) continue;
      S.conquistas[c.id] = Date.now(); novas++;
      if (c.rec.m) S.saldo += c.rec.m * 100;
      if (c.rec.b) S.bilhetes += c.rec.b;
      const ganho = [c.rec.m ? fmt.num(c.rec.m) + ' moedas' : '', c.rec.b ? c.rec.b + (c.rec.b > 1 ? ' bilhetes' : ' bilhete') : ''].filter(Boolean).join(' e ');
      UI.toast(`Conquista: ${c.n}. +${ganho}.`, 'conquista');
    }
    if (novas) { salvar(); emit('saldo', 0); }
  },

  /* ----- presente diário ----- */
  presente() {
    const hoje = dia(), p = S.presente, pegou = p.ultimo === hoje;
    let seq = p.seq;
    if (!pegou && p.ultimo && diasEntre(p.ultimo, hoje) > 1) seq = 0;
    const idx = pegou ? (seq - 1) % 7 : seq % 7;
    return { pegou, seq, idx, premios: A.presenteDiario };
  },
  pegarPresente() {
    const st = Prem.presente(); if (st.pegou) return null;
    const pr = A.presenteDiario[st.idx] || A.presenteDiario[0];
    S.presente.seq = st.seq + 1; S.presente.ultimo = dia();
    if (S.presente.seq > S.presente.melhor) S.presente.melhor = S.presente.seq;
    if (pr.moedas) S.saldo += Math.round(pr.moedas * 100);
    if (pr.bilhetes) S.bilhetes += pr.bilhetes;
    Prem.darXp(30);
    Prem.verConquistas(); salvar(); emit('saldo', 0); emit('presente');
    return pr;
  },

  /* ----- roda do dia ----- */
  rodaDisponivel() { return S.roda.ultimo !== dia(); },
  /* o giro fica guardado até o prêmio ser pago: se a página fechar durante a animação, o prêmio entra na próxima abertura */
  girarRoda() {
    if (!Prem.rodaDisponivel()) return null;
    const i = randInt(RODA.length), pr = RODA[i];
    S.roda.ultimo = dia(); S.roda.giros++; S.roda.pend = i; salvar();
    return { i, pr, pagar: () => Prem.pagarRodaPendente() };
  },
  pagarRodaPendente() {
    const i = S.roda.pend;
    if (i == null || !RODA[i]) { S.roda.pend = null; return null; }
    const pr = RODA[i]; S.roda.pend = null;
    if (pr.m) S.saldo += pr.m * 100;
    if (pr.b) S.bilhetes += pr.b;
    Prem.darXp(20); Prem.verConquistas(); salvar(); emit('saldo', 0); emit('roda');
    return pr;
  },
  rodaChances() {
    const mapa = {};
    RODA.forEach(s => { const k = s.m ? s.m + ' moedas' : s.b + ' bilhete' + (s.b > 1 ? 's' : ''); mapa[k] = (mapa[k] || 0) + 1; });
    return Object.keys(mapa).map(k => ({ nome: k, chance: mapa[k] / RODA.length * 100 }));
  },

  /* ----- missões ----- */
  missoes() {
    garantirMissoes();
    const M = S.missoes;
    const mk = (it, semanal) => { const d = defMissao(it.id); return { item: it, def: d, semanal, pronta: !it.res && it.prog >= d.meta, prog: Math.min(it.prog, d.meta), pct: Math.min(100, it.prog / d.meta * 100) }; };
    return { diarias: M.lista.map(it => mk(it, false)), semanal: M.sem ? mk(M.sem, true) : null };
  },
  resgatarMissao(it) {
    const d = defMissao(it.id);
    if (!d || it.res || it.prog < d.meta) return false;
    it.res = true; S.stats.missoesFeitas++;
    if (d.rec.m) S.saldo += d.rec.m * 100;
    if (d.rec.b) S.bilhetes += d.rec.b;
    if (d.rec.xp) Prem.darXp(d.rec.xp);
    Prem.verConquistas(); salvar(); emit('saldo', 0); emit('missao');
    return true;
  },

  /* ----- caixa-surpresa e prateleira ----- */
  abrirCaixa() {
    if (S.bilhetes < 1) return null;
    S.bilhetes -= 1;
    const raridade = porPeso(Object.keys(RARIDADES), k => RARIDADES[k].chance);
    const item = sorteia(ITENS.filter(i => i.r === raridade));
    const repetido = !!S.prateleira[item.id];
    S.prateleira[item.id] = (S.prateleira[item.id] || 0) + 1;
    S.caixas++;
    const consolo = repetido ? RARIDADES[raridade].consolo : 0;
    if (consolo) S.saldo += consolo * 100;
    Prem.verConquistas(); salvar(); emit('saldo', 0); emit('caixa');
    return { item, repetido, consolo };
  },

  /* ----- passe do parque ----- */
  passeResgatar(n) {
    if (n < 1 || n > PASSE.length || nivelPasse() < n || S.passe.resgatados.indexOf(n) >= 0) return null;
    const pr = PASSE[n - 1];
    S.passe.resgatados.push(n);
    if (pr.m) S.saldo += pr.m * 100;
    if (pr.b) S.bilhetes += pr.b;
    if (pr.av && S.desbloq.avatares.indexOf(pr.av) < 0) S.desbloq.avatares.push(pr.av);
    if (pr.tema && S.desbloq.temas.indexOf(pr.tema) < 0) S.desbloq.temas.push(pr.tema);
    Prem.verConquistas(); salvar(); emit('saldo', 0); emit('passe');
    return pr;
  },
  passeVerificarTemporada() {
    if (S.passe.temporada !== A.temporada.id) { S.passe = { temporada: A.temporada.id, xp: 0, resgatados: [] }; salvar(); }
  },

  /* ----- Desafio do Dia (mesmo tabuleiro do Mines para todos) ----- */
  desafio() {
    const hoje = dia();
    if (S.desafio.dia !== hoje) { S.desafio.dia = hoje; S.desafio.feito = false; S.desafio.gemas = 0; S.desafio.mult = 0; S.desafio.premio = 0; S.desafio.abertas = []; salvar(); }
    return S.desafio;
  },
  concluirDesafio(gemas, mult, premio) {
    const d = Prem.desafio(); if (d.feito) return;
    d.feito = true; d.gemas = gemas; d.mult = mult; d.premio = premio; d.total++;
    d.seq = (d.ultimoFeito && diasEntre(d.ultimoFeito, dia()) === 1) ? d.seq + 1 : 1; d.ultimoFeito = dia();
    if (premio > 0) S.saldo += Math.round(premio * 100);
    Prem.darXp(25); Prem.verConquistas(); salvar(); emit('saldo', 0); emit('desafio');
  },
  desafioTabuleiro() {
    const rnd = semente('desafio' + dia());
    const minas = []; const livres = Array.from({ length: 25 }, (_, i) => i);
    for (let k = 0; k < 3; k++) { const j = rnd.int(livres.length); minas.push(livres.splice(j, 1)[0]); }
    return { minas, qtd: 3 };
  }
};

/* ---------- Sons (sintetizados no aparelho, sem arquivos) e vibração ---------- */
const reduzMovimento = () => !!(G.matchMedia && G.matchMedia('(prefers-reduced-motion: reduce)').matches);
const Som = {
  ctx: null,
  _c() {
    if (!S.perfil.som) return null;
    if (!Som.ctx) { const C = G.AudioContext || G.webkitAudioContext; if (!C) return null; try { Som.ctx = new C(); } catch (e) { return null; } }
    if (Som.ctx.state === 'suspended') Som.ctx.resume();
    return Som.ctx;
  },
  nota(freq, dur, o) {
    o = o || {}; const c = Som._c(); if (!c) return;
    const t = c.currentTime + (o.atraso || 0), osc = c.createOscillator(), g = c.createGain();
    osc.type = o.tipo || 'sine'; osc.frequency.setValueAtTime(freq, t);
    if (o.fim) osc.frequency.exponentialRampToValueAtTime(o.fim, t + dur);
    const v = o.vol == null ? 0.13 : o.vol;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(c.destination); osc.start(t); osc.stop(t + dur + 0.03);
  },
  ruido(dur, o) {
    o = o || {}; const c = Som._c(); if (!c) return;
    const n = Math.floor(c.sampleRate * dur), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + (o.atraso || 0);
    src.buffer = buf; f.type = 'lowpass'; f.frequency.value = o.filtro || 900; g.gain.value = o.vol == null ? 0.25 : o.vol;
    src.connect(f); f.connect(g); g.connect(c.destination); src.start(t);
  },
  tocar(nome, p) {
    switch (nome) {
      case 'clique': Som.nota(540, 0.05, { tipo: 'triangle', vol: 0.07 }); break;
      case 'tick': Som.nota(900 + (p || 0) * 60, 0.03, { tipo: 'square', vol: 0.035 }); break;
      case 'gema': Som.nota(660 + (p || 0) * 40, 0.12, { tipo: 'triangle', vol: 0.12 }); Som.nota(990 + (p || 0) * 50, 0.16, { tipo: 'triangle', vol: 0.1, atraso: 0.07 }); break;
      case 'bomba': Som.ruido(0.5, { filtro: 600, vol: 0.4 }); Som.nota(170, 0.45, { tipo: 'sawtooth', fim: 40, vol: 0.16 }); break;
      case 'perda': Som.nota(320, 0.22, { tipo: 'triangle', fim: 200, vol: 0.12 }); Som.nota(220, 0.3, { tipo: 'triangle', fim: 140, vol: 0.1, atraso: 0.16 }); break;
      case 'ganho': [523, 659, 784, 1047].forEach((f, i) => Som.nota(f, 0.2, { tipo: 'triangle', vol: 0.12, atraso: i * 0.07 })); break;
      case 'grande': [523, 659, 784, 1047, 1319, 1568, 2093].forEach((f, i) => Som.nota(f, 0.3, { tipo: 'triangle', vol: 0.12, atraso: i * 0.07 })); Som.nota(130, 0.8, { tipo: 'sine', vol: 0.15 }); break;
      case 'moeda': Som.nota(1318, 0.08, { tipo: 'square', vol: 0.06 }); Som.nota(1760, 0.22, { tipo: 'square', vol: 0.06, atraso: 0.07 }); break;
      case 'pop': Som.nota(420, 0.09, { tipo: 'sine', fim: 880, vol: 0.14 }); break;
      case 'giro': Som.nota(300 + (p || 0) * 25, 0.04, { tipo: 'square', vol: 0.04 }); break;
      case 'queda': Som.nota(900, 0.35, { tipo: 'sawtooth', fim: 120, vol: 0.06 }); break;
    }
  },
  vibrar(p) { if (S.perfil.vib && G.navigator && navigator.vibrate) { try { navigator.vibrate(p); } catch (e) { /* sem vibração */ } } }
};

/* ---------- Interface compartilhada ---------- */
const ICONES = {
  casa: '<path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10"/>',
  presente: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13M12 8S10.5 3.5 8 4.4C6 5.2 7.6 8 12 8zm0 0s1.5-4.5 4-3.6c2 .8.4 3.6-4 3.6z"/>',
  usuario: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
  som: '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/>',
  mudo: '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 9l5 6M22 9l-5 6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.4"/>',
  fechar: '<path d="M6 6l12 12M18 6L6 18"/>',
  voltar: '<path d="M15 5l-7 7 7 7"/>',
  compartilhar: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 10.8l7.6-3.6M8.2 13.2l7.6 3.6"/>',
  copiar: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3"/>',
  bilhete: '<path d="M3 8a2 2 0 002-2h14a2 2 0 002 2v2a2 2 0 000 4v2a2 2 0 00-2 2H5a2 2 0 00-2-2v-2a2 2 0 000-4V8z"/><path d="M14 6v12" stroke-dasharray="2 2.5"/>',
  estrela: '<path d="M12 3l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1L3.2 9.4l6.1-.8L12 3z"/>',
  fogo: '<path d="M12 3c1 3 5 5 5 10a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-6 1-9z"/>',
  ajustes: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  cadeado: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
  mais: '<path d="M12 5v14M5 12h14"/>',
  menos: '<path d="M5 12h14"/>',
  ajuda: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 114 2c-.9.6-1.5 1.1-1.5 2.5M12 17v.3"/>',
  chat: '<path d="M4 20l1.3-4A8 8 0 1112 20c-1.4 0-2.6-.3-3.7-.9L4 20z"/>',
  baixar: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
  trofeu: '<path d="M7 4h10v5a5 5 0 01-10 0V4zM7 6H4v1a3 3 0 003 3M17 6h3v1a3 3 0 01-3 3M12 14v4M8 21h8"/>',
  play: '<path d="M8 5l11 7-11 7V5z"/>',
  recarga: '<path d="M20 12a8 8 0 11-2.3-5.7M20 4v5h-5"/>',
  lista: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>'
};
const SPRITE = '<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
  Object.keys(ICONES).map(k => `<symbol id="i-${k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${ICONES[k]}</symbol>`).join('') +
  '<symbol id="i-moeda" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.2" fill="#FFB81F" stroke="#121538" stroke-width="2"/><circle cx="12" cy="12" r="6.6" fill="none" stroke="#C97F00" stroke-width="1.5"/><path d="M12 7.2l1.5 3.1 3.4.4-2.5 2.3.7 3.3L12 14.6 8.9 16.3l.7-3.3-2.5-2.3 3.4-.4z" fill="#FFF4DA" stroke="#C97F00" stroke-width=".7" stroke-linejoin="round"/></symbol>' +
  '</defs></svg>';
const ic = (nome, cls) => `<svg class="ic ${cls || ''}" aria-hidden="true"><use href="#i-${nome}"/></svg>`;

let filaToast = [], toastsAtivos = 0, camadaToast = null;
const UI = {
  ic,
  h, $, $$,
  toast(msg, tipo) {
    if (!DOC || !DOC.body) return;
    filaToast.push({ msg, tipo: tipo || 'ok' }); UI._bombearToast();
  },
  _bombearToast() {
    if (!camadaToast) { camadaToast = h('div', { class: 'toasts', 'aria-live': 'polite', role: 'status' }); DOC.body.append(camadaToast); }
    while (toastsAtivos < 3 && filaToast.length) {
      const t = filaToast.shift(); toastsAtivos++;
      const icone = { erro: 'info', bilhete: 'bilhete', nivel: 'estrela', conquista: 'trofeu', passe: 'bilhete', moeda: 'moeda', ok: 'check' }[t.tipo] || 'check';
      const el = h('div', { class: 'toast toast--' + t.tipo, html: ic(icone) + '<span></span>' });
      el.querySelector('span').textContent = t.msg; camadaToast.append(el);
      if (t.tipo === 'conquista' || t.tipo === 'nivel') { Som.tocar('moeda'); }
      setTimeout(() => { el.classList.add('sai'); setTimeout(() => { el.remove(); toastsAtivos--; UI._bombearToast(); }, 260); }, t.tipo === 'erro' ? 3800 : 3200);
    }
  },

  janela(o) {
    const antes = DOC.activeElement;
    const veu = h('div', { class: 'veu' });
    const id = 'j' + randInt(1e6);
    const corpo = h('div', { class: 'janela-corpo' });
    if (typeof o.corpo === 'string') corpo.innerHTML = o.corpo; else if (o.corpo) corpo.append(o.corpo);
    const botoes = h('div', { class: 'janela-botoes' });
    const janela = h('div', { class: 'janela ' + (o.classe || ''), role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': id },
      h('div', { class: 'janela-topo' }, h('h2', { id }, o.titulo || ''), o.fechavel === false ? null : h('button', { class: 'icone', 'aria-label': 'Fechar', onclick: () => api.fechar() }, h('span', { html: ic('fechar') }))),
      corpo, botoes);
    const api = {
      el: janela, corpo,
      fechar(r) { if (api.fechada) return; api.fechada = true; veu.classList.add('sai'); DOC.documentElement.classList.remove('trava'); DOC.removeEventListener('keydown', tecla); setTimeout(() => veu.remove(), 180); if (antes && antes.focus) { try { antes.focus(); } catch (e) { /* ok */ } } if (o.aoFechar) o.aoFechar(r); }
    };
    (o.botoes || []).forEach(b => {
      botoes.append(h('button', { class: 'btn btn--' + (b.tipo || 'papel'), onclick: () => { if (b.fn) b.fn(api); if (b.fechar !== false) api.fechar(b.valor); } }, b.rotulo));
    });
    const tecla = e => { if (e.key === 'Escape' && o.fechavel !== false) api.fechar(); };
    DOC.addEventListener('keydown', tecla);
    if (o.fechavel !== false) veu.addEventListener('pointerdown', e => { if (e.target === veu) api.fechar(); });
    veu.append(janela); DOC.body.append(veu); DOC.documentElement.classList.add('trava');
    const primeiro = botoes.querySelector('button') || janela.querySelector('button');
    if (primeiro) primeiro.focus({ preventScroll: true });
    return api;
  },
  confirmar(titulo, texto, rotuloSim, rotuloNao) {
    return new Promise(res => {
      UI.janela({ titulo, corpo: h('p', null, texto), fechavel: true, aoFechar: r => res(r === true),
        botoes: [{ rotulo: rotuloNao || 'Cancelar', tipo: 'papel', valor: false }, { rotulo: rotuloSim || 'Confirmar', tipo: 'tomate', valor: true }] });
    });
  },

  /* painel de aposta compartilhado pelos jogos */
  aposta(montar, o) {
    o = o || {};
    const jogo = o.jogo, min = Math.round(A.apostaMin * 100), max = Math.round(A.apostaMax * 100);
    const lista = [1, 2, 5, 10, 20, 50, 100, 200, 500].filter(v => v * 100 >= min && v * 100 <= max);
    let valor = clamp(((S.perfil.ultAposta || {})[jogo] || 1000), min, max);
    let travado = false; const ouvintes = [];
    const campo = h('input', { id: 'ap-valor', inputmode: 'decimal', autocomplete: 'off', 'aria-label': 'Valor da aposta em moedas' });
    const fichas = h('div', { class: 'fichas', role: 'group', 'aria-label': 'Valores rápidos' }, lista.map(v => h('button', { type: 'button', class: 'ficha', 'data-v': v, onclick: () => def(v * 100) }, fmt.num(v))));
    const def = c => { if (travado) return; valor = clamp(Math.round(c), min, max); mostrar(); S.perfil.ultAposta = S.perfil.ultAposta || {}; S.perfil.ultAposta[jogo] = valor; salvar(); Som.tocar('clique'); ouvintes.forEach(f => f(valor)); };
    const mostrar = () => { campo.value = fmt.moedas(valor); fichas.querySelectorAll('.ficha').forEach(b => b.classList.toggle('on', Number(b.dataset.v) * 100 === valor)); };
    const passo = dir => { const v = valor / 100; const i = lista.findIndex(x => x >= v - 1e-9); let alvo; if (dir > 0) alvo = lista.find(x => x > v + 1e-9) || lista[lista.length - 1]; else alvo = [...lista].reverse().find(x => x < v - 1e-9) || lista[0]; def(alvo * 100); };
    campo.addEventListener('change', () => { const n = parseFloat(String(campo.value).replace(/\./g, '').replace(',', '.')); if (isFinite(n)) def(n * 100); else mostrar(); });
    campo.addEventListener('focus', () => campo.select());
    const raiz = h('section', { class: 'aposta bilhete', 'aria-label': 'Aposta' },
      h('div', { class: 'aposta-linha' },
        h('label', { for: 'ap-valor' }, 'Aposta'),
        h('div', { class: 'aposta-campo' },
          h('button', { type: 'button', class: 'mini', 'aria-label': 'Diminuir aposta', onclick: () => passo(-1), html: ic('menos') }),
          h('span', { class: 'campo-wrap' }, h('span', { class: 'campo-moeda', html: ic('moeda') }), campo),
          h('button', { type: 'button', class: 'mini', 'aria-label': 'Aumentar aposta', onclick: () => passo(1), html: ic('mais') }))),
      fichas,
      h('div', { class: 'aposta-atalhos' },
        h('button', { type: 'button', class: 'mini-texto', onclick: () => def(valor / 2) }, '½'),
        h('button', { type: 'button', class: 'mini-texto', onclick: () => def(valor * 2) }, '2×'),
        h('button', { type: 'button', class: 'mini-texto', onclick: () => def(Math.min(max, S.saldo)) }, 'Tudo')));
    montar.append(raiz); mostrar();
    return {
      el: raiz,
      valor: () => valor,
      definir: c => { const t = travado; travado = false; def(c); travado = t; },
      travar(b) { travado = !!b; raiz.classList.toggle('travada', travado); campo.disabled = travado; raiz.querySelectorAll('button').forEach(x => { x.disabled = travado; }); },
      aoMudar: f => ouvintes.push(f)
    };
  },

  contar(el, de, para, ms) {
    if (!el) return;
    if (reduzMovimento() || de === para) { el.textContent = fmt.moedas(para); return; }
    const t0 = performance.now();
    const passo = t => { const k = Math.min(1, (t - t0) / (ms || 500)), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt.moedas(Math.round(de + (para - de) * e)); if (k < 1) requestAnimationFrame(passo); };
    requestAnimationFrame(passo);
  },

  /* confete e chuva de moedas */
  _cv: null, _parts: [], _anim: false,
  confete(o) {
    if (reduzMovimento() || !DOC) return;
    o = o || {};
    if (!UI._cv) { UI._cv = h('canvas', { class: 'confete', 'aria-hidden': 'true' }); DOC.body.append(UI._cv); }
    const cv = UI._cv, dpr = Math.min(2, G.devicePixelRatio || 1);
    cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
    const cores = ['#F0432F', '#FFB81F', '#12B886', '#FF7EB6', '#3FB8E8', '#7B5CFF', '#FFF4DA'];
    const x0 = (o.x == null ? 0.5 : o.x) * cv.width, y0 = (o.y == null ? 0.4 : o.y) * cv.height, n = o.qtd || 70;
    for (let i = 0; i < n; i++) {
      const a = (o.cima ? -Math.PI / 2 : rand() * Math.PI * 2) + (rand() - 0.5) * (o.cima ? 1.6 : 0), v = (6 + rand() * 10) * dpr;
      UI._parts.push({ x: x0, y: y0, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.cima ? 8 * dpr : 3 * dpr), g: 0.35 * dpr, r: (4 + rand() * 5) * dpr, rot: rand() * 6, vr: (rand() - 0.5) * 0.4, cor: sorteia(cores), moeda: o.moedas && rand() < 0.45, vida: 0 });
    }
    if (UI._anim) return; UI._anim = true;
    const ctx = cv.getContext('2d');
    const quadro = () => {
      ctx.clearRect(0, 0, cv.width, cv.height);
      UI._parts = UI._parts.filter(p => p.y < cv.height + 40 && p.vida < 220);
      UI._parts.forEach(p => {
        p.vida++; p.vy += p.g; p.vx *= 0.992; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        if (p.moeda) { ctx.fillStyle = '#FFB81F'; ctx.strokeStyle = '#121538'; ctx.lineWidth = 2 * dpr; ctx.beginPath(); ctx.ellipse(0, 0, p.r * 1.1, p.r * Math.abs(Math.cos(p.rot * 2)) + 1, 0, 0, 7); ctx.fill(); ctx.stroke(); }
        else { ctx.fillStyle = p.cor; ctx.fillRect(-p.r / 2, -p.r / 3, p.r, p.r * 0.66); }
        ctx.restore();
      });
      if (UI._parts.length) requestAnimationFrame(quadro); else { UI._anim = false; ctx.clearRect(0, 0, cv.width, cv.height); }
    };
    requestAnimationFrame(quadro);
  },

  /* inclinação 3D leve ao toque ou mouse */
  inclinar(el, o) {
    if (!el || reduzMovimento()) return;
    o = o || {}; const max = o.max || 7;
    el.classList.add('tilt');
    const mover = e => {
      const r = el.getBoundingClientRect(), px = clamp((e.clientX - r.left) / r.width, 0, 1), py = clamp((e.clientY - r.top) / r.height, 0, 1);
      el.style.setProperty('--rx', ((0.5 - py) * 2 * max).toFixed(2) + 'deg');
      el.style.setProperty('--ry', ((px - 0.5) * 2 * max).toFixed(2) + 'deg');
      el.style.setProperty('--gx', (px * 100).toFixed(1) + '%'); el.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
    };
    const fim = () => { el.classList.remove('ativo'); el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); };
    el.addEventListener('pointerdown', e => { el.classList.add('ativo'); mover(e); });
    el.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { el.classList.add('ativo'); mover(e); } else if (el.classList.contains('ativo')) mover(e); });
    ['pointerleave', 'pointerup', 'pointercancel'].forEach(ev => el.addEventListener(ev, fim));
  },

  /* lâmpadas do letreiro: posiciona uma fileira de bulbos que piscam em alternância */
  lampadas(caixa, o) {
    o = o || {}; const passo = o.passo || 19, m = o.margem || 9.5;
    const camada = h('span', { class: 'lampadas', 'aria-hidden': 'true' }); caixa.append(camada);
    const montar = () => {
      const w = caixa.clientWidth, hh = caixa.clientHeight; if (!w || !hh) return;
      camada.textContent = '';
      const pts = [], nx = Math.max(2, Math.round((w - 2 * m) / passo)), ny = Math.max(2, Math.round((hh - 2 * m) / passo));
      for (let i = 0; i < nx; i++) pts.push([m + i * (w - 2 * m) / nx, m]);
      for (let i = 0; i < ny; i++) pts.push([w - m, m + i * (hh - 2 * m) / ny]);
      for (let i = 0; i < nx; i++) pts.push([w - m - i * (w - 2 * m) / nx, hh - m]);
      for (let i = 0; i < ny; i++) pts.push([m, hh - m - i * (hh - 2 * m) / ny]);
      pts.forEach((p, i) => camada.append(h('i', { class: 'lamp ' + (i % 2 ? 'a' : 'b'), style: { left: p[0].toFixed(1) + 'px', top: p[1].toFixed(1) + 'px' } })));
    };
    montar();
    if (G.ResizeObserver) new ResizeObserver(montar).observe(caixa); else G.addEventListener('resize', montar);
    return camada;
  },
  carimbo(alvo, texto, tipo, sub) {
    const el = h('div', { class: 'carimbo carimbo--' + (tipo || 'ganho'), role: 'status' }, h('b', null, texto), sub ? h('span', null, sub) : null);
    alvo.append(el); setTimeout(() => { el.classList.add('sai'); setTimeout(() => el.remove(), 300); }, 2300);
    return el;
  },
  /* efeitos de fim de rodada: som, vibração e confete proporcionais ao resultado */
  celebrar(res, alvoEl) {
    if (!res) return;
    if (res.ganhou) {
      const grande = res.mult >= 10 || res.lucro >= 50000;
      Som.tocar(grande ? 'grande' : 'ganho'); Som.vibrar(grande ? [40, 30, 60, 30, 90] : 30);
      if (grande) { const r = alvoEl && alvoEl.getBoundingClientRect(); UI.confete({ x: r ? (r.left + r.width / 2) / innerWidth : 0.5, y: r ? (r.top + r.height / 3) / innerHeight : 0.4, qtd: 110, moedas: true }); }
      else if (res.mult >= 2) UI.confete({ qtd: 28 });
    } else if (res.pg < res.ap) { Som.tocar('perda'); }
  },
  compartilhar(o) {
    const url = o.url || (G.location ? G.location.href.split('#')[0].replace(/[^/]*$/, '') : '');
    if (G.navigator && navigator.share) { navigator.share({ title: o.titulo, text: o.texto, url }).catch(() => { /* cancelado */ }); return; }
    const alvo = 'https://wa.me/?text=' + encodeURIComponent(o.texto + ' ' + url);
    G.open(alvo, '_blank', 'noopener');
  },
  copiar(texto) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(texto).then(() => true).catch(() => UI._copiarAntigo(texto));
    return Promise.resolve(UI._copiarAntigo(texto));
  },
  _copiarAntigo(t) { const a = h('textarea', { style: { position: 'fixed', opacity: 0 } }); a.value = t; DOC.body.append(a); a.select(); let ok = false; try { ok = DOC.execCommand('copy'); } catch (e) { ok = false; } a.remove(); return ok; },
  whatsappSuporte() { return A.whatsapp ? 'https://wa.me/' + String(A.whatsapp).replace(/\D/g, '') + '?text=' + encodeURIComponent(A.mensagemWhatsapp) : ''; }
};

/* ---------- Estrutura comum das páginas: topo, menu, porta dos 18 anos, lembrete, instalação ---------- */
let instalarEvt = null, pagina = '', recarregando = false;
const ehIOS = () => /iphone|ipad|ipod/i.test((G.navigator && navigator.userAgent) || '');
const instalado = () => !!(G.matchMedia && matchMedia('(display-mode: standalone)').matches) || !!(G.navigator && navigator.standalone);

function aplicarTema() {
  const t = TEMAS[S.perfil.tema] ? S.perfil.tema : 'quermesse';
  DOC.documentElement.dataset.tema = t;
  const m = DOC.querySelector('meta[name=theme-color]'); if (m) m.setAttribute('content', TEMAS[t].cor);
}

function nivelInfo() {
  const n = nivelDeXp(S.xp), a = xpTotalNivel(n), b = xpTotalNivel(n + 1);
  return { n, pct: Math.round((S.xp - a) / (b - a) * 100), falta: b - S.xp, titulo: tituloDoNivel(n) };
}
function temNovidade() {
  const m = Prem.missoes();
  return !Prem.presente().pegou || Prem.rodaDisponivel() || m.diarias.some(x => x.pronta) || (m.semanal && m.semanal.pronta) || S.bilhetes > 0;
}

function montarTopo() {
  const link = (href, n, icone, rotulo) => h('a', { href, 'data-n': n, 'aria-current': pagina === n ? 'page' : null }, h('span', { html: ic(icone) }), h('span', { class: 'rot' }, rotulo), n === 'premios' ? h('i', { class: 'ponto', hidden: true }) : null);
  const topo = h('header', { class: 'topo' },
    h('a', { class: 'logo', href: 'index.html', 'aria-label': A.nomeSite + ', início' }, h('span', { class: 'letreiro' }, 'Sorte Certa')),
    h('nav', { class: 'menu', 'aria-label': 'Principal' },
      link('index.html', 'inicio', 'casa', 'Início'), link('premios.html', 'premios', 'presente', 'Prêmios'),
      link('perfil.html', 'perfil', 'usuario', 'Perfil'), link('regras.html', 'regras', 'info', 'Regras')),
    h('div', { class: 'direita' },
      h('button', { class: 'recarga-btn', type: 'button', hidden: true, onclick: () => { if (Eco.recarga.pegar()) { Som.tocar('moeda'); UI.toast('Recarga grátis: +' + fmt.num(A.recarga.valor) + ' moedas.', 'moeda'); } } }),
      h('a', { class: 'carteira', href: 'perfil.html', 'aria-label': 'Suas moedas' }, h('span', { html: ic('moeda', 'moeda-ic') }), h('b', { 'data-saldo': true }), h('span', { class: 'delta', 'aria-hidden': 'true' })),
      h('a', { class: 'nivel', href: 'perfil.html', 'data-nivel': true }),
      h('button', { class: 'som-btn', type: 'button', 'aria-label': 'Som', onclick: () => { S.perfil.som = !S.perfil.som; salvar(); atualizarSom(); if (S.perfil.som) Som.tocar('clique'); } })));
  DOC.body.prepend(topo);
  atualizarSom(); atualizarTopo(0);
}
function atualizarSom() {
  const b = $('.som-btn'); if (!b) return;
  b.setAttribute('aria-pressed', S.perfil.som ? 'true' : 'false'); b.setAttribute('aria-label', S.perfil.som ? 'Desligar o som' : 'Ligar o som');
  b.innerHTML = ic(S.perfil.som ? 'som' : 'mudo');
}
let saldoMostrado = null, tDelta = 0;
function atualizarTopo(delta) {
  $$('[data-saldo]').forEach(el => { if (saldoMostrado == null) el.textContent = fmt.moedas(S.saldo); else UI.contar(el, saldoMostrado, S.saldo, 450); });
  saldoMostrado = S.saldo;
  const d = $('.carteira .delta');
  if (d && delta) { d.textContent = (delta > 0 ? '+' : '−') + fmt.moedas(Math.abs(delta)); d.className = 'delta ' + (delta > 0 ? 'sobe' : 'desce') + ' mostra'; clearTimeout(tDelta); tDelta = setTimeout(() => { d.classList.remove('mostra'); }, 1300); }
  const ni = nivelInfo(), nv = $('[data-nivel]');
  if (nv) { nv.style.setProperty('--p', ni.pct + '%'); nv.setAttribute('aria-label', `Nível ${ni.n}, ${ni.titulo}. Faltam ${ni.falta} de experiência para o próximo.`); nv.innerHTML = `<b>${ni.n}</b>`; }
  const pt = $('.menu .ponto'); if (pt) pt.hidden = !temNovidade();
  const rb = $('.recarga-btn');
  if (rb) {
    if (Eco.recarga.disponivel()) { rb.hidden = false; rb.disabled = false; rb.innerHTML = ic('recarga') + '<span>Recarga +' + fmt.num(A.recarga.valor) + '</span>'; }
    else if (Eco.recarga.aguardando()) { rb.hidden = false; rb.disabled = true; rb.innerHTML = ic('relogio') + '<span>' + fmt.tempo(Eco.recarga.restante()) + '</span>'; }
    else rb.hidden = true;
  }
}

function montarRodape() {
  const wa = UI.whatsappSuporte();
  const rod = h('footer', { class: 'rodape' },
    h('p', { class: 'rodape-aviso' }, 'As moedas do Sorte Certa são virtuais: não se compram, não saem do parque e não valem dinheiro. Só para maiores de 18 anos.'),
    h('p', { class: 'rodape-links' }, h('a', { href: 'regras.html' }, 'Regras e transparência'), h('a', { href: 'perfil.html' }, 'Seu perfil'), wa ? h('a', { href: wa, target: '_blank', rel: 'noopener' }, 'Suporte no WhatsApp') : null));
  (DOC.querySelector('main') || DOC.body).after(rod);
}

function telaFechada(titulo, texto, emoji) {
  DOC.body.innerHTML = '';
  DOC.body.append(h('main', { class: 'fechado' }, h('div', { class: 'placa fechado-placa' }, h('div', { class: 'fechado-emoji', 'aria-hidden': 'true' }, emoji), h('h1', null, titulo), h('p', null, texto))));
}

function portao() {
  UI.janela({
    titulo: 'Bem-vindo ao parque!', fechavel: false,
    corpo: h('div', null,
      h('p', null, 'O Sorte Certa é um parque de jogos de brincadeira. Aqui todas as moedas são virtuais: você ganha de graça, não compra, não saca e não troca por dinheiro.'),
      h('p', null, 'Só pode entrar quem tem 18 anos ou mais.')),
    botoes: [
      { rotulo: 'Sou menor de 18', tipo: 'papel', fn: () => { S.perfil.menor = true; salvar(); telaFechada('Este parque é para maiores de 18 anos', 'Volte quando fizer 18. Até lá, aproveite jogos próprios para a sua idade.', '🎈'); } },
      { rotulo: 'Tenho 18 anos ou mais', tipo: 'verde', fn: () => { S.perfil.idadeOk = true; salvar(); UI.toast('Você começa com ' + fmt.num(A.moedasIniciais) + ' moedas e 1 bilhete. Boa diversão!', 'moeda'); } }
    ].map(b => Object.assign(b, { fechar: true }))
  });
}

function lembreteAtivo() {
  const lim = (S.perfil.lembrete || 0);
  if (lim <= 0) return;
  const s = S.sessao;
  const j = UI.janela({
    titulo: 'Hora de uma pausa?', fechavel: false,
    corpo: h('div', null,
      h('p', null, `Você está jogando há cerca de ${Math.max(1, Math.round((Date.now() - s.ini) / 60000))} minutos nesta sessão: ${s.r} rodadas e ${fmt.moedas(s.ap)} moedas apostadas.`),
      h('p', null, 'Levantar, beber água e olhar para longe faz bem. As moedas ficam guardadas.')),
    botoes: [
      { rotulo: 'Continuar jogando', tipo: 'papel', fn: () => { S.sessao.ativo = 0; salvar(); } },
      { rotulo: 'Pausa de 5 minutos', tipo: 'verde', fechar: false, fn: api => { api.fechar(); pausa(); } }
    ]
  });
  return j;
}
function pausa() {
  let resta = 300;
  const num = h('b', { class: 'pausa-tempo' }, '5:00');
  const volta = h('button', { class: 'btn btn--verde', disabled: true, onclick: () => { v.remove(); DOC.documentElement.classList.remove('trava'); S.sessao.ativo = 0; salvar(); } }, 'Voltar ao parque');
  const v = h('div', { class: 'veu pausa' }, h('div', { class: 'janela' }, h('div', { class: 'janela-topo' }, h('h2', null, 'Pausa')), h('div', { class: 'janela-corpo' }, h('p', null, 'Respire, estique o corpo e volte quando o tempo acabar.'), num), h('div', { class: 'janela-botoes' }, volta)));
  DOC.body.append(v); DOC.documentElement.classList.add('trava');
  const iv = setInterval(() => { resta--; num.textContent = Math.floor(resta / 60) + ':' + String(resta % 60).padStart(2, '0'); if (resta <= 0) { clearInterval(iv); volta.disabled = false; num.textContent = 'Pronto!'; } }, 1000);
}
function iniciarLembrete() {
  let ultima = Date.now();
  ['pointerdown', 'keydown', 'touchstart'].forEach(ev => G.addEventListener(ev, () => { ultima = Date.now(); }, { passive: true }));
  setInterval(() => {
    if (DOC.hidden || Date.now() - ultima > 120000) return;
    iniciarSessao();
    S.sessao.ativo = (S.sessao.ativo || 0) + 5;
    const lim = (S.perfil.lembrete || 0) * 60;
    if (lim > 0 && S.sessao.ativo >= lim && !DOC.querySelector('.veu')) { S.sessao.ativo = 0; lembreteAtivo(); }
    if (S.sessao.ativo % 30 === 0) salvar();
  }, 5000);
}

function registrarPWA() {
  /* tudo dentro de try: em alguns navegadores embutidos só de ler navigator.serviceWorker já dá erro */
  try {
    if (!G.navigator || !('serviceWorker' in navigator) || !/^https?:$/.test(G.location.protocol)) return;
    const tinha = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').catch(() => { /* sem service worker: o site funciona do mesmo jeito */ });
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!tinha || recarregando) return; recarregando = true;
      DOC.body.append(h('button', { class: 'faixa-atualizar', type: 'button', onclick: () => G.location.reload() }, 'Nova versão do parque pronta. Toque aqui para atualizar.'));
    });
  } catch (e) { /* sem service worker: o site funciona do mesmo jeito */ }
}
function instalar() {
  if (instalarEvt) { instalarEvt.prompt(); instalarEvt.userChoice.finally(() => { instalarEvt = null; emit('instalavel'); }); return; }
  if (ehIOS()) UI.janela({ titulo: 'Instalar no iPhone', corpo: h('div', null, h('p', null, 'No Safari, toque no botão de compartilhar (o quadrado com a seta para cima) e escolha “Adicionar à Tela de Início”.'), h('p', null, 'O parque abre em tela cheia e funciona mesmo sem internet.')), botoes: [{ rotulo: 'Entendi', tipo: 'verde' }] });
  else UI.janela({ titulo: 'Instalar o parque', corpo: h('div', null, h('p', null, 'Abra o menu do navegador (os três pontinhos) e escolha “Instalar app” ou “Adicionar à tela inicial”.'), h('p', null, 'O parque abre em tela cheia e funciona mesmo sem internet.')), botoes: [{ rotulo: 'Entendi', tipo: 'verde' }] });
}

/* tabela HTML simples para as janelas de regras */
function tabelaRegras(cab, linhas) {
  return '<table class="tabela-regras"><thead><tr>' + cab.map(c => '<th scope="col">' + c + '</th>').join('') + '</tr></thead><tbody>' +
    linhas.map(l => '<tr>' + l.map((c, i) => (i === 0 ? '<th scope="row">' + c + '</th>' : '<td>' + c + '</td>')).join('') + '</tr>').join('') + '</tbody></table>';
}
const esperar = ms => new Promise(r => setTimeout(r, reduzMovimento() ? Math.min(ms, 60) : ms));

function jogoTopo(montar, id, o) {
  const j = JOGOS[id];
  const rtpTxt = o && o.rtpTxt != null ? o.rtpTxt : fmt.pctT(MAT.rtpEfetivo(id, rtpDe(id)) * 100);
  const el = h('div', { class: 'jogo-topo' },
    h('a', { class: 'voltar', href: 'index.html', 'aria-label': 'Voltar ao parque', html: ic('voltar') }),
    h('div', { class: 'jogo-titulo' }, h('span', { class: 'jogo-emoji', 'aria-hidden': 'true' }, j.emoji), h('h1', null, j.nome)),
    h('div', { class: 'selo-rtp', title: 'Parte das moedas apostadas que volta aos jogadores, em média' }, h('b', null, rtpTxt), h('span', null, 'retorno')),
    h('button', { class: 'icone', type: 'button', 'aria-label': 'Como funciona', html: ic('ajuda'), onclick: () => UI.janela({ titulo: 'Como funciona o ' + j.nome, classe: 'janela--larga', corpo: (o && o.regras) || '', botoes: [{ rotulo: 'Entendi', tipo: 'verde' }] }) }));
  montar.prepend(el);
  return el;
}
/* barra de sessão: retorno observado nesta sessão */
function barraSessao(montar) {
  const el = h('div', { class: 'sessao', 'aria-live': 'off' });
  const att = () => { const s = S.sessao; el.innerHTML = s.r ? `Nesta sessão: <b>${s.r}</b> ${s.r === 1 ? 'rodada' : 'rodadas'} · apostado <b>${fmt.moedas(s.ap)}</b> · voltou <b>${fmt.moedas(s.pg)}</b> (${fmt.pct(s.ap ? s.pg / s.ap * 100 : 0, 1)})` : 'Nesta sessão: nenhuma rodada ainda.'; };
  att(); on('rodada', att); montar.append(el); return el;
}

/* ao abrir a página de um jogo: paga o que já estava decidido e devolve as rodadas ainda abertas */
function retomar(jogo) {
  const abertas = [];
  Eco.pendentes(jogo).forEach(p => {
    if (p.est === 'decidida') { const r = Eco.encerrar(p.id); if (r && r.pg > 0) UI.toast(`Sua rodada anterior terminou: voltaram ${fmt.moedas(r.pg)} moedas.`, 'moeda'); else if (r) UI.toast('Sua rodada anterior terminou sem prêmio.'); }
    else abertas.push(p);
  });
  return abertas;
}

function iniciar(o) {
  o = o || {}; pagina = o.pagina || o.jogo || '';
  carregar();
  Prem.passeVerificarTemporada(); garantirMissoes();
  Eco.fecharPendentes(o.jogo);
  DOC.body.insertAdjacentHTML('afterbegin', SPRITE);
  aplicarTema();
  { const rp = Prem.pagarRodaPendente(); if (rp) UI.toast(`Prêmio da roda do dia: ${rp.m ? fmt.num(rp.m) + ' moedas' : rp.b + (rp.b > 1 ? ' bilhetes' : ' bilhete')}.`, 'moeda'); }
  if (A.manutencao) { telaFechada('Parque fechado para manutenção', 'Estamos arrumando as barracas. Volte daqui a pouco!', '🛠️'); return false; }
  if (S.perfil.menor) { telaFechada('Este parque é para maiores de 18 anos', 'Volte quando fizer 18. Até lá, aproveite jogos próprios para a sua idade.', '🎈'); return false; }
  montarTopo(); montarRodape();
  on('saldo', d => atualizarTopo(d || 0));
  on('nivel', () => atualizarTopo(0)); on('bilhetes', () => atualizarTopo(0));
  ['presente', 'roda', 'missao', 'caixa', 'passe'].forEach(ev => on(ev, () => atualizarTopo(0)));
  on('semsaldo', () => {
    if (Eco.recarga.disponivel()) UI.janela({ titulo: 'Sem moedas?', corpo: h('p', null, `Pegue a recarga grátis de ${fmt.num(A.recarga.valor)} moedas e volte ao jogo.`), botoes: [{ rotulo: 'Agora não', tipo: 'papel' }, { rotulo: 'Pegar recarga', tipo: 'verde', fn: () => { if (Eco.recarga.pegar()) { Som.tocar('moeda'); } } }] });
    else if (Eco.recarga.aguardando()) UI.toast('A próxima recarga grátis sai em ' + fmt.tempo(Eco.recarga.restante()) + '.', 'moeda');
  });
  setInterval(() => atualizarTopo(0), 15000);
  G.addEventListener('storage', e => { if (e.key === CHAVE && e.newValue) { try { carregar(); atualizarTopo(0); emit('externo'); } catch (err) { /* ignora */ } } });
  G.addEventListener('beforeinstallprompt', e => { e.preventDefault(); instalarEvt = e; emit('instalavel'); });
  G.addEventListener('pointerdown', () => { if (Som.ctx && Som.ctx.state === 'suspended') Som.ctx.resume(); }, { passive: true });
  if (!S.perfil.idadeOk) portao();
  if (semArmazenamento) UI.toast('Seu navegador não está guardando o progresso. Saia do modo privado para não perder suas moedas.', 'erro');
  registrarPWA(); iniciarLembrete();
  return true;
}

/* ---------- Arte das barracas (SVG) ---------- */
const TINTA = '#121538', PAPEL = '#FFF4DA';
const so = (c, sw) => `stroke="${TINTA}" stroke-width="${sw || 3}" stroke-linejoin="round" stroke-linecap="round" fill="${c}"`;
const ARTE = {
  mines: `<g><rect x="14" y="40" width="26" height="26" rx="5" ${so('#2E3590')}/><rect x="80" y="14" width="26" height="26" rx="5" ${so('#2E3590')}/>
    <path d="M38 34l10-15h24l10 15-22 38z" ${so('#B5E8FB')}/><path d="M38 34h44M48 19l6 15 6 38 6-38 6-15M54 34l6-15 6 15" fill="none" stroke="${TINTA}" stroke-width="2.4" stroke-linejoin="round"/>
    <circle cx="92" cy="66" r="12" ${so('#1E2030')}/><path d="M98 56l5-6" stroke="${PAPEL}" stroke-width="3" stroke-linecap="round"/><circle cx="105" cy="48" r="3.4" fill="#FFB81F" stroke="${TINTA}" stroke-width="2"/><circle cx="88" cy="63" r="3" fill="#ffffff90"/></g>`,
  foguete: `<g><path d="M14 74C34 74 46 62 56 44" fill="none" stroke="#B5E8FB" stroke-width="3" stroke-dasharray="1 7" stroke-linecap="round"/>
    <g transform="rotate(42 62 46)"><path d="M56 62q-8 10-2 14l6-8 6 8q6-4-2-14z" ${so('#FFB81F')}/><path d="M60 8c13 12 13 34 8 54H52C47 42 47 20 60 8z" ${so(PAPEL)}/><path d="M53 48L43 62l11-3zM67 48l10 14-11-3z" ${so('#F0432F')}/><circle cx="60" cy="30" r="7" ${so('#3FB8E8')}/></g>
    <circle cx="96" cy="18" r="2.6" fill="${PAPEL}"/><circle cx="20" cy="26" r="2" fill="${PAPEL}"/><circle cx="104" cy="56" r="2" fill="${PAPEL}"/></g>`,
  plinko: `<g>${[[60, 12], [46, 26], [74, 26], [32, 40], [60, 40], [88, 40]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3.6" fill="${PAPEL}" stroke="${TINTA}" stroke-width="1.6"/>`).join('')}
    <circle cx="67" cy="30" r="9" ${so('#F0432F')}/><circle cx="64" cy="27" r="2.8" fill="#ffffffaa"/>
    ${['#F0432F', '#FFB81F', '#12B886', '#FFB81F', '#F0432F'].map((c, i) => `<rect x="${14 + i * 18.4}" y="66" width="16.4" height="18" rx="4" ${so(c, 2.6)}/>`).join('')}</g>`,
  dice: `<g><g transform="rotate(-12 44 48)"><rect x="22" y="26" width="42" height="42" rx="9" ${so(PAPEL)}/>${[[32, 36], [54, 36], [43, 47], [32, 58], [54, 58]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3.6" fill="${TINTA}"/>`).join('')}</g>
    <g transform="rotate(14 80 54)"><rect x="62" y="38" width="38" height="38" rx="8" ${so('#F0432F')}/>${[[72, 48], [81, 57], [90, 66]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3.4" fill="${PAPEL}"/>`).join('')}</g></g>`,
  roleta: `<g><circle cx="60" cy="48" r="38" ${so(PAPEL, 3)}/><g transform="rotate(-90 60 48)"><circle cx="60" cy="48" r="19" fill="none" stroke="#F0432F" stroke-width="38" stroke-dasharray="14.9 14.9"/><circle cx="60" cy="48" r="19" fill="none" stroke="#1E2030" stroke-width="38" stroke-dasharray="14.9 14.9" stroke-dashoffset="-14.9"/></g>
    <circle cx="60" cy="48" r="38" fill="none" stroke="${TINTA}" stroke-width="3"/><circle cx="60" cy="48" r="11" ${so('#12B886')}/><circle cx="60" cy="48" r="3.4" fill="${PAPEL}"/><path d="M60 3l-7 11h14z" ${so('#FFB81F', 2.6)}/><circle cx="82" cy="26" r="4" fill="${PAPEL}" stroke="${TINTA}" stroke-width="1.6"/></g>`,
  goal: `<g><path d="M10 74h100" stroke="#12B886" stroke-width="10" stroke-linecap="round"/><path d="M22 72V28h76v44" fill="#ffffff18" stroke="${PAPEL}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M22 40h76M22 52h76M22 64h76M38 28v44M54 28v44M70 28v44M86 28v44" stroke="${PAPEL}" stroke-width="1.2" opacity=".45"/>
    <circle cx="70" cy="58" r="16" ${so(PAPEL)}/><path d="M70 50l7 5-3 8h-8l-3-8z" fill="${TINTA}"/><path d="M70 50v-6M77 55l6-3M74 63l4 6M66 63l-4 6M63 55l-6-3" stroke="${TINTA}" stroke-width="2.4" stroke-linecap="round"/></g>`,
  hilo: `<g><g transform="rotate(-13 44 48)"><rect x="22" y="14" width="40" height="58" rx="7" ${so(PAPEL)}/><path d="M42 26l12 14H46v14h-8V40H30z" ${so('#12B886', 2.4)}/></g>
    <g transform="rotate(12 80 52)"><rect x="60" y="20" width="40" height="58" rx="7" ${so(PAPEL)}/><path d="M80 70L68 56h8V42h8v14h8z" ${so('#F0432F', 2.4)}/></g></g>`,
  hotline: `<g><path d="M60 8c6 16 28 24 28 48a28 28 0 0 1-56 0c0-12 8-18 12-26 2 8 8 10 10 8 3-10-1-18 6-30z" ${so('#FF7A1A')}/><path d="M60 38c4 10 15 15 15 27a15 15 0 0 1-30 0c0-8 6-12 9-18 2 4 4 4 6-9z" ${so('#FFB81F', 2.6)}/><ellipse cx="60" cy="68" rx="6" ry="8" fill="${PAPEL}"/></g>`,
  raspadinha: `<g><g transform="rotate(-8 60 48)"><rect x="16" y="20" width="88" height="54" rx="8" ${so('#12B886')}/><rect x="26" y="30" width="68" height="34" rx="4" ${so('#C9CED8', 2.6)}/>
    <path d="M30 60l12-26M42 60l12-26M54 60l12-26M66 60l12-26M78 60l12-26" stroke="#ffffff90" stroke-width="2.4"/><path d="M34 52q18-26 36-6" fill="none" stroke="#FFB81F" stroke-width="9" stroke-linecap="round"/><circle cx="62" cy="39" r="6.5" ${so('#FFB81F', 2.4)}/><path d="M58 48l22 4" stroke="#ffffff" stroke-width="2.2" opacity=".6"/></g><circle cx="98" cy="24" r="6" ${so('#FF7EB6', 2.4)}/></g>`,
  bingo: `<g>${[[40, 34, 15, '#F0432F', '7'], [78, 30, 15, '#FFB81F', '23'], [32, 68, 14, '#12B886', '50'], [68, 66, 16, '#7B5CFF', '68']].map(b => `<circle cx="${b[0]}" cy="${b[1]}" r="${b[2]}" ${so(b[3])}/><circle cx="${b[0]}" cy="${b[1]}" r="${b[2] - 6}" fill="${PAPEL}"/><text x="${b[0]}" y="${b[1] + 5}" text-anchor="middle" font-family="Bitter,serif" font-weight="900" font-size="${b[4].length > 1 ? 12 : 14}" fill="${TINTA}">${b[4]}</text>`).join('')}<circle cx="98" cy="60" r="9" ${so('#3FB8E8', 2.6)}/><circle cx="98" cy="60" r="4" fill="${PAPEL}"/></g>`
};
const arte = (id, extra) => `<svg viewBox="0 0 120 90" role="img" aria-label="${JOGOS[id].nome}" ${extra || ''}>${ARTE[id]}</svg>`;

/* ---------- Exportação ---------- */
G.Parque = {
  versao: VERSAO, A, MAT, SORT, Eco, Prem, UI, Som, Backup, JOGOS, ORDEM_JOGOS, TEMAS, AVATARES, RARIDADES,
  h, $, $$, ic, fmt, clamp, r2, dia, diasEntre, msAteAmanha, semanaId, on, emit,
  rand, randInt, sorteia, embaralha, porPeso, semente, u32,
  rtpDe, tabelaRegras, esperar, rtpTexto: id => fmt.pctT(MAT.rtpEfetivo(id, rtpDe(id)) * 100), arte, ARTE, pagar, iniciar, retomar, jogoTopo, barraSessao, instalar, instalado, ehIOS, reduzMovimento,
  estado: () => S, salvar, nivelInfo, nivelDeXp, xpTotalNivel, tituloDoNivel, nivelPasse,
  atualizarTopo, aplicarTema, atualizarSom, CHAVE,
  _testar: { estadoNovo, completar, carregar }
};

})();
