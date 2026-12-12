/* ═══════════════════════════════════════════════════════════════
   LAS VEGAS SEX SHOP · ÁRVORE DA META (Portal Equipe) — v70 · dezembro/2026
   Pedido da Madu (30/11): campanha de dezembro só com a árvore; raspadinha, bingo e Missão do Dia de novembro saem.
   Arquivo SEPARADO — fica DEPOIS de todos (o último da lista do Apps Script, depois do MISSAO e do RELATORIO).
   ───────────────────────────────────────────────────────────────
   COMO INSTALAR:
   1) Apps Script: Arquivos › + › Script › nome: ARVORE  (o último da lista)
   2) Cole este arquivo inteiro e salve.
   3) Implantar › Gerenciar implantações › lápis › Nova versão › Implantar.
   ───────────────────────────────────────────────────────────────
   REGRAS:
   • Bateu o valor do dia (soma da aba Vendas, todas as lojas) = 1 bolinha na árvore. Domingo e 25/12 não contam.
   • A cada 4 bolinhas suas, abre 1 bolinha surpresa da SUA caixinha (iguais para todas, sem repetir).
     O sorteio é feito AQUI no servidor e vai para a aba CampPremios (tipo "arvore") — a administração entrega.
   • No primeiro acesso a partir do dia "inicio", desliga sozinho raspadinha, bingo e Missão do Dia
     (Administração › Campanha › Jogos) e acerta o valor do dia e as metas (40 / 50 / 60 mil). Dá para religar lá mesmo.
   • GUIRLANDA DO PÓS-VENDA (no lugar da Hora de Ouro, pedido de 30/11): cada vendedora faz o pós-venda das clientes
     que ELA atendeu. Dia trabalhado (venda, pós-venda ou ponto batido) sem nenhuma cliente dela atrasada na lista de pós-venda = 1 bolinha na guirlanda
     da semana (seg–sáb). 5 bolinhas na semana — ou, quando a semana acaba, todos os dias trabalhados — = 1 raspadinha
     (prêmios da raspadinha da Administração › Campanha, sem o "tente amanhã").
   Config › arvore guarda as regras (JSON).
   ═══════════════════════════════════════════════════════════════ */

var ARV_PADRAO = {
  ativa: true,
  mostrar_desde: '2026-11-30',
  inicio: '2026-12-01',
  fim: '2026-12-31',
  valor_dia: 1800,
  meta: { meta: 40000, super: 50000, hiper: 60000 },
  por: 4,
  fora_dias: ['2026-12-25'],
  desliga: ['raspadinha', 'bingo', 'missao', 'ouro'],
  guirlanda: { ativa: true, por_semana: 5, minimo_dias: 3 },
  caixinha: [
    { emoji: '🍫', nome: 'Chocolate', qtd: 2 },
    { emoji: '⏰', nome: 'Sair 1h mais cedo', qtd: 1 },
    { emoji: '🌅', nome: 'Entrar 1h mais tarde', qtd: 1 },    // 02/12: era '2h de almoço' (agora todas têm 2h)
    { emoji: '🎁', nome: 'Prêmio surpresa', qtd: 1 }
  ],
  aplicado: false
};
CONFIG_PADRAO.push(['arvore', JSON.stringify(ARV_PADRAO), 'Árvore da Meta (JSON): inicio/fim, valor_dia, por (bolinhas por surpresa), caixinha (prêmios e quantidade, iguais para cada vendedora), fora_dias, desliga (jogos que saem quando a árvore começa)']);

function arvCfg_() {
  var c = cfgJson_('arvore', {}) || {}, o = JSON.parse(JSON.stringify(ARV_PADRAO));
  for (var k in c) o[k] = c[k];
  o.valor_dia = Number(o.valor_dia) || ARV_PADRAO.valor_dia;
  o.por = Math.max(1, Math.round(Number(o.por) || 5));
  o.fora_dias = Array.isArray(o.fora_dias) ? o.fora_dias : [];
  o.desliga = Array.isArray(o.desliga) ? o.desliga : [];
  o.caixinha = (Array.isArray(o.caixinha) ? o.caixinha : ARV_PADRAO.caixinha).filter(function (p) { return p && String(p.nome || '').trim() && Number(p.qtd) > 0; });
  return o;
}
/* a árvore aparece de 'mostrar_desde' (prévia vazia) até 7 dias depois do fim; as bolinhas e o desligamento dos jogos só valem a partir do 'inicio' */
function arvLigada_(cfg) { var h = hoje_(); return !!cfg.ativa && h >= String(cfg.mostrar_desde || cfg.inicio) && h <= campDia_(cfg.fim, 7); }
function arvComecou_(cfg) { return hoje_() >= cfg.inicio; }
function arvDiaConta_(cfg, d) { return d >= cfg.inicio && d <= cfg.fim && d <= hoje_() && new Date(d + 'T12:00:00Z').getUTCDay() !== 0 && cfg.fora_dias.indexOf(d) < 0; }
function arvTotal_(cfg) { return cfg.caixinha.reduce(function (s, p) { return s + Math.round(Number(p.qtd)); }, 0); }
function arvRef_(cfg, n) { return cfg.inicio.slice(0, 7) + '-A' + n; }
function arvMinhas_(cfg, eid, premios) {
  var pre = cfg.inicio.slice(0, 7) + '-A';
  return premios.filter(function (p) { return p.tipo === 'arvore' && p.colaboradora_id === eid && String(p.ref).indexOf(pre) === 0; });
}
function arvDias_(cfg, vendas, eid) {
  var dia = campVendasDia_(vendas, eid), out = [];
  for (var d in dia) if (arvDiaConta_(cfg, d) && dia[d] >= cfg.valor_dia - 0.009) out.push(d);
  return out.sort();
}
function arvConta_(cfg, eid, vendas, premios) {
  var dias = arvDias_(cfg, vendas, eid), abertas = arvMinhas_(cfg, eid, premios), total = arvTotal_(cfg);
  var ganhas = Math.min(Math.floor(dias.length / cfg.por), total);
  return { dias: dias, bolinhas: dias.length, abertas: abertas, ganhas: ganhas, liberadas: Math.max(0, ganhas - abertas.length), total: total };
}

/* liga a árvore uma vez: desliga os jogos de novembro e acerta valor do dia e meta da campanha */
function arvAplicar_(cfg) {
  if (cfg.aplicado || !arvLigada_(cfg) || !arvComecou_(cfg)) return;
  comTrava_(function () {
    var atual = cfgJson_('arvore', {}) || {};
    if (atual.aplicado) return;
    var jg = cfgJson_('camp_jogos', {}) || {};
    cfg.desliga.forEach(function (k) { if (k !== 'missao') jg[k] = false; });
    setCfg_('camp_jogos', JSON.stringify(jg));
    if (cfg.desliga.indexOf('missao') >= 0) { var am = cfgJson_('missao', {}) || {}; am.ativa = false; setCfg_('missao', JSON.stringify(am)); try { _missMemo = null; } catch (e1) {} }
    var cp = cfgJson_('campanha', {}) || {};
    cp.ativa = true; cp.valor_dia = cfg.valor_dia; cp.inicio = cfg.inicio;
    if (cfg.meta && typeof cfg.meta === 'object') { var mt = cp.meta || {}; ['meta', 'super', 'hiper'].forEach(function (k) { if (Number(cfg.meta[k]) > 0) mt[k] = Number(cfg.meta[k]); }); cp.meta = mt; }
    setCfg_('campanha', JSON.stringify(cp));
    atual.aplicado = true; setCfg_('arvore', JSON.stringify(atual));
    log_('Sistema', 'árvore da meta', 'ligada · desligou ' + cfg.desliga.join(', ') + ' · valor do dia ' + cfg.valor_dia);
  });
  cfg.aplicado = true;
}

function arvResumo_(c, cfg, ctx) {
  var part = campParticipantes_(campCfg_()), eu = arvConta_(cfg, c.id, ctx.vendas, ctx.premios);
  return {
    valor_dia: cfg.valor_dia, por: cfg.por, inicio: cfg.inicio, fim: cfg.fim, total: eu.total,
    bolinhas: eu.bolinhas, dias: eu.dias, liberadas: eu.liberadas, abertas: eu.abertas.length,
    surpresas: eu.abertas.map(campPremioPub_),
    equipe: part.map(function (x) {
      return { id: x.id, nome: campPrimeiro_(x.nome), cor: x.cor || '', dias: arvDias_(cfg, ctx.vendas, x.id) };
    })
  };
}

function arvAbrir_(c) {
  return comTrava_(function () {
    var cfg = arvCfg_();
    if (!arvLigada_(cfg)) throw new Error('A árvore não está ligada agora');
    var ccfg = campCfg_();
    if (ccfg.fora.indexOf(c.id) >= 0) throw new Error('Você não está participando dos jogos deste mês');
    var premios = ler_('CampPremios'), conta = arvConta_(cfg, c.id, ler_('Vendas'), premios);
    if (conta.liberadas <= 0) throw new Error('Ainda não tem bolinha surpresa para abrir. Faltam ' + (cfg.por - conta.bolinhas % cfg.por) + ' bolinha(s).');
    var resta = [];
    cfg.caixinha.forEach(function (p) { for (var i = 0; i < Math.round(Number(p.qtd)); i++) resta.push(p); });
    conta.abertas.forEach(function (a) {
      for (var i = 0; i < resta.length; i++) if ((resta[i].emoji ? resta[i].emoji + ' ' : '') + resta[i].nome === a.premio) { resta.splice(i, 1); break; }
    });
    if (!resta.length) throw new Error('A sua caixinha já foi toda aberta 🏆');
    var esc = resta[Math.floor(Math.random() * resta.length)], n = conta.abertas.length + 1;
    var p = { id: 'A|' + c.id + '|' + arvRef_(cfg, n), tipo: 'arvore', colaboradora_id: c.id, colaboradora: c.nome, ref: arvRef_(cfg, n),
              premio: (esc.emoji ? esc.emoji + ' ' : '') + esc.nome, nada: 'NÃO', status: 'entregar', criado_em: agora_(), entregue_em: '', entregue_por: '' };
    gravar_('CampPremios', p);
    log_(c.nome, 'árvore da meta', p.ref + ' · ' + p.premio);
    return { ok: true, premio: campPremioPub_(p) };
  });
}


/* ═════════ GUIRLANDA DO PÓS-VENDA ═════════ */
/* quem não está na campanha (fora) mas entra só na guirlanda — ex.: a gerente, que atende de vez em quando (02/12/2026) */
var GUI_EXTRAS_PADRAO = ['sabrynna'];
function guiExtra_(cfg, c) { var g = (cfg && cfg.guirlanda) || {}, ex = Array.isArray(g.extras) ? g.extras : GUI_EXTRAS_PADRAO; return !!c && ex.indexOf(c.id) >= 0; }
function guiCfg_(cfg) { var g = cfg.guirlanda || {}; return { ativa: g.ativa !== false, por: Math.max(1, Number(g.por_semana) || 5), minimo: Math.max(1, Number(g.minimo_dias) || 3) }; }
function guiDif_(a, b) { return Math.round((new Date(String(b).slice(0, 10) + 'T12:00:00Z') - new Date(String(a).slice(0, 10) + 'T12:00:00Z')) / 864e5); }
function guiJanela_() { try { if (typeof pvCfg_ === 'function') return pvCfg_(); } catch (e) {} return { de: 2, ate: 7 }; }
function guiTel_(t) { try { if (typeof fidTel_ === 'function') return fidTel_(t); } catch (e) {} return String(t || '').replace(/\D/g, ''); }
/* tudo o que a conta precisa, lido uma vez só */
function guiCtx_() {
  var tel = {}; ler_('Clientes').forEach(function (k) { if (k.ativo !== 'NÃO' && /^\d{10,11}$/.test(guiTel_(k.tel))) tel[k.id] = 1; });
  var pv = {}, feitoPor = {};
  ler_('Contatos').forEach(function (r) {
    if (r.tipo !== 'posvenda') return;
    var d = String(r.data).slice(0, 10);
    (pv[r.cliente_id] = pv[r.cliente_id] || []).push(d);
    feitoPor[String(r.por) + '|' + d] = 1;
  });
  /* 12/12/2026: dia com ponto batido também conta como dia trabalhado (antes só venda ou pós-venda — a quarta 09/12 da Sabrynna virou "folga") */
  var ponto = {}; try { ler_('Pontos').forEach(function (p) { if (p.tipo !== 'folga' && String(p.entrada || '').trim()) ponto[p.colaboradora_id + '|' + String(p.data).slice(0, 10)] = 1; }); } catch (e) {}
  return { pdv: ler_('VendasPDV'), tel: tel, pv: pv, feitoPor: feitoPor, ponto: ponto, jan: guiJanela_(), premios: ler_('CampPremios') };
}
function guiSemana_(cfg, c, semana, ctx) {
  var g = guiCfg_(cfg), hoje = hoje_(), minhas = [], vendeu = {};
  ctx.pdv.forEach(function (v) {
    if (v.colaboradora_id !== c.id || v.status === 'cancelada') return;
    var d = String(v.data).slice(0, 10); vendeu[d] = 1;
    if (v.cliente_id && ctx.tel[v.cliente_id]) minhas.push({ d: d, cli: v.cliente_id });
  });
  var dias = [], ok = 0, trab = 0, pendHoje = 0;
  for (var i = 0; i < 6; i++) {
    var D = campDia_(semana, i), x = { d: D, st: 'futuro', pend: 0 };
    if (D < cfg.inicio || D > cfg.fim) x.st = 'fora';
    else if (D <= hoje) {
      var pend = minhas.filter(function (m) {
        var n = guiDif_(m.d, D); if (n < ctx.jan.de || n > ctx.jan.ate) return false;
        return !(ctx.pv[m.cli] || []).some(function (q) { return q >= m.d && q <= D; });
      });
      var seen = {}; pend = pend.filter(function (m) { if (seen[m.cli]) return false; seen[m.cli] = 1; return true; });
      x.pend = pend.length;
      var trabalhou = !!vendeu[D] || !!ctx.feitoPor[c.nome + '|' + D] || !!(ctx.ponto && ctx.ponto[c.id + '|' + D]);
      if (D === hoje) { x.st = pend.length ? 'hoje' : (trabalhou ? 'ok' : 'hoje'); pendHoje = pend.length; }
      else x.st = !trabalhou ? 'folga' : pend.length ? 'perdeu' : 'ok';
      if (x.st === 'ok') ok++;
      if (trabalhou || D === hoje) trab++;
    }
    dias.push(x);
  }
  var fechada = hoje > campDia_(semana, 5);
  var liberada = ok >= g.por || (fechada && trab >= g.minimo && ok === trab);
  var ref = semana.slice(0, 8) + 'G' + semana.slice(8, 10);    // 2026-12-G07 (o admin mostra "Guirlanda · semana de 07/12")
  var feito = ctx.premios.filter(function (p) { return p.tipo === 'guirlanda' && p.colaboradora_id === c.id && p.ref === ref; })[0];
  return { semana: semana, ref: ref, dias: dias, ok: Math.min(ok, g.por), por: g.por, pend_hoje: pendHoje, fechada: fechada, liberada: liberada && !feito, premio: feito ? campPremioPub_(feito) : null };
}
function guiResumo_(cfg, c, ctx) {
  var hoje = hoje_(), atual = campSemana_(hoje), out = [], s = campSemana_(cfg.inicio);
  for (; s <= atual && s <= cfg.fim; s = campDia_(s, 7)) out.push(guiSemana_(cfg, c, s, ctx));
  var esta = out.length && out[out.length - 1].semana === atual ? out[out.length - 1] : guiSemana_(cfg, c, atual, ctx);
  return { atual: esta, raspar: out.filter(function (w) { return w.liberada; }).map(function (w) { return w.semana; }),
           premios: out.filter(function (w) { return w.premio; }).map(function (w) { return w.premio; }) };
}
function guiRaspar_(c, semana) {
  return comTrava_(function () {
    var cfg = arvCfg_();
    if (!arvLigada_(cfg) || !guiCfg_(cfg).ativa) throw new Error('A guirlanda não está ligada agora');
    if (campCfg_().fora.indexOf(c.id) >= 0 && !guiExtra_(cfg, c)) throw new Error('Você não está participando dos jogos deste mês');
    var w = guiSemana_(cfg, c, campSemana_(String(semana || hoje_())), guiCtx_());
    if (w.premio) return { ok: true, repetida: true, premio: w.premio };
    if (!w.liberada) throw new Error('A raspadinha dessa semana ainda não foi liberada');
    var lista = (campCfg_().raspadinha.premios || []).filter(function (p) { return p.ativo !== false && Number(p.peso) > 0 && !p.nada; });
    if (!lista.length) throw new Error('A administração ainda não cadastrou os prêmios da raspadinha');
    var tot = lista.reduce(function (s, p) { return s + Number(p.peso); }, 0), sorte = Math.random() * tot, esc = lista[lista.length - 1];
    for (var i = 0; i < lista.length; i++) { sorte -= Number(lista[i].peso); if (sorte < 0) { esc = lista[i]; break; } }
    var p = { id: 'G|' + c.id + '|' + w.semana, tipo: 'guirlanda', colaboradora_id: c.id, colaboradora: c.nome, ref: w.ref,
              premio: (esc.emoji ? esc.emoji + ' ' : '') + esc.nome, nada: 'NÃO', status: 'entregar', criado_em: agora_(), entregue_em: '', entregue_por: '' };
    gravar_('CampPremios', p);
    log_(c.nome, 'guirlanda do pós-venda', w.semana + ' · ' + p.premio);
    return { ok: true, premio: campPremioPub_(p) };
  });
}

/* ───────── vai junto no pacote da campanha ───────── */
var _arvCampResumo = campResumo_;
campResumo_ = function (c) {
  var cfg = null;
  try { cfg = arvCfg_(); arvAplicar_(cfg); } catch (e0) {}
  var o = _arvCampResumo(c);
  try {
    if (cfg && arvLigada_(cfg) && o.ativa) {
      o.jogos = o.jogos || {};
      o.jogos.arvore = true;
      if (arvComecou_(cfg)) {
        cfg.desliga.forEach(function (k) { o.jogos[k] = false; });
        if (cfg.desliga.indexOf('raspadinha') >= 0) o.raspadinhas = [];
        if (cfg.desliga.indexOf('bingo') >= 0) { delete o.bingo; o.bingo_novos = []; }
      }
      if (o.participa) o.arvore = arvResumo_(c, cfg, { vendas: ler_('Vendas'), premios: ler_('CampPremios') });
      if ((o.participa || guiExtra_(cfg, c)) && guiCfg_(cfg).ativa) { try { o.jogos.guirlanda = true; o.guirlanda = guiResumo_(cfg, c, guiCtx_()); } catch (eg) { o.guirlanda = { erro: String(eg && eg.message || eg) }; } }
    }
  } catch (e) { o.arvore = { erro: String(e && e.message || e) }; }
  return o;
};

/* ───────── ação da equipe: a = 'campanha', op = 'arvore' ───────── */
var _arvRodar = rodar_;
rodar_ = function (req) {
  if (req && req.a === 'campanha' && (req.op === 'arvore' || req.op === 'guirlanda')) {
    try { var c = checarColab_(req), r = req.op === 'arvore' ? arvAbrir_(c) : guiRaspar_(c, req.semana); r.campanha = campResumo_(c); return r; }
    catch (e) { return { ok: false, erro: String(e && e.message || e) }; }
  }
  return _arvRodar(req);
};
