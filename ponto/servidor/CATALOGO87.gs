/* ═══════════ Portal Equipe Las Vegas · v87 — O SITE PUXA DO PORTAL (Nuvemshop) ═══════════
   Pedido da Madu (09/12/2026): "quero a sincronização do PORTAL com a Nuvemshop — que a Nuvemshop puxe as informações do portal".
   Decisões dela: o portal manda estoque, preço e promoção, nome, categoria e fotos, produto novo (entra PUBLICADO direto)
   e produto tirado do catálogo (some do site). Promoção feita direto no site NÃO é apagada pelo portal.

   COMO FUNCIONA
   • Para cada produto do site ligado a um produto do portal (aba VinculosNuvemshop) o portal guarda na aba nova SincSite
     o que o site já tem / o que ele já mandou. A cada rodada compara com o portal e manda SÓ o que mudou no portal:
       - preço (cheio) · promoção do portal (se o portal tirar a promoção dele, só apaga no site se a do site ainda for a mesma)
       - código de barras e SKU (cód. da etiqueta)
       - nome · descrição · categorias (põe a do portal e tira só a categoria que o próprio portal tinha posto; vitrines ficam)
       - foto tirada pela equipe (vai como foto nova do produto; se o produto não tinha foto no site, vira a principal)
       - tirado do catálogo no portal → escondido no site · voltou ao catálogo → publicado de novo
     O estoque continua como antes (NUVEMSHOP.gs: soma das prateleiras, na hora).
   • Produto NOVO cadastrado no portal DEPOIS de ligar (produto novo, entrada de mercadoria ou cadastro da administração)
     é criado no site já publicado, com preço, estoque, código, categoria, descrição e a foto (quando tiver). Antes de criar,
     procura no site pelo código/nome: se já existe, só liga (não duplica).
   • PRIMEIRA VEZ: "Conferir" lê o site inteiro e mostra o que vai mudar (nada é alterado). "Ligar" grava o retrato do site
     e manda as diferenças aos poucos. Na primeira vez NÃO mexe em promoção nem em descrição (o portal só tem o texto
     sem formatação), e não publica produto que está escondido no site — só esconde o que o portal tirou do catálogo.
   • Quando: gatilho de 5 em 5 min (o mesmo do estoque) + uma rodada ~1 min depois de qualquer mudança de produto/foto,
     + botão "Enviar agora". Erro da Nuvemshop nunca trava o portal: fica anotado e tenta de novo (até 3×, depois espera
     o produto mudar no portal ou "Tentar de novo").
   • A importação do site (Importar produtos) deixa de sobrescrever nome, preço, promoção e categoria dos produtos que já
     estão ligados: quem manda é o portal.
   Arquivo novo: colar no Apps Script como ÚLTIMO arquivo (CATALOGO87) e implantar Nova versão. */

ABAS.SincSite = ['chave', 'ns_produto_id', 'produto_ids', 'enviado', 'situacao', 'erro', 'tentativas', 'sig', 'atualizado_em'];
var NSC_PADRAO = { ligado: false, ligado_em: '', ligado_ms: 0, preco: true, nome: true, fotos: true, ativo: true, novos: true,
                   ultimo: '', ultima_conferencia: '', erros: [], cats_faltam: [], criados: 0, enviados: 0 };
CONFIG_PADRAO.push(['nuvemshop_catalogo', JSON.stringify(NSC_PADRAO), 'Portal → site (JSON): o site recebe do portal preço, nome, categoria, fotos, produto novo e tirado do catálogo']);
var NSC_PAUSA = 300;          // ms entre chamadas (limite da Nuvemshop ~2 por segundo)
var NSC_LEASE_MS = 6 * 60000; // uma rodada por vez

/* ───────── configuração ───────── */
function nscCfg_() {
  var c = cfgJson_('nuvemshop_catalogo', {}) || {}, o = {};
  for (var k in NSC_PADRAO) o[k] = c[k] != null ? c[k] : NSC_PADRAO[k];
  ['ligado', 'preco', 'nome', 'fotos', 'ativo', 'novos'].forEach(function (k) { o[k] = o[k] === true || o[k] === 'true'; });
  if (!Array.isArray(o.erros)) o.erros = [];
  if (!Array.isArray(o.cats_faltam)) o.cats_faltam = [];
  o.ligado_ms = Number(o.ligado_ms) || 0; o.criados = Number(o.criados) || 0; o.enviados = Number(o.enviados) || 0;
  return o;
}
function nscCfgGravar_(o) { setCfg_('nuvemshop_catalogo', JSON.stringify(o)); }

/* ───────── utilidades ───────── */
function nscNum_(v) { var n = Number(String(v == null ? '' : v).replace(',', '.')); return isNaN(n) ? 0 : Math.round(n * 100) / 100; }
function nscCats_(s) { var vistos = {}; return String(s || '').split('|').map(function (x) { return x.replace(/\s+/g, ' ').trim(); }).filter(function (x) { var k = norm_(x); if (!x || vistos[k]) return false; vistos[k] = 1; return true; }); }
function nscBase_(nome) { return String(nome || '').replace(/\s+·\s+[^·]*$/, '').trim(); }
function nscDriveId_(u) { var m = String(u || '').match(/[?&]id=([\w-]{10,})/) || String(u || '').match(/\/d\/([\w-]{10,})/); return m ? m[1] : ''; }
function nscTs_(id) { var m = String(id || '').match(/^P(\d{13})/); return m ? Number(m[1]) : 0; }
function nscHtml_(t) {
  t = String(t || '').replace(/\r/g, '').trim(); if (!t) return '';
  if (/<\/?(p|br|div|ul|li|strong|b|span)\b/i.test(t)) return t;
  var esc = function (s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  return t.split(/\n{2,}/).map(function (par) { return '<p>' + esc(par).replace(/\n/g, '<br>') + '</p>'; }).join('');
}
function nscPreco_(n) { return (Math.round(Number(n) * 100) / 100).toFixed(2); }
function nscMuda_(metodo, cam, corpo) { var r = nsApi_(metodo, cam, corpo); if (r === null) throw new Error('produto não existe mais no site'); return r; }   // 404 = apagado no site
function nscDorme_() { try { Utilities.sleep(NSC_PAUSA); } catch (e) {} }
function nscFotosEquipe_() {
  var m = {}; ler_('FotosProdutos').forEach(function (f) { if (f.url && f.origem && f.origem !== 'site' && nscDriveId_(f.url)) m[f.produto_id] = f.url; });
  return m;
}
function nscSaldos_() {
  var cfg = nsCfg_(), s = {};
  estSaldos_().forEach(function (x) { if (cfg.locais_site.indexOf(x.loja) >= 0) s[x.produto_id] = (s[x.produto_id] || 0) + x.qtd; });
  return s;
}

/* ───────── aba SincSite ───────── */
function nscLinhas_() {
  var m = {};
  ler_('SincSite').forEach(function (r) {
    var e = null; try { e = r.enviado ? JSON.parse(r.enviado) : null; } catch (x) { e = null; }
    m[r.chave] = { chave: r.chave, ns_produto_id: r.ns_produto_id, produto_ids: r.produto_ids, E: e, situacao: r.situacao || '', erro: r.erro || '',
                   tentativas: Number(r.tentativas) || 0, sig: r.sig || '', atualizado_em: r.atualizado_em || '' };
  });
  return m;
}
function nscGravarLinhas_(m) {
  var sh = aba_('SincSite'), cab = cabecalho_('SincSite', sh);
  var linhas = Object.keys(m).map(function (k) {
    var r = m[k];
    return linha_('SincSite', { chave: r.chave, ns_produto_id: r.ns_produto_id || '', produto_ids: r.produto_ids || '', enviado: r.E ? JSON.stringify(r.E) : '',
                                situacao: r.situacao || '', erro: String(r.erro || '').slice(0, 300), tentativas: String(r.tentativas || 0), sig: r.sig || '', atualizado_em: r.atualizado_em || '' }, cab);
  });
  if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, cab.length).clearContent();
  if (linhas.length) sh.getRange(2, 1, linhas.length, cab.length).setNumberFormat('@').setValues(linhas);
}

/* ───────── categorias do site (nome → id), guardadas 1 h ───────── */
function nscCategorias_(fresco) {
  var cache = null; try { cache = CacheService.getScriptCache(); } catch (e) {}
  if (!fresco && cache) { try { var j = cache.get('NSC_CATS'); if (j) return JSON.parse(j); } catch (e) {} }
  var m = {}, pag = 1;
  while (pag <= 10) {
    var l = nsApi_('get', '/categories?per_page=200&page=' + pag + '&fields=id,name,parent');
    if (!Array.isArray(l) || !l.length) break;
    l.forEach(function (c) { var k = norm_(nsTexto_(c.name)); if (k && !m[k]) m[k] = String(c.id); });
    if (l.length < 200) break;
    pag++;
  }
  if (cache) { try { cache.put('NSC_CATS', JSON.stringify(m), 3600); } catch (e) {} }
  return m;
}

/* ───────── o que o portal quer que o site tenha ───────── */
function nscDesejado_(prods, vinc, fotos) {
  var porId = {}, grupos = {}, ordem = [];
  prods.forEach(function (p) { porId[p.id] = p; });
  vinc.forEach(function (v) {
    if (!v.ns_produto_id || !v.ns_variante_id || !porId[v.produto_id]) return;
    if (!grupos[v.ns_produto_id]) { grupos[v.ns_produto_id] = []; ordem.push(v.ns_produto_id); }
    if (grupos[v.ns_produto_id].some(function (x) { return x.v.ns_variante_id === v.ns_variante_id; })) return;
    grupos[v.ns_produto_id].push({ v: v, p: porId[v.produto_id] });
  });
  var out = {};
  ordem.forEach(function (nsid) {
    var L = grupos[nsid], um = L.length === 1, D = { ids: [], vars: {}, multi: !um };
    L.forEach(function (x) {
      var p = x.p, preco = nscNum_(p.preco), promo = nscNum_(p.preco_promo);
      D.ids.push(p.id);
      D.vars[x.v.ns_variante_id] = { p: preco, pp: promo > 0 && promo < preco ? promo : 0, s: String(p.sku || '').trim(), b: String(p.codigo || '').trim() };
    });
    D.a = L.some(function (x) { return x.p.ativo !== 'NÃO'; });
    if (um) { D.n = String(L[0].p.nome || '').trim(); D.d = String(L[0].p.descricao || '').trim(); D.f = fotos[L[0].p.id] || ''; }
    else {
      var bases = {}, descs = {};
      L.forEach(function (x) { bases[nscBase_(x.p.nome)] = 1; var d = String(x.p.descricao || '').trim(); if (d) descs[d] = 1; });
      var b = Object.keys(bases), d2 = Object.keys(descs);
      D.n = b.length === 1 ? b[0] : null; D.d = d2.length === 1 ? d2[0] : null; D.f = null;
    }
    var cats = []; L.forEach(function (x) { nscCats_(x.p.categoria).forEach(function (c) { if (cats.indexOf(c) < 0) cats.push(c); }); });
    D.c = cats;
    out[nsid] = D;
  });
  return out;
}
function nscSig_(D) { var c = {}; for (var k in D) if (k !== 'ids') c[k] = D[k]; var s = JSON.stringify(c), h = 0; for (var i = 0; i < s.length; i++) { h = ((h << 5) - h + s.charCodeAt(i)) | 0; } return String(h); }

/* retrato do site na primeira vez (regras da primeira vez: não mexe em promoção nem descrição; não publica o que está escondido) */
function nscBaseDoSite_(S, D, cats) {
  var vars = {}, sv = {};
  (S.variants || []).forEach(function (v) { sv[String(v.id)] = v; });
  Object.keys(D.vars).forEach(function (vid) {
    var v = sv[vid] || {}, d = D.vars[vid];
    vars[vid] = { p: nscNum_(v.price), pp: d.pp, s: String(v.sku || '').trim(), b: String(v.barcode || '').trim() };
  });
  var pub = S.published !== false;
  var sx = (S.variants || []).some(function (v) { return (v.values || []).length > 0; }) ? 1 : 0;
  // categorias: se o site já tem todas as do portal (que existem lá), nada a fazer; senão fica "só pôr" (null)
  var c = null;
  if (cats) {
    var tem = (S.categories || []).map(function (x) { return String(x.id); });
    c = D.c.some(function (n) { var id = cats[norm_(n)]; return id && tem.indexOf(id) < 0; }) ? null : D.c.slice();
  }
  return { n: nsTexto_(S.name).replace(/\s+/g, ' ').trim(), sx: sx, d: D.d, c: c, a: D.a ? true : pub,
           f: '', fi: '', vars: vars, imgs: (S.images || []).length };
}
/* nome que o site deve ter: produto com variação (P/M/G, cor…) usa o nome do portal sem o " · P / Preto" do fim */
function nscNomeD_(D, E) { if (!D.n) return null; return D.multi ? D.n : (E && E.sx ? nscBase_(D.n) : D.n);
}

/* o que precisa mandar (só o que o portal mudou) */
function nscPlano_(D, E, cfg) {
  var A = [];
  if (cfg.preco || cfg.nome) Object.keys(D.vars).forEach(function (vid) {
    var d = D.vars[vid], e = (E.vars || {})[vid] || {}, corpo = {}, o = [];
    if (cfg.preco && d.p > 0 && d.p !== nscNum_(e.p)) { corpo.price = nscPreco_(d.p); o.push('preço ' + nscPreco_(e.p || 0) + ' → ' + nscPreco_(d.p)); }
    if (cfg.preco && d.pp !== nscNum_(e.pp)) {
      if (d.pp > 0) { corpo.promotional_price = nscPreco_(d.pp); o.push('promoção → ' + nscPreco_(d.pp)); }
      else { corpo._tirarPromo = nscNum_(e.pp); o.push('tira a promoção do portal (' + nscPreco_(e.pp) + ')'); }
    }
    if (cfg.nome && d.s && d.s !== String(e.s || '')) { corpo.sku = d.s; o.push('SKU ' + (e.s || '—') + ' → ' + d.s); }
    if (cfg.nome && d.b && d.b !== String(e.b || '')) { corpo.barcode = d.b; o.push('código de barras → ' + d.b); }
    if (o.length) A.push({ tipo: corpo.price ? 'preco' : (corpo.promotional_price || corpo._tirarPromo != null) ? 'promo' : 'codigo', vid: vid, corpo: corpo, txt: o.join(' · ') });
  });
  if (cfg.ativo && D.a !== E.a) A.push({ tipo: 'ativo', txt: D.a ? 'publicar de novo' : 'esconder no site (tirado do catálogo)' });
  var nD = nscNomeD_(D, E);
  if (cfg.nome && nD && nD.length >= 3 && nD !== E.n) A.push({ tipo: 'nome', txt: (E.n || '—') + ' → ' + nD, n: nD });
  if (cfg.nome && D.d && D.d !== E.d) A.push({ tipo: 'desc', txt: 'descrição nova' });
  if (cfg.nome && D.c.length && (E.c == null || D.c.join('|') !== (E.c || []).join('|'))) A.push({ tipo: 'cats', txt: (E.c == null ? 'pôr ' : (E.c.join(', ') || '—') + ' → ') + D.c.join(', ') });
  if (cfg.fotos && D.f && D.f !== E.f) A.push({ tipo: 'foto', txt: E.f ? 'foto nova da equipe (troca a anterior)' : 'foto da equipe' });
  return A;
}

/* manda para o site; devolve E novo (só com o que deu certo) e os erros */
function nscAplicar_(nsid, D, E, A, cats, faltam) {
  var E2 = JSON.parse(JSON.stringify(E)), erros = [], S = null;
  E2.vars = E2.vars || {};
  var pegar = function () { if (!S) { S = nsApi_('get', '/products/' + nsid + '?fields=id,name,published,categories,images,variants') || null; nscDorme_(); if (!S) throw new Error('produto não existe mais no site'); } return S; };
  var tenta = function (rot, fn) { try { fn(); } catch (e) { erros.push(rot + ': ' + String(e && e.message || e).slice(0, 160)); if (/não existe mais/.test(String(e && e.message))) throw e; } };
  // variações (preço, promoção, códigos)
  A.filter(function (a) { return a.vid; }).forEach(function (a) {
    tenta('variação', function () {
      var c = {}, ev = E2.vars[a.vid] = E2.vars[a.vid] || {};
      for (var k in a.corpo) if (k !== '_tirarPromo') c[k] = a.corpo[k];
      if (a.corpo._tirarPromo != null) {
        var sv = (pegar().variants || []).filter(function (v) { return String(v.id) === a.vid; })[0] || {};
        if (nscNum_(sv.promotional_price) === nscNum_(a.corpo._tirarPromo)) c.promotional_price = '';   // texto vazio limpa (null não limpa)
      }
      if (Object.keys(c).length) { nscMuda_('put', '/products/' + nsid + '/variants/' + a.vid, c); nscDorme_(); }
      var d = D.vars[a.vid];
      if (c.price) ev.p = d.p;
      if (a.corpo.promotional_price || a.corpo._tirarPromo != null) ev.pp = d.pp;
      if (c.sku) ev.s = d.s; if (c.barcode) ev.b = d.b;
    });
  });
  // produto (nome, descrição, publicado, categorias) numa chamada só
  var corpo = {}, feito = {};
  A.forEach(function (a) {
    if (a.tipo === 'nome') { corpo.name = { pt: a.n }; feito.n = a.n; }
    if (a.tipo === 'desc') { corpo.description = { pt: nscHtml_(D.d) }; feito.d = D.d; }
    if (a.tipo === 'ativo') { corpo.published = !!D.a; feito.a = !!D.a; }
  });
  var aCats = A.filter(function (a) { return a.tipo === 'cats'; })[0];
  if (aCats) tenta('categorias', function () {
    var atuais = (pegar().categories || []).map(function (c) { return String(c.id); }), lista = atuais.slice();
    var ids = []; D.c.forEach(function (n) { var id = cats[norm_(n)]; if (id) ids.push(id); else if (faltam.indexOf(n) < 0) faltam.push(n); });
    if (E2.c) E2.c.forEach(function (n) { if (D.c.indexOf(n) >= 0) return; var id = cats[norm_(n)]; if (id) lista = lista.filter(function (x) { return x !== id; }); });
    ids.forEach(function (id) { if (lista.indexOf(id) < 0) lista.push(id); });
    if (lista.join(',') !== atuais.join(',')) corpo.categories = lista.map(Number);
    feito.c = D.c.slice();
  });
  if (Object.keys(corpo).length) tenta('produto', function () { nscMuda_('put', '/products/' + nsid, corpo); nscDorme_(); for (var k in feito) E2[k] = feito[k]; });
  else for (var k2 in feito) E2[k2] = feito[k2];
  // foto da equipe
  var aFoto = A.filter(function (a) { return a.tipo === 'foto'; })[0];
  if (aFoto) tenta('foto', function () {
    var imgs = pegar().images || [], pos = imgs.length ? imgs.length + 1 : 1;
    if (E2.fi) { var velha = imgs.filter(function (i) { return String(i.id) === String(E2.fi); })[0]; if (velha) pos = Number(velha.position) || pos; }
    var nova = nscSubirFoto_(nsid, D.f, pos);
    if (E2.fi && imgs.some(function (i) { return String(i.id) === String(E2.fi); })) { try { nsApi_('delete', '/products/' + nsid + '/images/' + E2.fi); nscDorme_(); } catch (e) {} }
    E2.f = D.f; E2.fi = nova && nova.id ? String(nova.id) : '';
  });
  return { E: E2, erros: erros };
}
function nscSubirFoto_(nsid, url, pos) {
  var id = nscDriveId_(url); if (!id) throw new Error('foto sem arquivo no Drive');
  var blob = DriveApp.getFileById(id).getBlob(), nome = String(blob.getName() || 'foto.jpg').replace(/[^\w.-]+/g, '-').slice(-60);
  if (!/\.(jpe?g|png|gif|webp)$/i.test(nome)) nome += '.jpg';
  var r = nscMuda_('post', '/products/' + nsid + '/images', { filename: nome, position: pos || 1, attachment: Utilities.base64Encode(blob.getBytes()) });
  nscDorme_();
  return r;
}

/* ───────── produto novo do portal → cria no site (publicado) ───────── */
function nscCandidatosNovos_(prods, vinc, cfg) {
  if (!cfg.novos || !cfg.ligado_ms) return [];
  var ligados = {}; vinc.forEach(function (v) { if (v.ns_variante_id) ligados[v.produto_id] = 1; });
  return prods.filter(function (p) {
    return !ligados[p.id] && p.ativo !== 'NÃO' && ['nuvemshop', 'importado'].indexOf(p.origem) < 0 && nscNum_(p.preco) > 0 &&
           String(p.nome || '').trim().length >= 3 && nscTs_(p.id) >= cfg.ligado_ms;
  });
}
function nscAchaNoSite_(p) {
  var termos = [String(p.codigo || '').trim(), String(p.sku || '').trim(), String(p.nome || '').trim()].filter(String);
  for (var i = 0; i < termos.length; i++) {
    var l = nsApi_('get', '/products?q=' + encodeURIComponent(termos[i]) + '&per_page=20&fields=id,name,published,categories,images,variants') || [];
    nscDorme_();
    for (var j = 0; j < (Array.isArray(l) ? l.length : 0); j++) {
      var S = l[j], vs = S.variants || [];
      var v = vs.filter(function (x) { return (p.codigo && String(x.barcode || '') === String(p.codigo)) || (p.sku && String(x.sku || '') === String(p.sku)); })[0];
      if (!v && vs.length === 1 && norm_(nsTexto_(S.name)) === norm_(p.nome)) v = vs[0];
      if (v) return { S: S, v: v };
    }
  }
  return null;
}
function nscCriar_(p, cats, fotos, saldos, faltam) {
  var achado = nscAchaNoSite_(p), nsid, vid, S, E, criou = false;
  var D = { ids: [p.id], multi: false, a: true, n: String(p.nome).trim(), d: String(p.descricao || '').trim(), f: fotos[p.id] || '', c: nscCats_(p.categoria), vars: {} };
  var preco = nscNum_(p.preco), promo = nscNum_(p.preco_promo), dv = { p: preco, pp: promo > 0 && promo < preco ? promo : 0, s: String(p.sku || '').trim(), b: String(p.codigo || '').trim() };
  var estoque = Math.max(0, Math.floor(saldos[p.id] || 0));
  if (achado) {
    S = achado.S; nsid = String(S.id); vid = String(achado.v.id);
    D.vars[vid] = dv; D.multi = (S.variants || []).length > 1; if (D.multi) { D.n = null; D.d = null; D.f = null; }
    E = nscBaseDoSite_(S, D, cats); E.lig = 1;
  } else {
    var ids = []; D.c.forEach(function (n) { var id = cats[norm_(n)]; if (id) ids.push(Number(id)); else if (faltam.indexOf(n) < 0) faltam.push(n); });
    var v = { price: nscPreco_(preco), stock: estoque };
    if (dv.pp) v.promotional_price = nscPreco_(dv.pp);
    if (dv.s) v.sku = dv.s; if (dv.b) v.barcode = dv.b;
    var corpo = { name: { pt: D.n }, published: true, variants: [v] };
    if (D.d) corpo.description = { pt: nscHtml_(D.d) };
    if (ids.length) corpo.categories = ids;
    S = nsApi_('post', '/products', corpo); nscDorme_();
    if (!S || !S.id || !S.variants || !S.variants.length) throw new Error('a Nuvemshop não devolveu o produto criado');
    nsid = String(S.id); vid = String(S.variants[0].id); criou = true;
    D.vars[vid] = dv;
    E = { n: D.n, sx: 0, d: D.d, c: D.c.slice(), a: true, f: '', fi: '', vars: {}, imgs: 0, criado: 1 };
    E.vars[vid] = { p: dv.p, pp: dv.pp, s: dv.s, b: dv.b };
  }
  // liga para estoque e pedidos
  comTrava_(function () {
    if (!nsVinculos_().some(function (x) { return x.ns_variante_id === vid; }))
      gravar_('VinculosNuvemshop', { produto_id: p.id, ns_produto_id: nsid, ns_variante_id: vid, sku: dv.s, ean: dv.b, nome: String(p.nome).slice(0, 120),
                                     estoque_enviado: criou ? String(estoque) : '', enviado_em: criou ? agora_() : '', atualizado_em: agora_() });
  });
  if (!criou) { try { nsFilaPor_([p.id]); } catch (e) {} }
  return { nsid: nsid, D: D, E: E, criou: criou };
}

/* ───────── rodada ───────── */
function nscLease_(pegar) {
  var props = PropertiesService.getScriptProperties();
  try {
    return comTrava_(function () {
      var t = Number(props.getProperty('NS_CAT_LEASE') || 0), agora = new Date().getTime();
      if (pegar) { if (t && agora - t < NSC_LEASE_MS) return false; props.setProperty('NS_CAT_LEASE', String(agora)); return true; }
      props.deleteProperty('NS_CAT_LEASE'); return true;
    });
  } catch (e) { return false; }
}
/** Uma rodada: manda o que mudou no portal (até acabar o tempo). opts: {tempo (ms), conferindo} */
function nscRodar_(opts) {
  opts = opts || {};
  var cfg = nscCfg_();
  if (!cfg.ligado || !nsConectado_()) return { desligado: true };
  if (!nscLease_(true)) return { ocupado: true };
  var ini = new Date().getTime(), tempo = opts.tempo || 25000, r = { enviados: 0, criados: 0, ligados: 0, retratos: 0, erros: [], restam: 0 };
  try {
    var prods = ler_('Produtos'), vinc = nsVinculos_(), fotos = nscFotosEquipe_(), L = nscLinhas_(), faltam = [];
    var DS = nscDesejado_(prods, vinc, fotos), cats = null, catsF = function () { if (!cats) cats = nscCategorias_(); return cats; };
    // conserta vínculo de produto que o portal criou/ligou (se uma gravação do estoque apagou a linha)
    var vids = {}; vinc.forEach(function (v) { vids[v.ns_variante_id] = 1; });
    Object.keys(L).forEach(function (k) {
      var row = L[k], E = row.E; if (!E || !E.vars || !(E.criado || E.lig) || !row.ns_produto_id || !row.produto_ids || /^N:/.test(k)) return;
      var pid = String(row.produto_ids).split(',')[0];
      Object.keys(E.vars).forEach(function (vid) {
        if (vids[vid] || Object.keys(E.vars).length !== 1) return;
        gravar_('VinculosNuvemshop', { produto_id: pid, ns_produto_id: row.ns_produto_id, ns_variante_id: vid, sku: E.vars[vid].s || '', ean: E.vars[vid].b || '', nome: '', estoque_enviado: '', enviado_em: '', atualizado_em: agora_() });
        vids[vid] = 1; log_('Sistema', 'site: vínculo refeito', row.ns_produto_id + '/' + vid);
      });
    });
    var fila = Object.keys(DS).filter(function (nsid) {
      var row = L[nsid], D = DS[nsid];
      if (!row || !row.E) return true;
      if (row.situacao === 'sumiu') return false;
      if (row.tentativas >= 3 && row.sig === nscSig_(D)) return false;
      return nscPlano_(D, row.E, cfg).length > 0;
    });
    var novos = nscCandidatosNovos_(prods, vinc, cfg).filter(function (p) { var row = L['N:' + p.id]; return !row || row.tentativas < 3 || row.sig !== String(p.atualizado_em || ''); });
    var saldos = novos.length ? nscSaldos_() : {};
    // 1) produtos novos primeiro (a equipe acabou de cadastrar)
    for (var i = 0; i < novos.length; i++) {
      if (new Date().getTime() - ini > tempo) { r.restam += novos.length - i; break; }
      var p = novos[i], chaveN = 'N:' + p.id;
      try {
        var c = nscCriar_(p, catsF(), fotos, saldos, faltam);
        var Ec = c.E;
        L[c.nsid] = { chave: c.nsid, ns_produto_id: c.nsid, produto_ids: p.id, E: Ec, situacao: 'ok', erro: '', tentativas: 0, sig: '', atualizado_em: agora_() };
        if (c.criou && c.D.f) { try { var nova = nscSubirFoto_(c.nsid, c.D.f, 1); Ec.f = c.D.f; Ec.fi = nova && nova.id ? String(nova.id) : ''; } catch (ef) { r.erros.push(p.nome + ' · foto: ' + String(ef.message || ef).slice(0, 100)); } }
        delete L[chaveN];
        if (c.criou) { r.criados++; log_('Sistema', 'site: produto criado', p.nome + ' → site #' + c.nsid); } else { r.ligados++; log_('Sistema', 'site: produto ligado', p.nome + ' → já existia no site #' + c.nsid); }
        if (!c.criou) fila.push(c.nsid);
      } catch (e) {
        var rowN = L[chaveN] || { chave: chaveN, ns_produto_id: '', produto_ids: p.id, E: null, tentativas: 0 };
        rowN.tentativas = (rowN.tentativas || 0) + 1; rowN.situacao = 'erro'; rowN.erro = 'criar: ' + String(e && e.message || e); rowN.sig = String(p.atualizado_em || ''); rowN.atualizado_em = agora_();
        L[chaveN] = rowN; r.erros.push(p.nome + ' · criar: ' + String(e && e.message || e).slice(0, 120));
      }
    }
    if (fila.length) DS = nscDesejado_(prods, nsVinculos_(), fotos);
    // 2) o que mudou nos produtos que já estão no site
    for (var j = 0; j < fila.length; j++) {
      if (new Date().getTime() - ini > tempo) { r.restam += fila.length - j; break; }
      var nsid = fila[j], D = DS[nsid]; if (!D) continue;
      var row = L[nsid] || { chave: nsid, ns_produto_id: nsid, E: null, tentativas: 0 };
      row.produto_ids = D.ids.join(',');
      try {
        if (!row.E) {
          var S = nsApi_('get', '/products/' + nsid + '?fields=id,name,published,categories,images,variants'); nscDorme_();
          if (!S) { row.situacao = 'sumiu'; row.erro = 'não existe mais no site'; row.atualizado_em = agora_(); L[nsid] = row; continue; }
          row.E = nscBaseDoSite_(S, D, D.c.length ? catsF() : null); r.retratos++;
        }
        var A = nscPlano_(D, row.E, cfg);
        if (A.length) {
          var res = nscAplicar_(nsid, D, row.E, A, A.some(function (a) { return a.tipo === 'cats'; }) ? catsF() : {}, faltam);
          row.E = res.E;
          if (res.erros.length) { row.tentativas = (row.tentativas || 0) + 1; row.situacao = 'erro'; row.erro = res.erros.join(' | '); row.sig = nscSig_(D); r.erros.push((D.n || nsid) + ' · ' + res.erros[0]); }
          else { row.tentativas = 0; row.situacao = 'ok'; row.erro = ''; row.sig = ''; r.enviados++; }
        } else if (row.situacao !== 'erro') row.situacao = 'ok';
      } catch (e2) {
        var msg = String(e2 && e2.message || e2);
        if (/não existe mais/.test(msg)) { row.situacao = 'sumiu'; row.erro = msg; }
        else { row.tentativas = (row.tentativas || 0) + 1; row.situacao = 'erro'; row.erro = msg; row.sig = nscSig_(D); r.erros.push((D.n || nsid) + ' · ' + msg.slice(0, 120)); }
        if (/recusou o acesso/.test(msg)) { row.atualizado_em = agora_(); L[nsid] = row; r.restam += fila.length - j - 1; break; }
      }
      row.atualizado_em = agora_(); L[nsid] = row;
    }
    nscGravarLinhas_(L); nscStatusLimpar_();
    var c2 = nscCfg_();
    c2.ultimo = agora_(); c2.enviados = (c2.enviados || 0) + r.enviados; c2.criados = (c2.criados || 0) + r.criados;
    if (r.erros.length) c2.erros = r.erros.map(function (e) { return nscHoje_() + ' ' + e; }).concat(c2.erros).slice(0, 12);
    faltam.forEach(function (n) { if (c2.cats_faltam.indexOf(n) < 0) c2.cats_faltam.push(n); });
    c2.cats_faltam = c2.cats_faltam.slice(0, 40);
    nscCfgGravar_(c2);
    if (r.enviados || r.criados || r.ligados || r.erros.length) log_('Sistema', 'site: portal → site', r.enviados + ' atualizados · ' + r.criados + ' criados · ' + r.ligados + ' ligados' + (r.erros.length ? ' · ' + r.erros.length + ' erros' : '') + (r.restam ? ' · ' + r.restam + ' ficaram para a próxima' : ''));
    return r;
  } finally { nscLease_(false); }
}
function nscHoje_() { return Utilities.formatDate(new Date(), TZ, 'dd/MM HH:mm'); }

/* ───────── conferir antes de ligar (não altera nada) ───────── */
function nscSiteTodo_() {
  var m = {}, pag = 1;
  while (pag <= 40) {
    var l = nsApi_('get', '/products?per_page=200&page=' + pag + '&fields=id,name,published,categories,images,variants');
    if (!Array.isArray(l) || !l.length) break;
    l.forEach(function (S) { m[String(S.id)] = S; });
    if (l.length < 200) break;
    pag++;
  }
  return m;
}
function nscConferir_(gravarRetrato) {
  if (!nsConectado_()) throw new Error('Conecte a Nuvemshop primeiro');
  var cfg = nscCfg_(), campos = { preco: cfg.preco, nome: cfg.nome, fotos: cfg.fotos, ativo: cfg.ativo, novos: cfg.novos };
  var prods = ler_('Produtos'), vinc = nsVinculos_(), fotos = nscFotosEquipe_(), site = nscSiteTodo_(), cats = nscCategorias_(true);
  var DS = nscDesejado_(prods, vinc, fotos), tipos = {}, exemplos = {}, sumiram = 0, faltam = {}, produtos = 0, L = gravarRetrato ? nscLinhas_() : null;
  Object.keys(DS).forEach(function (nsid) {
    var D = DS[nsid], S = site[nsid];
    if (!S) { sumiram++; return; }
    var E = nscBaseDoSite_(S, D, cats), A = nscPlano_(D, E, campos);
    if (campos.nome) D.c.forEach(function (n) { if (!cats[norm_(n)]) faltam[n] = (faltam[n] || 0) + 1; });
    if (A.length) produtos++;
    A.forEach(function (a) {
      tipos[a.tipo] = (tipos[a.tipo] || 0) + 1;
      var ex = exemplos[a.tipo] = exemplos[a.tipo] || [];
      if (ex.length < 12) ex.push({ nome: nsTexto_(S.name), txt: a.txt });
    });
    if (L) {
      var row = L[nsid] || { chave: nsid, ns_produto_id: nsid, tentativas: 0 };
      row.produto_ids = D.ids.join(','); row.E = E; row.situacao = A.length ? 'pendente' : 'ok'; row.erro = ''; row.tentativas = 0; row.sig = ''; row.atualizado_em = agora_();
      L[nsid] = row;
    }
  });
  if (L) {
    Object.keys(L).forEach(function (k) { if (!/^N:/.test(k) && !DS[k]) delete L[k]; });
    nscGravarLinhas_(L);
  }
  var ligados = {}; vinc.forEach(function (v) { if (v.ns_variante_id) ligados[v.produto_id] = 1; });
  var foraDoSite = prods.filter(function (p) { return p.ativo !== 'NÃO' && !ligados[p.id]; }).length;
  var resumo = { em: agora_(), produtos_site: Object.keys(site).length, ligados: Object.keys(DS).length, com_mudanca: produtos, tipos: tipos, exemplos: exemplos,
                 sumiram: sumiram, fora_do_site: foraDoSite, cats_faltam: Object.keys(faltam).map(function (n) { return { nome: n, produtos: faltam[n] }; }) };
  var c2 = nscCfg_(); c2.ultima_conferencia = resumo.em; c2.cats_faltam = Object.keys(faltam).slice(0, 40); nscCfgGravar_(c2);
  try { CacheService.getScriptCache().put('NSC_RESUMO', JSON.stringify(resumo).slice(0, 95000), 21600); } catch (e) {}
  log_('Administração', 'site: conferir portal → site', produtos + ' produtos com mudança · ' + JSON.stringify(tipos));
  return resumo;
}
function nscLigar_(campos) {
  var cfg = nscCfg_();
  nscCamposAplicar_(cfg, campos);
  nscCfgGravar_(cfg);
  var resumo = nscConferir_(true);
  cfg = nscCfg_(); cfg.ligado = true; cfg.ligado_em = agora_(); cfg.ligado_ms = new Date().getTime(); cfg.erros = []; nscCfgGravar_(cfg);
  var ns = nsCfg_(); if (!ns.enviar_estoque) { ns.enviar_estoque = true; nsCfgGravar_(ns); }
  try { nsGatilho_(true); } catch (e) { log_('Sistema', 'site: gatilho', String(e && e.message || e)); }
  log_('Administração', 'site: portal → site LIGADO', JSON.stringify({ preco: cfg.preco, nome: cfg.nome, fotos: cfg.fotos, ativo: cfg.ativo, novos: cfg.novos }));
  return resumo;
}
function nscCamposAplicar_(cfg, campos) {
  if (!campos) return;
  ['preco', 'nome', 'fotos', 'ativo', 'novos'].forEach(function (k) { if (campos[k] != null) cfg[k] = !!campos[k]; });
}

/* ───────── criar no site as categorias que só existem no portal ───────── */
function nscCriarCats_(nomes) {
  var cats = nscCategorias_(true), feitas = [];
  (nomes || []).slice(0, 20).forEach(function (n) {
    n = String(n || '').replace(/\s+/g, ' ').trim().slice(0, 60);
    if (!n || cats[norm_(n)]) return;
    var c = nsApi_('post', '/categories', { name: { pt: n } }); nscDorme_();
    if (c && c.id) { cats[norm_(n)] = String(c.id); feitas.push(n); }
  });
  try { CacheService.getScriptCache().put('NSC_CATS', JSON.stringify(cats), 3600); } catch (e) {}
  var cfg = nscCfg_(); cfg.cats_faltam = cfg.cats_faltam.filter(function (n) { return !cats[norm_(n)]; }); nscCfgGravar_(cfg);
  // produtos que tinham essa categoria voltam para a fila
  if (feitas.length) { var L = nscLinhas_(); Object.keys(L).forEach(function (k) { if (L[k].E) { L[k].E.c = null; L[k].tentativas = 0; } }); nscGravarLinhas_(L); }
  log_('Administração', 'site: categorias criadas', feitas.join(', ') || 'nenhuma');
  return feitas;
}

/* ───────── pacote da administração (leve: não chama a Nuvemshop) ───────── */
function nscStatus_() {
  var cfg = nscCfg_(), o = { cfg: cfg, pendentes: 0, erros_agora: 0, sumiram: 0, novos_fila: 0, lista_erros: [] };
  var resumo = null; try { var j = CacheService.getScriptCache().get('NSC_RESUMO'); if (j) resumo = JSON.parse(j); } catch (e) {}
  o.resumo = resumo;
  if (!cfg.ligado) return o;
  var cache = null; try { cache = CacheService.getScriptCache(); var j2 = cache.get('NSC_ST'); if (j2) { var x = JSON.parse(j2); x.cfg = cfg; x.resumo = resumo; return x; } } catch (e) {}
  try {
    var prods = ler_('Produtos'), vinc = nsVinculos_(), L = nscLinhas_(), DS = nscDesejado_(prods, vinc, nscFotosEquipe_());
    Object.keys(DS).forEach(function (nsid) {
      var row = L[nsid];
      if (row && row.situacao === 'sumiu') { o.sumiram++; return; }
      if (!row || !row.E || nscPlano_(DS[nsid], row.E, cfg).length) o.pendentes++;
      if (row && row.situacao === 'erro') { o.erros_agora++; if (o.lista_erros.length < 15) o.lista_erros.push({ nome: DS[nsid].n || nsid, erro: row.erro, tentativas: row.tentativas }); }
    });
    var novos = nscCandidatosNovos_(prods, vinc, cfg);
    o.novos_fila = novos.length;
    novos.forEach(function (p) { var row = L['N:' + p.id]; if (row && row.situacao === 'erro' && o.lista_erros.length < 15) o.lista_erros.push({ nome: p.nome, erro: row.erro, tentativas: row.tentativas }); });
  } catch (e) { o.erro = String(e && e.message || e); }
  if (cache && !o.erro) { try { var leve = {}; for (var k in o) if (k !== 'cfg' && k !== 'resumo') leve[k] = o[k]; cache.put('NSC_ST', JSON.stringify(leve), 60); } catch (e) {} }
  return o;
}
function nscStatusLimpar_() { try { CacheService.getScriptCache().remove('NSC_ST'); } catch (e) {} }
var _nscPacote = nsPacote_;
nsPacote_ = function () {
  var s = _nscPacote();
  try { s.catalogo = nscStatus_(); } catch (e) { s.catalogo = { erro: String(e && e.message || e) }; }
  return s;
};

/* ───────── quando rodar ───────── */
var _nscProcessarFila = nsProcessarFila;
nsProcessarFila = function () {
  _nscProcessarFila();
  try { if (nsConectado_() && nscCfg_().ligado) nscRodar_({ tempo: 200000 }); } catch (e) { log_('Sistema', 'site: portal → site', String(e && e.message || e)); }
};
/* mudou produto ou foto → uma rodada ~1 min depois (sem deixar a equipe esperando) */
function nscAgendar_() {
  try {
    var cfg = nscCfg_(); if (!cfg.ligado) return;
    var props = PropertiesService.getScriptProperties(), t = Number(props.getProperty('NS_CAT_AGENDA') || 0), agora = new Date().getTime();
    if (t && agora - t < 4 * 60000) return;
    props.setProperty('NS_CAT_AGENDA', String(agora));
    ScriptApp.newTrigger('nscRodadaRapida').timeBased().after(60000).create();
  } catch (e) { log_('Sistema', 'site: agendar', String(e && e.message || e)); }
}
function nscRodadaRapida() {
  try { ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'nscRodadaRapida') ScriptApp.deleteTrigger(t); }); } catch (e) {}
  try { PropertiesService.getScriptProperties().deleteProperty('NS_CAT_AGENDA'); } catch (e) {}
  try { if (nsConectado_()) nscRodar_({ tempo: 150000 }); } catch (e) { log_('Sistema', 'site: rodada rápida', String(e && e.message || e)); }
}
var _nscGravar = gravar_;
gravar_ = function (nome, o) {
  var r = _nscGravar(nome, o);
  if (nome === 'Produtos') { nscAgendar_(); nscStatusLimpar_(); }
  return r;
};
var _nscFotosGravar = estFotosGravar_;
estFotosGravar_ = function (mapa, origem, por, manter) {
  var n = _nscFotosGravar(mapa, origem, por, manter);
  if (n && origem !== 'site') nscAgendar_();
  return n;
};
/* o lote do catálogo e a importação de planilha gravam direto na aba: também agenda */
var _nscCatLote = estCatalogoLote_;
estCatalogoLote_ = function (req) { var r = _nscCatLote(req); nscAgendar_(); return r; };

/* importação do site: com o portal mandando, não sobrescreve o que é do portal nos produtos que já estão ligados */
var _nscJuntar = nsJuntarProdutos_;
nsJuntarProdutos_ = function (variantes, cfg, por) {
  var c = nscCfg_();
  if (!c.ligado) return _nscJuntar(variantes, cfg, por);
  var ligados = {}; nsVinculos_().forEach(function (v) { if (v.ns_variante_id) ligados[v.produto_id] = 1; });
  var guarda = {}; ler_('Produtos').forEach(function (p) { if (ligados[p.id]) guarda[p.id] = { nome: p.nome, preco: p.preco, preco_promo: p.preco_promo, categoria: p.categoria }; });
  var r = _nscJuntar(variantes, cfg, por);
  comTrava_(function () {
    var sh = aba_('Produtos'), cab = cabecalho_('Produtos', sh), atuais = ler_('Produtos'), mudou = 0;
    atuais.forEach(function (p) { var g = guarda[p.id]; if (!g) return; for (var k in g) if (String(p[k] || '') !== String(g[k] || '')) { p[k] = g[k]; mudou++; } });
    if (mudou) { sh.getRange(2, 1, atuais.length, cab.length).setNumberFormat('@').setValues(atuais.map(function (p) { return linha_('Produtos', p, cab); })); }
  });
  return r;
};

/* ───────── ações da administração ───────── */
var _nscAdmNs = ADMIN.admNuvemshop;
ADMIN.admNuvemshop = function (req) {
  var op = String(req.op || '');
  if (op.indexOf('cat') !== 0) return _nscAdmNs(req);
  var r = {}; nscStatusLimpar_();
  if (op === 'catConferir') { var cfg0 = nscCfg_(); nscCamposAplicar_(cfg0, req.campos); nscCfgGravar_(cfg0); r.resumo = nscConferir_(false); }
  else if (op === 'catLigar') { r.resumo = nscLigar_(req.campos); r.envio = nscRodar_({ tempo: 15000 }); }
  else if (op === 'catDesligar') { var c1 = nscCfg_(); c1.ligado = false; nscCfgGravar_(c1); log_('Administração', 'site: portal → site DESLIGADO', ''); }
  else if (op === 'catCampos') { var c2 = nscCfg_(); nscCamposAplicar_(c2, req.campos); nscCfgGravar_(c2); log_('Administração', 'site: o que o portal manda', JSON.stringify(req.campos || {})); }
  else if (op === 'catEnviar') { r.envio = nscRodar_({ tempo: 25000 }); }
  else if (op === 'catCriarCats') { r.criadas = nscCriarCats_(Array.isArray(req.nomes) ? req.nomes : []); }
  else if (op === 'catTentar') { var L = nscLinhas_(); Object.keys(L).forEach(function (k) { L[k].tentativas = 0; if (L[k].situacao === 'sumiu' && req.sumidos) L[k].situacao = ''; }); nscGravarLinhas_(L); var c3 = nscCfg_(); c3.erros = []; nscCfgGravar_(c3); r.envio = nscRodar_({ tempo: 20000 }); }
  else throw new Error('Ação desconhecida');
  nscStatusLimpar_();
  var d = ADMIN.admDados(req);
  for (var k in r) d['ns_cat_' + k] = r[k];
  return d;
};

/* as ações "cat…" falam com a Nuvemshop por vários segundos: rodam SEM a trava geral, para não segurar o PDV das lojas
   (cada gravação delas já se protege sozinha). */
var _nscRodar = rodar_;
rodar_ = function (req) {
  if (req && req.a === 'admNuvemshop' && String(req.op || '').indexOf('cat') === 0) {
    try { checarAdmin_(req); var d = ADMIN.admNuvemshop(req); if (d && d.ok == null) d.ok = true; return d; }
    catch (e) { return { ok: false, erro: String(e && e.message || e) }; }
  }
  return _nscRodar(req);
};
