/* ═══════════ Portal Equipe Las Vegas · v88 — O portal manda no site, sozinho ═══════════
   Pedido da Madu (09/12/2026): "quero o mesmo nome que está no portal no site, mesmo valor, tudo igual. E o que faltar, que tá no portal
   e ainda não tá no site, eu quero que você coloque. Automaticamente, não quero botão. A alteração que a gente fizer no sistema vai pro site."
   Em cima do CATALOGO87 (v87):
   • LIGA SOZINHO a sincronização portal → site (antes precisava de "Conferir → Ligar" no perfil do Matheus). Só fica desligada se alguém
     tocar em "Desligar" de propósito (fica anotado; "Ligar" de novo volta ao automático).
   • Produto do portal que não está ligado ao site entra no site — TODOS (não só os cadastrados depois de ligar), menos: tirado do catálogo,
     sem preço, nome com menos de 3 letras, e os que vieram do site (origem nuvemshop/importado).
   • Antes de criar, procura no site inteiro (não duplica): mesmo código de barras ou SKU → mesmo nome (1 variação) → variação certa
     ("Body Renda · M" = produto "Body Renda", variação M) → nome parecido com o MESMO preço (≥ 75% das palavras, só 1 candidato).
     Achou → só liga (aí nome/preço/categoria/fotos do portal passam a valer no site). Se o produto do site já é de outro produto do portal,
     não cria outro: fica no erro "repetido no portal?" para conferir.
   • Corrige a série do código automático (v85): só conta códigos de até 5 dígitos (antes um código de barras de 6 dígitos que veio do
     site — 887979 — fez a série pular). Quem já recebeu código continua com ele.
   • site88Agora(): rodar pelo editor (Executar) para ligar e mandar já, sem esperar o gatilho de 5 min.
   Arquivo novo: colar no Apps Script como ÚLTIMO arquivo (SITE88) e implantar. */

var S88_DESL = 'S88_DESLIGADO_A_MAO';
var _s88Site = null;   // site inteiro, lido 1× por execução
function s88Site_() { if (!_s88Site) _s88Site = nscSiteTodo_(); return _s88Site; }
var S88_STOP = { de: 1, da: 1, do: 1, das: 1, dos: 1, com: 1, para: 1, e: 1, em: 1, a: 1, o: 1, sem: 1, kit: 1, cm: 1, ml: 1, x: 1 };
function s88Tokens_(s) { return norm_(String(s || '')).split(/[^a-z0-9]+/).filter(function (w) { return w.length > 1 && !S88_STOP[w]; }); }
function s88Vals_(v) { return (v.values || []).map(function (x) { return nsTexto_(x); }).filter(String).join(' / '); }

/* ───────── ligar sozinho ───────── */
function s88GarantirLigado_() {
  if (!nsConectado_()) return false;
  var cfg = nscCfg_();
  if (cfg.ligado) return false;
  if (PropertiesService.getScriptProperties().getProperty(S88_DESL)) return false;   // desligado de propósito
  nscLigar_({ preco: true, nome: true, fotos: true, ativo: true, novos: true });
  log_('Sistema', 'site: portal → site ligado sozinho (v88)', '');
  return true;
}
if (typeof ADMIN === 'object' && ADMIN && typeof ADMIN.admNuvemshop === 'function') {
  var _s88Adm = ADMIN.admNuvemshop;
  ADMIN.admNuvemshop = function (req) {
    var props = PropertiesService.getScriptProperties();
    if (req && req.op === 'catDesligar') props.setProperty(S88_DESL, agora_());
    if (req && req.op === 'catLigar') props.deleteProperty(S88_DESL);
    return _s88Adm(req);
  };
}

/* ───────── todos os produtos do portal fora do site são candidatos ───────── */
nscCandidatosNovos_ = function (prods, vinc, cfg) {
  if (!cfg.novos) return [];
  var ligados = {}; vinc.forEach(function (v) { if (v.ns_variante_id) ligados[v.produto_id] = 1; });
  return prods.filter(function (p) {
    return !ligados[p.id] && p.ativo !== 'NÃO' && ['nuvemshop', 'importado'].indexOf(p.origem) < 0 && nscNum_(p.preco) > 0 &&
           String(p.nome || '').trim().length >= 3;
  });
};

/* ───────── procurar no site inteiro antes de criar ───────── */
nscAchaNoSite_ = function (p) {
  var site = s88Site_(), ligados = {};
  nsVinculos_().forEach(function (x) { if (x.ns_variante_id) ligados[String(x.ns_variante_id)] = x.produto_id; });
  var cod = String(p.codigo || '').trim(), sku = String(p.sku || '').trim(), nome = String(p.nome || '').trim(), base = nscBase_(nome);
  var suf = nome.length > base.length ? nome.slice(base.length).replace(/^\s*·\s*/, '').trim() : '', preco = nscNum_(p.preco);
  var cand = [], multi = [];
  Object.keys(site).forEach(function (id) {
    var S = site[id], vs = S.variants || [], nm = nsTexto_(S.name);
    vs.forEach(function (v) {
      if ((cod && String(v.barcode || '').trim() === cod) || (sku && String(v.sku || '').trim() === sku)) cand.push({ S: S, v: v, n: 1 });
    });
    if (vs.length === 1 && norm_(nm) === norm_(nome)) cand.push({ S: S, v: vs[0], n: 2 });
    if (vs.length > 1 && norm_(nm) === norm_(nome)) multi.push(S);   // mesmo nome, mas no site tem cores/tamanhos
    if (suf && norm_(nm) === norm_(base)) vs.forEach(function (v) { if (norm_(s88Vals_(v)) === norm_(suf)) cand.push({ S: S, v: v, n: 2 }); });
  });
  if (!cand.length && multi.length) {   // "Calcinha Borboleta" no portal × "Calcinha Borboleta" (Branco/Preto/Vermelho) no site: nunca cria outro
    var livresM = []; multi.forEach(function (S) { (S.variants || []).forEach(function (v) { if (!ligados[String(v.id)]) livresM.push({ S: S, v: v }); }); });
    if (livresM.length === 1) return livresM[0];
    throw new Error('no site "' + nsTexto_(multi[0].name) + '" tem variações (' + (multi[0].variants || []).map(s88Vals_).join(', ') + ') — pôr a cor/tamanho no nome do portal (ex.: "' + nome + ' · Preto")');
  }
  if (!cand.length && preco > 0) {   // nome parecido + mesmo preço (ex.: "Mouse Efervescente…" × "Fizz & Freeze Mousse Efervescente…")
    var tp = s88Tokens_(nome), par = [];
    if (tp.length >= 3) Object.keys(site).forEach(function (id) {
      var S = site[id];
      (S.variants || []).forEach(function (v) {
        if (Math.abs(nscNum_(v.price) - preco) > 0.009) return;
        var ts = s88Tokens_(nsTexto_(S.name) + ' ' + s88Vals_(v)), hit = tp.filter(function (w) { return ts.indexOf(w) >= 0; }).length;
        if (hit / tp.length >= 0.75) par.push({ S: S, v: v, n: 3, h: hit / tp.length });
      });
    });
    var livres = par.filter(function (c) { return !ligados[String(c.v.id)]; });
    if (livres.length > 1) throw new Error('parecido com mais de um produto do site (' + livres.slice(0, 3).map(function (c) { return nsTexto_(c.S.name); }).join(' · ') + ') — conferir');
    cand = par;
  }
  for (var i = 0; i < cand.length; i++) if (!ligados[String(cand[i].v.id)]) return { S: cand[i].S, v: cand[i].v };
  if (cand.length) throw new Error('já está no site ligado a outro produto do portal ("' + nsTexto_(cand[0].S.name) + '") — produto repetido no portal?');
  return null;
};
/* o que acabou de ser criado entra na lista do site (não cria 2× o mesmo na mesma rodada) */
var _s88Criar = nscCriar_;
nscCriar_ = function (p, cats, fotos, saldos, faltam) {
  var r = _s88Criar(p, cats, fotos, saldos, faltam);
  try {
    if (r && r.criou && _s88Site) {
      var vid = Object.keys((r.E && r.E.vars) || {})[0], dv = (r.D && r.D.vars && r.D.vars[vid]) || {};
      _s88Site[String(r.nsid)] = { id: r.nsid, name: { pt: String(p.nome).trim() }, published: true, categories: [], images: [], variants: [{ id: vid, price: String(dv.p || p.preco), sku: dv.s || null, barcode: dv.b || null, values: [] }] };
    }
  } catch (e) {}
  return r;
};

/* ───────── quando rodar: gatilho de 5 min, ~1 min depois de mexer num produto, e pelo editor ───────── */
var _s88Fila = nsProcessarFila;
nsProcessarFila = function () {
  try { s88GarantirLigado_(); } catch (e) { log_('Sistema', 'site: ligar sozinho', String(e && e.message || e)); }
  return _s88Fila.apply(this, arguments);
};
var _s88Agendar = nscAgendar_;
nscAgendar_ = function () {   // desligado (e não de propósito): agenda mesmo assim — a rodada liga sozinha
  try { if (!nscCfg_().ligado) { if (nsConectado_() && !PropertiesService.getScriptProperties().getProperty(S88_DESL)) nscAgendarSemCfg_(); return; } }
  catch (e) { log_('Sistema', 'site: agendar', String(e && e.message || e)); return; }
  return _s88Agendar.apply(this, arguments);
};
function nscAgendarSemCfg_() {
  var props = PropertiesService.getScriptProperties(), t = Number(props.getProperty('NS_CAT_AGENDA') || 0), agora = new Date().getTime();
  if (t && agora - t < 4 * 60000) return;
  props.setProperty('NS_CAT_AGENDA', String(agora));
  ScriptApp.newTrigger('nscRodadaRapida').timeBased().after(60000).create();
}
var _s88Rapida = nscRodadaRapida;
nscRodadaRapida = function () {
  try { s88GarantirLigado_(); } catch (e) { log_('Sistema', 'site: ligar sozinho', String(e && e.message || e)); }
  return _s88Rapida.apply(this, arguments);
};
/** Pelo editor: Executar › site88Agora — liga (se precisar) e manda o que der em ~5 min. Pode rodar de novo; o gatilho continua sozinho. */
function site88Agora() {
  var ligou = s88GarantirLigado_();
  var r = nscRodar_({ tempo: 280000 });
  Logger.log('ligou agora: ' + ligou + ' · ' + JSON.stringify(r));
  return r;
}

/* ───────── série do código automático (v85): só códigos de até 5 dígitos ───────── */
if (typeof est85Proximo_ === 'function') {
  est85Proximo_ = function (todos) {
    var usados = {}, max = 0;
    todos.forEach(function (p) {
      [String(p.sku || '').trim(), String(p.codigo || '').trim()].forEach(function (c) {
        if (!c) return; usados[c.replace(/^0+(?=\d)/, '')] = 1; usados[c] = 1;
        if (/^\d{1,5}$/.test(c)) max = Math.max(max, Number(c));
      });
    });
    var ult = Number(cfg_('codigo_serie_ultimo') || 0) || 0;
    var n = Math.max(max, ult <= 99999 ? ult : 0) + 1;
    while (usados[String(n)]) n++;
    return n;
  };
}
