/* ═══════════ Portal Equipe Las Vegas · v88 — O portal manda no site, sozinho ═══════════
   Pedido da Madu (09/12/2026): "quero o mesmo nome que está no portal no site, mesmo valor, tudo igual. E o que faltar, que tá no portal
   e ainda não tá no site, eu quero que você coloque. Automaticamente, não quero botão. A alteração que a gente fizer no sistema vai pro site."
   Em cima do CATALOGO87 (v87):
   • LIGA SOZINHO a sincronização portal → site (antes precisava de "Conferir → Ligar" no perfil do Matheus). Só fica desligada se alguém
     tocar em "Desligar" de propósito (fica anotado; "Ligar" de novo volta ao automático).
   • Produto do portal que não está ligado ao site entra no site — TODOS (não só os cadastrados depois de ligar), menos: tirado do catálogo,
     sem preço, nome com menos de 3 letras, e os que vieram do site (origem nuvemshop/importado).
   • Antes de criar, procura no site inteiro (não duplica): mesmo código de barras ou SKU → mesmo nome (1 variação) → variação certa
     ("Body Renda · M" = produto "Body Renda", variação M) → nome parecido com o MESMO preço (TODAS as palavras do portal no nome do site, aceitando 1 letra de diferença; só 1 candidato).
     Achou → só liga (aí nome/preço/categoria/fotos do portal passam a valer no site). Se o produto do site já é de outro produto do portal,
     não cria outro: fica no erro "repetido no portal?" para conferir.
   • Corrige a série do código automático (v85): só conta códigos de até 5 dígitos (antes um código de barras de 6 dígitos que veio do
     site — 887979 — fez a série pular). Quem já recebeu código continua com ele.
   • site88Agora(): rodar pelo editor (Executar) para ligar e mandar já, sem esperar o gatilho de 5 min.
   Arquivo novo: colar no Apps Script como ÚLTIMO arquivo (SITE88) e implantar. */

var S88_DESL = 'S88_DESLIGADO_A_MAO';
var _s88Site = null;   // site inteiro, lido 1× por execução
function s88Descartados_() { try { return JSON.parse(PropertiesService.getScriptProperties().getProperty('S88_DESCARTADOS') || '[]'); } catch (e) { return []; } }
function s88Site_() {
  if (!_s88Site) { _s88Site = nscSiteTodo_(); s88Descartados_().forEach(function (id) { delete _s88Site[String(id)]; }); }
  return _s88Site;
}
var S88_STOP = { de: 1, da: 1, do: 1, das: 1, dos: 1, com: 1, para: 1, e: 1, em: 1, a: 1, o: 1, sem: 1, kit: 1, cm: 1, ml: 1, x: 1 };
function s88Tokens_(s) { return norm_(String(s || '')).split(/[^a-z0-9]+/).filter(function (w) { return w.length > 1 && !S88_STOP[w]; }); }
/* palavra igual ou com 1 letra de diferença ("mouse" × "mousse", "preto" × "preta") — nunca "preta" × "vermelha" */
function s88Perto_(a, b) {
  if (a === b) return true;
  if (Math.min(a.length, b.length) < 4 || Math.abs(a.length - b.length) > 1) return false;
  var i = 0, j = 0, dif = 0;
  while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; continue; } if (++dif > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; } }
  return dif + (a.length - i) + (b.length - j) <= 1;
}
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
  var lista = prods.filter(function (p) {
    return !ligados[p.id] && p.ativo !== 'NÃO' && ['nuvemshop', 'importado'].indexOf(p.origem) < 0 && nscNum_(p.preco) > 0 &&
           String(p.nome || '').trim().length >= 3;
  });
  // v88d (09/12): ANTIGOS (origem "colado", do sistema anterior) NÃO são criados no site — nomes bagunçados ("… · 457", "- preto plus").
  // Só entram se JÁ existem no site (aí só liga: nome/preço/estoque passam a seguir o portal). Criar os antigos: esperando a Madu decidir.
  if (!_s88Rodando) return lista.filter(function (p) { return p.origem !== 'colado'; });
  var vincOrig = nsVinculos_, cacheV = null;
  nsVinculos_ = function () { return cacheV || (cacheV = vincOrig()); };
  try {
    return lista.filter(function (p) {
      if (p.origem !== 'colado') return true;
      try { return !!nscAchaNoSite_(p); } catch (e) { return false; }
    });
  } finally { nsVinculos_ = vincOrig; }
};
var _s88Rodando = false, _s88Rodar = nscRodar_;
nscRodar_ = function () {
  _s88Rodando = true;
  try { return _s88Rodar.apply(this, arguments); } finally { _s88Rodando = false; }
};

/* ───────── procurar no site inteiro antes de criar ───────── */
nscAchaNoSite_ = function (p) {
  var site = s88Site_(), ligados = {};
  nsVinculos_().forEach(function (x) { if (x.ns_variante_id) ligados[String(x.ns_variante_id)] = x.produto_id; });
  var cod = String(p.codigo || '').trim(), sku = String(p.sku || '').trim(), nome = String(p.nome || '').trim(), base = nscBase_(nome);
  var suf = nome.length > base.length ? nome.slice(base.length).replace(/^\s*·\s*/, '').trim() : '', preco = nscNum_(p.preco);
  var cand = [];
  Object.keys(site).forEach(function (id) {
    var S = site[id], vs = S.variants || [], nm = nsTexto_(S.name);
    vs.forEach(function (v) {
      if ((cod && String(v.barcode || '').trim() === cod) || (sku && String(v.sku || '').trim() === sku)) cand.push({ S: S, v: v, n: 1 });
    });
    if (vs.length === 1 && norm_(nm) === norm_(nome)) cand.push({ S: S, v: vs[0], n: 2 });

    if (suf && norm_(nm) === norm_(base)) vs.forEach(function (v) { if (norm_(s88Vals_(v)) === norm_(suf)) cand.push({ S: S, v: v, n: 2 }); });
  });
  if (!cand.length) {   // FAMÍLIA: no site o produto tem cores/tamanhos ("Calcinha Bia" Azul/Preto…) e no portal está "Calcinha Bia · 178", "Calcinha madu - amarela" ou só "Calcinha Borboleta"
    var partes = nome.split(/\s+[·\-–]\s+/), cabeca = partes[0], fam = [];
    Object.keys(site).forEach(function (id) {
      var S = site[id], vs = S.variants || [];
      if (!(vs.length > 1 || vs.some(function (v) { return s88Vals_(v); }))) return;
      var nn = norm_(nsTexto_(S.name));
      if (nn === norm_(nome) || nn === norm_(cabeca) || norm_(nome).indexOf(nn + ' ') === 0) fam.push(S);
    });
    if (fam.length) {
      var resto = norm_(nome.slice(Math.min.apply(null, fam.map(function (S) { var n = nsTexto_(S.name); return norm_(nome).indexOf(norm_(n)) === 0 ? n.length : cabeca.length; }))));
      var tr = s88Tokens_(resto).filter(function (w) { return !/^\d+$/.test(w); });
      var livresF = []; fam.forEach(function (S) { (S.variants || []).forEach(function (v) { if (!ligados[String(v.id)]) livresF.push({ S: S, v: v }); }); });
      var casa = function (v) { var tv = s88Tokens_(s88Vals_(v)); return tv.length && tv.every(function (a) { return tr.some(function (b) { return a === b || (a.length >= 5 && b.length >= 5 && a.slice(0, 5) === b.slice(0, 5)); }); }); };
      if (tr.length) { var porCor = livresF.filter(function (c) { return casa(c.v); }); if (porCor.length === 1) return porCor[0]; }
      else if (livresF.length === 1) return livresF[0];
      var S0 = fam[0];
      throw new Error('no site "' + nsTexto_(S0.name) + '" tem cores/tamanhos (' + (S0.variants || []).map(s88Vals_).join(', ') + ') — pôr a cor/tamanho no nome do portal (ex.: "' + nsTexto_(S0.name) + ' · ' + (s88Vals_((S0.variants || [])[0] || {}) || 'Preto') + '")');
    }
  }
  if (!cand.length && preco > 0) {   // nome parecido + mesmo preço (ex.: "Mouse Efervescente…" × "Fizz & Freeze Mousse Efervescente…")
    var tp = s88Tokens_(nome), par = [];
    if (tp.length >= 4) Object.keys(site).forEach(function (id) {
      var S = site[id];
      (S.variants || []).forEach(function (v) {
        if (Math.abs(nscNum_(v.price) - preco) > 0.009) return;
        var ts = s88Tokens_(nsTexto_(S.name) + ' ' + s88Vals_(v));
        if (tp.every(function (w) { return ts.some(function (x) { return s88Perto_(w, x); }); })) par.push({ S: S, v: v, n: 3 });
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
/* nome no site de produto com cores/tamanhos: só a família ("Calcinha Madu"), nunca a cor do portal ("Calcinha madu - amarela");
   se só muda maiúscula/acento, deixa como está no site */
nscNomeD_ = function (D, E) {
  if (!D.n) return null;
  if (!(D.multi || (E && E.sx))) return D.n;
  var n = String(D.n).trim();   // v89: "Família · Cor" → "Família" (a família pode ter " - " no nome: "Arreio - Harness…")
  var fam = /\s·\s/.test(n) ? nscBase_(n) : (D.multi ? n : n.split(/\s+[\-–]\s+/)[0].trim());
  if (E && E.n && norm_(fam) === norm_(E.n)) return E.n;
  return fam;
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

/* ───────── desfazer repetidos que a 1ª rodada criou (09/12 15:43) ─────────
   Esconde no site, tira a ligação e a linha da SincSite, e o produto fica fora das buscas (Propriedade S88_DESCARTADOS).
   Os produtos do portal voltam para "fora do site" e passam pela regra da família na próxima rodada. */
var S88_REPETIDOS = ['386837655', '386837666', '386837811', '386837835', '386837851', '386837895', '386837904', '386837919', '386837940'];
function site88DesfazerRepetidos() {
  var ids = S88_REPETIDOS.slice(), feitos = [];
  comTrava_(function () {
    nsVinculosGravar_(nsVinculos_().filter(function (v) { return ids.indexOf(String(v.ns_produto_id)) < 0; }));
    var L = nscLinhas_(); Object.keys(L).forEach(function (k) { if (ids.indexOf(String(L[k].ns_produto_id)) >= 0 || ids.indexOf(k) >= 0) delete L[k]; }); nscGravarLinhas_(L);
    var d = s88Descartados_(); ids.forEach(function (id) { if (d.indexOf(id) < 0) d.push(id); }); PropertiesService.getScriptProperties().setProperty('S88_DESCARTADOS', JSON.stringify(d));
  });
  ids.forEach(function (id) { try { nsApi_('put', '/products/' + id, { published: false }); feitos.push(id); } catch (e) { Logger.log(id + ': ' + e); } nscDorme_(); });
  log_('Sistema', 'site: repetidos escondidos (v88c)', feitos.join(', '));
  Logger.log('escondidos: ' + feitos.length + ' · ' + feitos.join(', '));
  return feitos;
}

/* 09/12 16:10 — pausa SÓ os nomes (portal → site) enquanto decidimos o melhor nome de cada um; preço/estoque/novos continuam */
function site88PausarNomes() { var c = nscCfg_(); c.nome = false; nscCfgGravar_(c); log_('Sistema', 'site: nomes pausados (v88e)', 'preço/estoque/novos continuam'); Logger.log(JSON.stringify({ ligado: c.ligado, nome: c.nome, preco: c.preco, novos: c.novos })); }
