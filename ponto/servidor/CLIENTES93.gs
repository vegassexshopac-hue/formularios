/* ═══════════════════════════════════════════════════════════════
   LAS VEGAS SEX SHOP · CLIENTES (Portal Equipe) — v93c (12/12/2026)
   Pedido da Madu: na ficha da cliente, "aparecer as últimas compras, tanto do PDV quanto do site".
   A ficha (POSVENDA.gs › pvFicha_) já trazia portal + Kommo lançada + sistema antigo.
   Aqui entram também os PEDIDOS DO SITE (aba VendasSite), ligados à cliente pelo WhatsApp:
   só pedido pago e não cancelado. Entram no histórico, nos números (compras, já gastou, ticket,
   última compra) e em "o que ela mais leva". Não mexe em selo nem cashback.
   Arquivo SEPARADO — fica no FIM da lista (depois de todos). Precisa do POSVENDA, FIDELIDADE e SITE.
   ───────────────────────────────────────────────────────────────
   COMO INSTALAR: Arquivos › + › Script › nome: CLIENTES93 › colar › salvar ›
   Implantar › Gerenciar implantações › lápis › Nova versão › Implantar.
   ═══════════════════════════════════════════════════════════════ */

function cl93SiteDoCliente_(c) {
  var tel = fidTel_(c.tel); if (!/^\d{10,11}$/.test(tel)) return [];
  var linhas = ler_('VendasSite').filter(function (v) {
    if (fidTel_(v.cliente_tel) !== tel) return false;
    if (/cancel|void|refund/i.test(String(v.status || '') + ' ' + String(v.pagamento_status || ''))) return false;
    return /^(paid|authorized)$/.test(String(v.pagamento_status || ''));
  });
  if (!linhas.length) return [];
  return linhas.map(function (v) {
    var it = []; try { it = siteItens_(fidJson_(v.itens, [])); } catch (e) { it = fidJson_(v.itens, []); }
    return { origem: 'site', data: String(v.data || v.criada_em || '').slice(0, 10), hora: String(v.hora || '').slice(0, 5), loja: '', numero: Number(v.numero) || 0, vendedora: '',
             total: fidR2_(v.total), pagamento: v.pagamento || '',
             itens: (it || []).map(function (i) { return { id: i.produto_id || '', cod: i.codigo || '', nome: i.nome || '', qtd: Number(i.qtd) || 1 }; }) };
  }).filter(function (x) { return /^\d{4}-\d{2}-\d{2}$/.test(x.data); });
}

var _cl93Ficha = pvFicha_;
pvFicha_ = function (id) {
  var r = _cl93Ficha(id), f = r && r.ficha;
  if (!f) return r;
  f.site_ok = true;
  try {
    var c = ler_('Clientes').filter(function (x) { return x.id === f.id; })[0], site = c ? cl93SiteDoCliente_(c) : [];
    if (!site.length) return r;
    var gasto = (Number(f.gasto) || 0), n = (Number(f.compras) || 0) + site.length;
    site.forEach(function (v) { gasto += v.total; });
    f.compras = n; f.gasto = fidR2_(gasto); f.ticket = n ? fidR2_(gasto / n) : 0; f.compras_site = site.length;
    f.historico = (f.historico || []).concat(site).sort(function (a, b) { var x = a.data + ' ' + a.hora, y = b.data + ' ' + b.hora; return x < y ? 1 : x > y ? -1 : 0; }).slice(0, 60);
    f.historico_total = (Number(f.historico_total) || 0) + site.length;
    var ult = f.historico.length ? f.historico[0].data : f.ultima;
    if (ult && (!f.ultima || ult > f.ultima)) { f.ultima = ult; f.dias_ultima = relDias_(ult, hoje_()); }
    // "o que ela mais leva": soma os produtos do site
    var mapa = {}; (f.top || []).forEach(function (p) { mapa[norm_(p.nome)] = p; });
    site.forEach(function (v) { v.itens.forEach(function (i) { var k = norm_(i.nome); if (!k) return; var p = mapa[k] || (mapa[k] = { nome: i.nome, id: i.id || '', cod: i.cod || '', vezes: 0, qtd: 0, ultima: '' }); p.vezes++; p.qtd += i.qtd; if (v.data > p.ultima) p.ultima = v.data; if (i.id && !p.id) p.id = i.id; }); });
    f.top = Object.keys(mapa).map(function (k) { return mapa[k]; }).sort(function (a, b) { return b.vezes - a.vezes || b.qtd - a.qtd || (a.ultima < b.ultima ? 1 : -1); }).slice(0, 8);
  } catch (e) { f.site_erro = String(e && e.message || e); }
  return r;
};


/* ═══════════════════════════════════════════════════════════════
   v94 (12/12/2026) — as 7 melhorias aprovadas pela Madu
   1) Radar de reposição no Pós-venda  · 2) Anotações da equipe na ficha · 3) Placar: sugestão que virou venda
   4) Frase de abordagem com IA        · 5) (aniversário: só tela)       · 6) "Quem leva isso também leva"
   7) Selo de cliente especial
   Ações: {a:'clientes', eid, pin…, op} (equipe) · {a:'admClientes', adminPin…, op} (administração)
   ═══════════════════════════════════════════════════════════════ */
ABAS.NotasClientes = ['id', 'cliente_id', 'cliente', 'tipo', 'texto', 'por', 'quando', 'ativo'];
ABAS.SugestoesVendidas = ['id', 'data', 'quando', 'colaboradora_id', 'colaboradora', 'cliente_id', 'venda', 'produto_id', 'produto', 'valor', 'tipo'];
var CL93_PADRAO = { radar_max: 60, radar_ate: 180, radar_pausa: 30, radar_recente: 10, vip_pct: 10, vip_min: 3, ia_modelo: 'claude-haiku-5-5',
  /* v95 (parâmetros na Administração): quanto dura cada tipo de produto (dias) e o que a equipe pode */
  dura_lubrificante: 45, dura_excitante: 45, dura_retardante: 45, dura_massagem: 60, dura_perfume: 60, dura_higienizador: 90, dura_preservativo: 30,
  comanda: 1, vendas_equipe: 1, editar_equipe: 1, aniv_equipe: 0, ia: 1 };
CONFIG_PADRAO.push(['clientes', JSON.stringify(CL93_PADRAO), 'Clientes (JSON): radar_max = tamanho da lista de reposição · radar_ate = até quantos dias · radar_pausa = dias sem chamar de novo · vip_pct = % das que mais compram · vip_min = mínimo de compras · ia_modelo']);
function cl93Cfg_() { var c = cfgJson_('clientes', {}) || {}, o = {}; for (var k in CL93_PADRAO) o[k] = (c[k] != null && c[k] !== '') ? (typeof CL93_PADRAO[k] === 'number' ? (isNaN(Number(c[k])) ? CL93_PADRAO[k] : Number(c[k])) : String(c[k])) : CL93_PADRAO[k]; return o; }

/* famílias de produto (igual ao app93.js) — só as que acabam entram no radar */
var CL93_FAM = [
  ['brinquedo', /vibrador|vibro\b|plug\b|dildo|protese|masturbador|sugador|bullet|rabbit|varinha|capa peniana|cinta peniana|strap/],
  ['higienizador', /higieniz|toy ?clean|limpador de|cleaner/],
  ['preservativo', /preservativ|camisinha/],
  ['lubrificante', /lubrific|deslizante|\blub\b|siliconad/],
  ['retardante', /retard|prolong|dessensibil|anestes/],
  ['excitante', /excit|\bhot\b|\bice\b|esquenta|esfria|vibra(nte)? liquid|eletriz|sensibiliz|orgasm|adstring|apert|pulsa|choque|formiga/],
  ['perfume', /perfume|colonia|feromon|body ?splash|desodorante|sabonete|hidratante|clareador|depila/],
  ['massagem', /massag|\bvela\b|oleo|beijav|comest|bolinha|capsula|calda|gel /]
];
var CL93_DURA = { lubrificante: 45, excitante: 45, retardante: 45, massagem: 60, perfume: 60, higienizador: 90, preservativo: 30 };
function cl93Dura_(rc) { var o = {}; for (var f in CL93_DURA) { var v = Number(rc['dura_' + f]); o[f] = v >= 7 && v <= 365 ? Math.round(v) : CL93_DURA[f]; } return o; }
function cl93Fam_(nome, cat) {
  var t = ' ' + norm_(String(nome || '') + ' ' + String(cat || '')).replace(/[^a-z0-9]+/g, ' ') + ' ';
  for (var i = 0; i < CL93_FAM.length; i++) if (CL93_FAM[i][1].test(t)) return CL93_FAM[i][0];
  return '';
}
function cl93SitePago_(v) { return !/cancel|void|refund/i.test(String(v.status || '') + ' ' + String(v.pagamento_status || '')) && /^(paid|authorized)$/.test(String(v.pagamento_status || '')); }

/* ═════════ 1) radar de reposição ═════════ */
function cl93Radar_() {
  var hoje = hoje_(), rc = cl93Cfg_(), DURA = cl93Dura_(rc);
  var cl = ler_('Clientes').filter(function (c) { return c.ativo !== 'NÃO' && /^\d{10,11}$/.test(fidTel_(c.tel)); });
  var cat = {}; ler_('Produtos').forEach(function (p) { cat[p.id] = p; });
  var porCli = {}, porTel = {};
  ler_('VendasPDV').forEach(function (v) { if (v.cliente_id && v.status !== 'cancelada' && /^\d{4}-\d{2}-\d{2}/.test(v.data || '')) (porCli[v.cliente_id] = porCli[v.cliente_id] || []).push(v); });
  try { ler_('VendasSite').forEach(function (v) { if (!cl93SitePago_(v)) return; var t = fidTel_(v.cliente_tel); if (t) (porTel[t] = porTel[t] || []).push(v); }); } catch (e) {}
  var chamou = {}, feitos = {};
  ler_('Contatos').forEach(function (r) {
    if (r.tipo === 'repor') feitos[r.cliente_id + '|' + r.ref] = 1;
    if (!chamou[r.cliente_id] || String(r.data) > chamou[r.cliente_id]) chamou[r.cliente_id] = String(r.data);
  });
  var lista = [];
  cl.forEach(function (c) {
    if (chamou[c.id] && relDias_(chamou[c.id], hoje) < rc.radar_pausa) return;      // alguém já falou com ela há pouco
    var fams = {}, ultimaCompra = '', ultVend = null;
    var ver = function (data, itens, v) {
      data = String(data).slice(0, 10); if (data > ultimaCompra) { ultimaCompra = data; ultVend = v; }
      (itens || []).forEach(function (i) {
        var p = cat[i.id || i.produto_id] || null, nome = p ? p.nome : i.nome, f = cl93Fam_(nome, p ? p.categoria : i.cat);
        if (!DURA[f]) return;
        var o = fams[f] || (fams[f] = { dias: {}, ult: '', nome: '' });
        o.dias[data] = 1; if (data >= o.ult) { o.ult = data; o.nome = nome; }
      });
    };
    (porCli[c.id] || []).forEach(function (v) { ver(v.data, fidJson_(v.itens, []), v); });
    (porTel[fidTel_(c.tel)] || []).forEach(function (v) { ver(v.data || v.criada_em, fidJson_(v.itens, []), null); });
    if (ultimaCompra && relDias_(ultimaCompra, hoje) < rc.radar_recente) return;                 // acabou de comprar: é pós-venda, não reposição
    var melhor = null;
    for (var f in fams) {
      var o = fams[f], ds = Object.keys(o.dias).sort(), dias = relDias_(o.ult, hoje), ritmo = DURA[f];
      if (ds.length >= 2) ritmo = Math.max(15, Math.min(180, Math.round(relDias_(ds[0], o.ult) / (ds.length - 1))));
      if (dias < Math.max(20, ritmo * 0.8) || dias > rc.radar_ate) continue;
      if (feitos[c.id + '|' + f + '|' + o.ult]) continue;
      var x = { id: c.id, nome: c.nome, produto: o.nome, familia: f, dias: dias, vezes: ds.length, ultima: o.ult, ref: f + '|' + o.ult,
                colaboradora_id: ultVend ? ultVend.colaboradora_id : '', vendedora: ultVend ? String(ultVend.colaboradora || '').split(' ')[0] : '' };
      if (!melhor || x.vezes > melhor.vezes || (x.vezes === melhor.vezes && x.dias < melhor.dias)) melhor = x;
    }
    if (melhor) lista.push(melhor);
  });
  lista.sort(function (a, b) { return b.vezes - a.vezes || a.dias - b.dias; });
  return lista.slice(0, rc.radar_max);
}
function cl93RadarFeito_(req, por) {
  if (!req.cliente_id || !req.ref) throw new Error('Faltou a cliente');
  return relTrava_(function () {
    var ja = ler_('Contatos').filter(function (r) { return r.tipo === 'repor' && r.cliente_id === req.cliente_id && r.ref === String(req.ref); })[0];
    if (req.desfazer) { if (ja) aba_('Contatos').deleteRow(ja._linha); return { ok: true }; }
    if (ja) return { ok: true, ja: { por: ja.por, quando: ja.quando } };
    var c = ler_('Clientes').filter(function (x) { return x.id === req.cliente_id; })[0];
    gravar_('Contatos', { id: 'R' + new Date().getTime() + Math.floor(Math.random() * 1e3), cliente_id: req.cliente_id, cliente: c ? c.nome : '', tipo: 'repor', ref: String(req.ref), data: hoje_(), quando: agora_(), por: por });
    return { ok: true };
  });
}
/* WhatsApp da cliente para a reposição: devolve o número na hora do toque e registra quem chamou */
function cl93RadarZap_(req, por) {
  var c = ler_('Clientes').filter(function (x) { return x.id === String(req.cliente_id || '') && x.ativo !== 'NÃO'; })[0];
  if (!c) throw new Error('Cliente não encontrada');
  var tel = fidTel_(c.tel); if (!/^\d{10,11}$/.test(tel)) throw new Error('Essa cliente está sem WhatsApp no cadastro.');
  var r = cl93RadarFeito_({ cliente_id: c.id, ref: req.ref }, por);
  log_(por, 'reposição', c.nome);
  var cash = null; try { cash = pvCash_(c, fidIndice_(null, ler_('Clientes').filter(function (x) { return x.ativo !== 'NÃO'; })), fidCfg_()); } catch (e) {}
  return { ok: true, id: c.id, nome: c.nome, tel: tel, cashback: cash, ja: r.ja || null };
}

/* ═════════ 2) anotações da equipe ═════════ */
var CL93_NOTAS = ['tamanho', 'gosta', 'nao_gosta', 'presente', 'obs'];
function cl93Notas_(cliId) {
  return ler_('NotasClientes').filter(function (n) { return n.cliente_id === cliId && n.ativo !== 'NÃO'; })
    .map(function (n) { return { id: n.id, tipo: n.tipo, texto: n.texto, por: String(n.por || '').split(' ')[0], quando: String(n.quando || '').slice(0, 10) }; })
    .sort(function (a, b) { return CL93_NOTAS.indexOf(a.tipo) - CL93_NOTAS.indexOf(b.tipo) || (a.quando < b.quando ? 1 : -1); });
}
function cl93Nota_(req, por) {
  var tipo = CL93_NOTAS.indexOf(req.tipo) >= 0 ? req.tipo : 'obs', texto = String(req.texto || '').replace(/\s+/g, ' ').trim().slice(0, 160);
  if (!texto) throw new Error('Escreva a anotação');
  var c = ler_('Clientes').filter(function (x) { return x.id === String(req.cliente_id || '') && x.ativo !== 'NÃO'; })[0];
  if (!c) throw new Error('Cliente não encontrada');
  return relTrava_(function () {
    if (ler_('NotasClientes').filter(function (n) { return n.cliente_id === c.id && n.ativo !== 'NÃO'; }).length >= 30) throw new Error('Essa cliente já tem muitas anotações. Apague alguma antiga.');
    gravar_('NotasClientes', { id: 'N' + new Date().getTime() + Math.floor(Math.random() * 1e3), cliente_id: c.id, cliente: c.nome, tipo: tipo, texto: texto, por: por, quando: agora_(), ativo: 'SIM' });
    log_(por, 'anotação na cliente', c.nome + ' · ' + tipo);
    return { ok: true, notas: cl93Notas_(c.id) };
  });
}
function cl93NotaApagar_(req, por) {
  return relTrava_(function () {
    var n = ler_('NotasClientes').filter(function (x) { return x.id === String(req.id || ''); })[0];
    if (!n) throw new Error('Anotação não encontrada');
    n.ativo = 'NÃO'; gravar_('NotasClientes', n); log_(por, 'apagou anotação da cliente', n.cliente + ' · ' + n.texto);
    return { ok: true, notas: cl93Notas_(n.cliente_id) };
  });
}

/* ═════════ 3) placar: sugestão que virou venda ═════════ */
var _cl93VenderDentro = pdvVenderDentro_;
pdvVenderDentro_ = function (c, req) {
  var d = _cl93VenderDentro(c, req);
  try {
    var v = d && d.pdvVenda, sug = req && Array.isArray(req.sug93) ? req.sug93.slice(0, 20) : [];
    if (v && !d.pdvRepetida && sug.length) {
      var porId = {}; (v.itens || []).forEach(function (i) { if (i.id) porId[i.id] = i; });
      sug.forEach(function (s, k) {
        var i = porId[String(s.id || '')]; if (!i) return;
        gravar_('SugestoesVendidas', { id: 'S' + new Date().getTime() + k, data: hoje_(), quando: agora_(), colaboradora_id: c.id, colaboradora: c.nome, cliente_id: v.cliente_id || '', venda: v.id,
          produto_id: i.id, produto: i.nome, valor: String(fidR2_((Number(i.preco) || 0) * (Number(i.qtd) || 1))), tipo: String(s.tipo || '').replace(/[^a-z]/g, '').slice(0, 12) });
      });
    }
  } catch (e) {}
  return d;
};
function cl93Placar_(eid) {
  var mes = hoje_().slice(0, 7), canc = {};
  ler_('VendasPDV').forEach(function (v) { if (v.status === 'cancelada') canc[v.id] = 1; });
  var por = {}, tipos = {};
  ler_('SugestoesVendidas').forEach(function (s) {
    if (String(s.data).slice(0, 7) !== mes || canc[s.venda]) return;
    var o = por[s.colaboradora_id] || (por[s.colaboradora_id] = { id: s.colaboradora_id, nome: String(s.colaboradora || '').split(' ')[0], n: 0, valor: 0 });
    o.n++; o.valor = fidR2_(o.valor + (Number(s.valor) || 0)); tipos[s.tipo] = (tipos[s.tipo] || 0) + 1;
  });
  var lista = Object.keys(por).map(function (k) { return por[k]; }).sort(function (a, b) { return b.n - a.n || b.valor - a.valor; });
  var eu = eid ? (por[eid] || { id: eid, n: 0, valor: 0 }) : null;
  return { mes: mes, lista: lista, eu: eu, tipos: tipos, total: lista.reduce(function (s, x) { return s + x.n; }, 0), valor: fidR2_(lista.reduce(function (s, x) { return s + x.valor; }, 0)) };
}

/* ═════════ 4) frase de abordagem com IA ═════════ */
function cl93Fala_(req) {
  var cat = ler_('Produtos').filter(function (p) { return p.id === String(req.produto_id || ''); })[0];
  if (!cat) throw new Error('Produto não encontrado');
  var tipo = String(req.tipo || '').replace(/[^a-z]/g, '').slice(0, 12), n = Math.max(0, Math.min(5, Math.round(Number(req.n) || 0)));
  var chaveCache = 'cl93fala|' + cat.id + '|' + tipo + '|' + n, cache = null;
  try { cache = CacheService.getScriptCache(); var g = cache.get(chaveCache); if (g) return { ok: true, falas: JSON.parse(g), cache: 1 }; } catch (e) {}
  if (!cl93Cfg_().ia) throw new Error('As ideias com IA estão desligadas pela administração.');
  var chave = estChaveIA_(); if (!chave) throw new Error('A IA ainda não foi ligada no portal (Administração › Estoque › IA).');
  var motivo = String(req.motivo || '').slice(0, 300);
  var prompt = 'Você treina vendedoras de uma sex shop brasileira (Las Vegas Sex Shop, Acre). Atendimento acolhedor, natural, sem vulgaridade e sem pressão.\n'
    + 'Escreva 3 frases curtas (no máximo 22 palavras cada) que a vendedora pode FALAR no balcão para oferecer este produto a uma cliente.\n'
    + 'Produto: ' + cat.nome + (cat.categoria ? ' (categoria: ' + String(cat.categoria).split('|')[0].trim() + ')' : '') + '\n'
    + 'Por que oferecer agora: ' + (motivo || 'combina com o perfil dela') + '\n'
    + 'Regras: português do Brasil, tom de amiga que entende do assunto, pode fazer uma pergunta, sem emoji, sem prometer resultado médico, sem citar preço, sem usar o nome da cliente.\n'
    + 'Responda só em JSON: {"falas":["...","...","..."]}';
  var resp = UrlFetchApp.fetch('https://api.anthropic.com/v1/messages', { method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    headers: { 'x-api-key': chave, 'anthropic-version': '2023-06-01' },
    payload: JSON.stringify({ model: cl93Cfg_().ia_modelo, max_tokens: 400, messages: [{ role: 'user', content: prompt }] }) });
  var j = estJson_(resp.getContentText());
  if (resp.getResponseCode() >= 300) throw new Error('A IA não respondeu agora (' + resp.getResponseCode() + '). Use a frase pronta.');
  var out = estJson_(((j && j.content) || []).map(function (p) { return p.text || ''; }).join(''));
  var falas = out && Array.isArray(out.falas) ? out.falas.map(function (s) { return String(s).replace(/\s+/g, ' ').trim().slice(0, 220); }).filter(String).slice(0, 3) : [];
  if (!falas.length) throw new Error('A IA não respondeu agora. Use a frase pronta.');
  try { if (cache) cache.put(chaveCache, JSON.stringify(falas), 21600); } catch (e) {}
  return { ok: true, falas: falas };
}

/* ═════════ 6) quem leva isso também leva ═════════ */
function cl93Juntos_() {
  var cache = null; try { cache = CacheService.getScriptCache(); var g = cache.get('cl93juntos'); if (g) return JSON.parse(g); } catch (e) {}
  var pares = {}, ativos = {};
  ler_('Produtos').forEach(function (p) { if (p.ativo !== 'NÃO') ativos[p.id] = 1; });
  var contar = function (ids) {
    var u = {}; ids.forEach(function (i) { if (i && ativos[i]) u[i] = 1; }); u = Object.keys(u); if (u.length < 2 || u.length > 12) return;
    u.forEach(function (a) { u.forEach(function (b) { if (a !== b) { var m = pares[a] || (pares[a] = {}); m[b] = (m[b] || 0) + 1; } }); });
  };
  ler_('VendasPDV').forEach(function (v) { if (v.status !== 'cancelada') contar(fidJson_(v.itens, []).map(function (i) { return i.id; })); });
  try {
    var vinc = {}; nsVinculos_().forEach(function (x) { vinc[x.ns_variante_id] = x.produto_id; });
    ler_('VendasSite').forEach(function (v) { if (cl93SitePago_(v)) contar(fidJson_(v.itens, []).map(function (i) { return vinc[i.ns_variante_id] || ''; })); });
  } catch (e) {}
  var out = {};
  Object.keys(pares).forEach(function (a) {
    var l = Object.keys(pares[a]).filter(function (b) { return pares[a][b] >= 2; }).sort(function (x, y) { return pares[a][y] - pares[a][x]; }).slice(0, 4);
    if (l.length) out[a] = l.map(function (b) { return [b, pares[a][b]]; });
  });
  try { var s = JSON.stringify(out); if (cache && s.length < 95000) cache.put('cl93juntos', s, 21600); } catch (e) {}
  return out;
}

/* ═════════ 7) cliente especial + anotações dentro da ficha ═════════ */
function cl93Vip_(cliId) {
  var rc = cl93Cfg_(), gasto = {}, n = {};
  ler_('VendasPDV').forEach(function (v) { if (!v.cliente_id || v.status === 'cancelada') return; gasto[v.cliente_id] = (gasto[v.cliente_id] || 0) + (Number(v.total) || 0); n[v.cliente_id] = (n[v.cliente_id] || 0) + 1; });
  var ord = Object.keys(gasto).sort(function (a, b) { return gasto[b] - gasto[a]; }), pos = ord.indexOf(cliId);
  if (pos < 0) return null;
  var corte = Math.max(1, Math.ceil(ord.length * rc.vip_pct / 100));
  return { vip: pos < corte && n[cliId] >= rc.vip_min, pos: pos + 1, de: ord.length };
}
var _cl94Ficha = pvFicha_;
pvFicha_ = function (id) {
  var r = _cl94Ficha(id), f = r && r.ficha;
  if (!f) return r;
  try { f.notas = cl93Notas_(f.id); } catch (e) { f.notas = []; }
  try { var v = cl93Vip_(f.id); if (v) { f.vip = v.vip; f.vip_pos = v.pos; } } catch (e) {}
  f.v94 = true;
  return r;
};

/* radar + placar dentro da lista que o portal já carrega (relacionamento) */
var _cl93RelLista = relLista_;
relLista_ = function () {
  var r = _cl93RelLista.apply(this, arguments);
  try { r.repor = cl93Radar_(); } catch (e) { r.repor = []; r.repor_erro = String(e && e.message || e); }
  return r;
};

/* ═════════ v94b: editar o cadastro da cliente pela ficha ═════════
   Pedido da Madu (12/12): "precisa do cadastro do cliente, às vezes precisa mudar alguma informação, WhatsApp…"
   A equipe muda nome, WhatsApp (digita o novo; o antigo continua mascarado), e-mail e observação, e preenche o
   aniversário quando está vazio. Aniversário JÁ cadastrado só a administração muda (ele vale o cupom de 10%).
   Toda mudança fica registrada na aba ClientesHistorico (campo, antes, depois, quem, quando). */
ABAS.ClientesHistorico = ['id', 'cliente_id', 'cliente', 'campo', 'antes', 'depois', 'por', 'quando'];
function cl93Cadastro_(req, por, admin) {
  var x = req.cliente || {}, rc = cl93Cfg_();
  if (!admin && !rc.editar_equipe) throw new Error('A edição do cadastro pela equipe está desligada. Fale com a administração.');
  return fidTrava_(function () {
    var todas = ler_('Clientes'), c = todas.filter(function (y) { return y.id === String(req.cliente_id || '') && y.ativo !== 'NÃO'; })[0];
    if (!c) throw new Error('Cliente não encontrada');
    var mud = [], troca = function (campo, novo) { if (String(c[campo] || '') === String(novo)) return; mud.push({ campo: campo, antes: String(c[campo] || ''), depois: String(novo) }); c[campo] = novo; };
    if (x.nome != null && String(x.nome).trim()) { var nm = String(x.nome).trim().replace(/\s+/g, ' ').slice(0, 80); if (nm.length < 2) throw new Error('Nome muito curto'); troca('nome', nm); }
    if (x.tel != null && String(x.tel).replace(/\D/g, '')) {
      var t = fidTel_(x.tel); if (!/^\d{10,11}$/.test(t)) throw new Error('WhatsApp inválido: use DDD + número');
      var dona = todas.filter(function (y) { return y.id !== c.id && y.ativo !== 'NÃO' && fidTel_(y.tel) === t; })[0];
      if (dona) throw new Error('Esse WhatsApp já é da cliente ' + dona.nome);
      troca('tel', t);
    }
    if (x.nascimento != null && String(x.nascimento).trim()) {
      var n = fidNasc_(x.nascimento); if (!n) throw new Error('Data de aniversário inválida: use dia/mês/ano');
      if (c.nascimento && c.nascimento !== n && !admin && !rc.aniv_equipe) throw new Error('O aniversário dela já está cadastrado. Para mudar, fale com a administração.');
      troca('nascimento', n);
    }
    if (x.email != null) troca('email', String(x.email).trim().slice(0, 80));
    if (x.obs != null) troca('obs', String(x.obs).replace(/\s+/g, ' ').trim().slice(0, 200));
    if (!mud.length) return { ok: true, mudou: 0 };
    gravar_('Clientes', c);
    mud.forEach(function (m, i) { gravar_('ClientesHistorico', { id: 'H' + new Date().getTime() + i, cliente_id: c.id, cliente: c.nome, campo: m.campo, antes: m.antes, depois: m.depois, por: por, quando: agora_() }); });
    log_(por, 'alterou cadastro da cliente', c.nome + ' · ' + mud.map(function (m) { return m.campo; }).join(', '));
    return { ok: true, mudou: mud.length, campos: mud.map(function (m) { return m.campo; }) };
  });
}
/* v94d: histórico completo das alterações de cadastro (quem, quando, o que era e o que ficou).
   A equipe vê o WhatsApp mascarado; a administração vê tudo e pode pedir o de todas as clientes (sem cliente_id). */
function cl93Alteracoes_(cliId, admin) {
  var N = { nome: 'Nome', tel: 'WhatsApp', nascimento: 'Aniversário', email: 'E-mail', obs: 'Observação' };
  var fmt = function (campo, v) {
    v = String(v || ''); if (!v) return '(vazio)';
    if (campo === 'tel') return admin ? v : fidMascara_(v);
    if (campo === 'nascimento' && /^\d{4}-\d{2}-\d{2}$/.test(v)) return v.slice(8, 10) + '/' + v.slice(5, 7) + (admin ? '/' + v.slice(0, 4) : '');
    return v;
  };
  cliId = String(cliId || '');
  if (!cliId && !admin) throw new Error('Faltou a cliente');
  return ler_('ClientesHistorico').filter(function (h) { return !cliId || h.cliente_id === cliId; }).slice(-200).reverse().map(function (h) {
    return { cliente_id: h.cliente_id, cliente: h.cliente, campo: N[h.campo] || h.campo, antes: fmt(h.campo, h.antes), depois: fmt(h.campo, h.depois), por: h.por, quando: String(h.quando || '').slice(0, 16) };
  });
}
var _cl94bFicha = pvFicha_;
pvFicha_ = function (id) {
  var r = _cl94bFicha(id), f = r && r.ficha;
  if (!f) return r;
  try {
    var c = ler_('Clientes').filter(function (x) { return x.id === f.id; })[0] || {};
    f.cadastro = { nome: c.nome || '', email: c.email || '', obs: c.obs || '', tem_nasc: /^\d{4}-\d{2}-\d{2}$/.test(c.nascimento || ''), nasc: /^\d{4}-\d{2}-\d{2}$/.test(c.nascimento || '') ? c.nascimento.slice(8, 10) + '/' + c.nascimento.slice(5, 7) : '' };
    var N = { nome: 'Nome', tel: 'WhatsApp', nascimento: 'Aniversário', email: 'E-mail', obs: 'Observação' };
    f.alteracoes = ler_('ClientesHistorico').filter(function (h) { return h.cliente_id === f.id; }).slice(-4).reverse()
      .map(function (h) { return { campo: N[h.campo] || h.campo, por: String(h.por || '').split(' ')[0], quando: String(h.quando || '').slice(0, 10) }; });
    var rcf = cl93Cfg_(); f.pode_editar = rcf.editar_equipe ? 1 : 0; f.pode_aniv = rcf.aniv_equipe ? 1 : 0;
    f.v94b = true;
  } catch (e) {}
  return r;
};

/* ═════════ v95 (12/12/2026): Clientes na ADMINISTRAÇÃO — painel detalhado + parâmetros ═════════
   Pedido da Madu: "faltou colocar o botão clientes na administração, só que bem mais detalhado, com parâmetros e tudo mais". */
function cl93CfgPublico_() { var rc = cl93Cfg_(); return { dura: cl93Dura_(rc), comanda: rc.comanda ? 1 : 0, vendas_equipe: rc.vendas_equipe ? 1 : 0, editar_equipe: rc.editar_equipe ? 1 : 0, aniv_equipe: rc.aniv_equipe ? 1 : 0, ia: rc.ia ? 1 : 0 }; }
var CL93_LIMITES = { radar_max: [5, 300], radar_ate: [30, 730], radar_pausa: [0, 180], radar_recente: [0, 60], vip_pct: [1, 50], vip_min: [1, 20],
  dura_lubrificante: [7, 365], dura_excitante: [7, 365], dura_retardante: [7, 365], dura_massagem: [7, 365], dura_perfume: [7, 365], dura_higienizador: [7, 365], dura_preservativo: [7, 365] };
function cl93CfgSalvar_(req, por) {
  var x = req.cfg || {}, atual = cfgJson_('clientes', {}) || {}, mud = [];
  if (req.padrao) { setCfg_('clientes', JSON.stringify(CL93_PADRAO)); log_(por, 'parâmetros de clientes', 'voltou ao padrão'); return { ok: true, cfg: cl93Cfg_() }; }
  for (var k in CL93_LIMITES) if (x[k] != null && x[k] !== '') {
    var v = Math.round(Number(x[k])), lim = CL93_LIMITES[k];
    if (isNaN(v) || v < lim[0] || v > lim[1]) throw new Error('Valor fora do limite em "' + k + '": use de ' + lim[0] + ' a ' + lim[1]);
    if (Number(cl93Cfg_()[k]) !== v) mud.push(k + '=' + v); atual[k] = v;
  }
  ['comanda', 'vendas_equipe', 'editar_equipe', 'aniv_equipe', 'ia'].forEach(function (k2) { if (x[k2] != null) { var b = (x[k2] === true || x[k2] === 1 || x[k2] === '1') ? 1 : 0; if ((cl93Cfg_()[k2] ? 1 : 0) !== b) mud.push(k2 + '=' + b); atual[k2] = b; } });
  setCfg_('clientes', JSON.stringify(atual));
  if (mud.length) log_(por, 'parâmetros de clientes', mud.join(' · '));
  return { ok: true, cfg: cl93Cfg_(), mudou: mud.length };
}
function cl93Menos_(iso, dias) { var d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - dias); return d.toISOString().slice(0, 10); }
function cl93Painel_() {
  var hoje = hoje_(), mes = hoje.slice(0, 7), rc = cl93Cfg_();
  var clientes = ler_('Clientes').filter(function (c) { return c.ativo !== 'NÃO'; }), nome = {};
  clientes.forEach(function (c) { nome[c.id] = c.nome; });
  var vendas = ler_('VendasPDV').filter(function (v) { return v.status !== 'cancelada' && /^\d{4}-\d{2}-\d{2}/.test(v.data || ''); });
  var por = {}, V = function (id, n) { return por[id] || (por[id] = { id: id, nome: String(n || '').split(' ')[0], vendas: 0, total: 0, identificadas: 0, sug: 0, sug_valor: 0, notas: 0, contatos: 0, cadastros: 0 }); };
  var gasto = {}, compras = {}, ultima = {}, doMes = 0, identMes = 0, totalMes = 0;
  vendas.forEach(function (v) {
    if (v.cliente_id) { gasto[v.cliente_id] = (gasto[v.cliente_id] || 0) + (Number(v.total) || 0); compras[v.cliente_id] = (compras[v.cliente_id] || 0) + 1; if (!ultima[v.cliente_id] || v.data > ultima[v.cliente_id]) ultima[v.cliente_id] = String(v.data).slice(0, 10); }
    if (String(v.data).slice(0, 7) !== mes) return;
    doMes++; totalMes += Number(v.total) || 0; var o = V(v.colaboradora_id, v.colaboradora); o.vendas++; o.total += Number(v.total) || 0;
    if (v.cliente_id) { identMes++; o.identificadas++; }
  });
  var comCompra = Object.keys(compras), ord = comCompra.slice().sort(function (a, b) { return gasto[b] - gasto[a]; });
  var corte = Math.max(1, Math.ceil(ord.length * rc.vip_pct / 100)), especiais = ord.slice(0, corte).filter(function (id) { return compras[id] >= rc.vip_min; }).length;
  var d30 = cl93Menos_(hoje, 30), d90 = cl93Menos_(hoje, 90);
  var canc = {}; ler_('VendasPDV').forEach(function (v) { if (v.status === 'cancelada') canc[v.id] = 1; });
  var tipos = {}, prods = {}, ultimas = [], sugN = 0, sugV = 0;
  ler_('SugestoesVendidas').forEach(function (s) {
    if (canc[s.venda] || String(s.data).slice(0, 7) !== mes) return;
    var val = Number(s.valor) || 0, o = V(s.colaboradora_id, s.colaboradora); o.sug++; o.sug_valor += val; sugN++; sugV += val;
    var t = tipos[s.tipo] || (tipos[s.tipo] = { n: 0, valor: 0 }); t.n++; t.valor += val;
    var p = prods[s.produto] || (prods[s.produto] = { produto: s.produto, n: 0, valor: 0 }); p.n++; p.valor += val;
    ultimas.push({ quando: String(s.quando || s.data).slice(0, 16), vendedora: String(s.colaboradora || '').split(' ')[0], produto: s.produto, valor: fidR2_(val), tipo: s.tipo, cliente_id: s.cliente_id || '', cliente: nome[s.cliente_id] || '' });
  });
  var porNome = {}; Object.keys(por).forEach(function (k) { porNome[por[k].nome] = por[k]; });
  var acha = function (quem) { var n = String(quem || '').split(' ')[0]; return porNome[n] || null; };
  var notasMes = 0; ler_('NotasClientes').forEach(function (n) { if (n.ativo === 'NÃO' || String(n.quando).slice(0, 7) !== mes) return; notasMes++; var o = acha(n.por); if (o) o.notas++; });
  var contMes = {}; ler_('Contatos').forEach(function (r) { if (String(r.data).slice(0, 7) !== mes) return; contMes[r.tipo] = (contMes[r.tipo] || 0) + 1; var o = acha(r.por); if (o) o.contatos++; });
  var altMes = 0; ler_('ClientesHistorico').forEach(function (h) { if (String(h.quando).slice(0, 7) !== mes) return; altMes++; var o = acha(h.por); if (o) o.cadastros++; });
  var radar = []; try { radar = cl93Radar_(); } catch (e) {}
  var equipe = Object.keys(por).map(function (k) { var o = por[k]; o.total = fidR2_(o.total); o.sug_valor = fidR2_(o.sug_valor); return o; }).sort(function (a, b) { return b.total - a.total; });
  return {
    mes: mes,
    clientes: { total: clientes.length, com_whats: clientes.filter(function (c) { return /^\d{10,11}$/.test(fidTel_(c.tel)); }).length, com_aniversario: clientes.filter(function (c) { return /^\d{4}-\d{2}-\d{2}$/.test(c.nascimento || ''); }).length,
      novas_mes: clientes.filter(function (c) { return String(c.criado_em || '').slice(0, 7) === mes; }).length, com_compra: comCompra.length,
      ativas_30: comCompra.filter(function (id) { return ultima[id] >= d30; }).length, recorrentes: comCompra.filter(function (id) { return compras[id] >= 2; }).length,
      sumidas: comCompra.filter(function (id) { return ultima[id] < d90; }).length, especiais: especiais },
    vendas: { mes: doMes, identificadas: identMes, total: fidR2_(totalMes) },
    sugestoes: { n: sugN, valor: fidR2_(sugV), tipos: tipos, produtos: Object.keys(prods).map(function (k) { return prods[k]; }).sort(function (a, b) { return b.n - a.n; }).slice(0, 8), ultimas: ultimas.reverse().slice(0, 25) },
    equipe: equipe, contatos: contMes, notas_mes: notasMes, alteracoes_mes: altMes, radar: radar.length,
    top: ord.slice(0, 15).map(function (id) { return { id: id, nome: nome[id] || '(cadastro apagado)', compras: compras[id], gasto: fidR2_(gasto[id]), ticket: fidR2_(gasto[id] / compras[id]), ultima: ultima[id] }; })
  };
}

/* ═════════ ações ═════════ */
function cl93Acao_(req, por, eid) {
  var op = req.op;
  if (op === 'cadastro') return cl93Cadastro_(req, por, !eid);
  if (op === 'alteracoes') return { ok: true, alteracoes: cl93Alteracoes_(req.cliente_id, !eid) };
  if (op === 'radar_zap') return cl93RadarZap_(req, por);
  if (op === 'radar_feito') return cl93RadarFeito_(req, por);
  if (op === 'nota') return cl93Nota_(req, por);
  if (op === 'nota_apagar') return cl93NotaApagar_(req, por);
  if (op === 'placar') return { ok: true, placar: cl93Placar_(eid) };
  if (op === 'fala') return cl93Fala_(req);
  if (op === 'juntos') return { ok: true, juntos: cl93Juntos_() };
  if (op === 'inicio') return { ok: true, placar: cl93Placar_(eid), juntos: cl93Juntos_(), cfg: cl93CfgPublico_() };
  if (op === 'painel') { if (eid) throw new Error('Só a administração'); return { ok: true, painel: cl93Painel_(), cfg: cl93Cfg_(), padrao: CL93_PADRAO }; }
  if (op === 'cfg_salvar') { if (eid) throw new Error('Só a administração'); return cl93CfgSalvar_(req, por); }
  throw new Error('Ação desconhecida');
}
var _cl93Rodar = rodar_;
rodar_ = function (req) {
  if (req && req.a === 'clientes') {
    try { var c = checarColab_(req); return cl93Acao_(req, c.nome, c.id); }
    catch (e) { return { ok: false, erro: String(e && e.message || e) }; }
  }
  return _cl93Rodar(req);
};
ADMIN.admClientes = function (req) { return cl93Acao_(req, 'Administração', ''); };
