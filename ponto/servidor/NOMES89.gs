/* ═════════ Portal Equipe Las Vegas · v89 — nomes iguais no portal e no site ═════════
   Pedido da Madu (09/12/2026 16:09): "sincronize o nome de todos, igual tá no site, igual tá pra ficar no sistema. Quero tudo igual.
   Ver como é que fica melhor pra deixar igual."
   site89Comparar(): monta a aba "NomesSite" (portal × site, um por linha) com o nome sugerido e a regra. NÃO muda nada.
   site89Aplicar():  grava o nome sugerido no portal (guarda o anterior em NomesSite.nome_antes) e religa o envio de nomes
                     portal → site; daí em diante os dois ficam iguais e o que mudar no portal vai pro site.
   Arquivo novo: último arquivo do Apps Script (depois do SITE88). */

var N89_ABA = 'NomesSite';
var N89_BACKUP = '1ovFvXuLt_l67UfRlbD_x9wkxpe9rZQwP5Pa6-ZVFmM8';   // cópia da planilha das 15:42 de 09/12 (antes de o portal mandar nomes): SincSite.enviado.n = nome original do site
var N89_CAB = ['produto_id', 'origem', 'codigo', 'nome_portal', 'nome_site', 'nome_site_original', 'endereco_site', 'variacao', 'sugerido', 'regra', 'ns_produto_id', 'nome_antes', 'aplicado_em'];

function n89Slug_(s) {
  return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}
function n89Tok_(s) { return n89Slug_(s).split('-').filter(function (w) { return w.length > 1 && !/^\d+$/.test(w); }); }
function n89Parecido_(a, b) {   // quantas palavras em comum (0..1)
  var A = n89Tok_(a), B = n89Tok_(b); if (!A.length || !B.length) return 0;
  var n = A.filter(function (w) { return B.indexOf(w) >= 0; }).length;
  return n / Math.max(A.length, B.length);
}
/* tira sujeira do sistema antigo: " · 457" no fim, espaços dobrados, espaço antes de pontuação */
function n89Limpo_(s) {
  return String(s || '').replace(/\s*·\s*\d+\s*$/, '').replace(/\s+/g, ' ').replace(/\s+([,.;:!?])/g, '$1').trim();
}
/* tudo MAIÚSCULO ou tudo minúsculo → Primeira Letra Maiúscula (mantém siglas curtas e medidas como 60ml, 19,5cm) */
function n89Caixa_(s) {
  var letras = s.replace(/[^A-Za-zÀ-ÿ]/g, '');
  if (!letras || (letras !== letras.toUpperCase() && letras !== letras.toLowerCase())) return s;
  var pequenas = { de: 1, da: 1, do: 1, das: 1, dos: 1, e: 1, com: 1, para: 1, em: 1, a: 1, o: 1, sem: 1 };
  return s.toLowerCase().split(' ').map(function (w, i) {
    if (i > 0 && pequenas[w]) return w;
    if (/\d/.test(w)) return w;
    return w.charAt(0).toUpperCase() + w.slice(1);
  }).join(' ');
}

function site89Comparar() {
  var prods = ler_('Produtos'), porId = {}; prods.forEach(function (p) { porId[p.id] = p; });
  var vinc = nsVinculos_(), site = {}, pag = 1;
  while (pag <= 40) {
    var l = nsApi_('get', '/products?per_page=200&page=' + pag + '&fields=id,name,handle,published,variants');
    if (!Array.isArray(l) || !l.length) break;
    l.forEach(function (S) { site[String(S.id)] = S; });
    if (l.length < 200) break; pag++;
  }
  var orig = {};
  try {
    var bk = SpreadsheetApp.openById(N89_BACKUP).getSheetByName('SincSite').getDataRange().getDisplayValues(), bc = bk.shift();
    var iId = bc.indexOf('ns_produto_id'), iE = bc.indexOf('enviado');
    bk.forEach(function (l) { try { var E = JSON.parse(l[iE]); if (E && E.n) orig[String(l[iId])] = String(E.n).trim(); } catch (e) {} });
  } catch (e) { log_('Sistema', 'site: nomes originais (v89)', 'cópia das 15:42 não abriu: ' + String(e && e.message || e)); }
  var linhas = [], conta = {}, vistos = {};
  vinc.forEach(function (v) {
    var p = porId[v.produto_id], S = site[String(v.ns_produto_id)];
    if (!p || !S || vistos[p.id]) return; vistos[p.id] = 1;
    var vs = S.variants || [], va = vs.filter(function (x) { return String(x.id) === String(v.ns_variante_id); })[0];
    var nSagora = nsTexto_(S.name).trim(), nS = orig[String(S.id)] || nSagora, H = nsTexto_(S.handle), nP = String(p.nome || '').trim();
    var vals = va ? s88Vals_(va) : '', multi = vs.length > 1 || !!vals;
    var cadastradoNoPortal = ['equipe', 'manual'].indexOf(p.origem) >= 0;
    var sug, regra;
    if (multi && vs.length === 1 && /^(unico|padrao|default|u|un|unica)$/.test(n89Slug_(vals).replace(/-/g, ''))) multi = false, vals = '';
    if (multi) {
      var jaNoNome = n89Tok_(nS);   // "Camisola Venessa Plus" + "Vermelho / Plus" → "… · Vermelho"
      var vv = vals.split(/\s*\/\s*/).filter(function (x) { var t = n89Tok_(x); return x && !(t.length && t.every(function (w) { return jaNoNome.indexOf(w) >= 0; })); }).join(' / ');
      sug = nS + (vv ? ' · ' + vv : ''); regra = 'família do site + cor/tamanho';
    } else if (cadastradoNoPortal) {
      sug = n89Caixa_(n89Limpo_(nP)); regra = 'cadastrado no portal (nome do portal)';
    } else if (n89Slug_(nS) === n89Slug_(nP)) {
      sug = nS; regra = nS === nP ? 'já igual' : 'só maiúscula/acento: fica o do site';
    } else {
      sug = nS; regra = 'nome do site (vitrine)';
    }
    sug = sug.replace(/\s+/g, ' ').trim();
    conta[regra] = (conta[regra] || 0) + 1;
    if (orig[String(S.id)] && orig[String(S.id)] !== nSagora && regra.indexOf('portal') < 0) regra += ' · volta o nome original do site';
    linhas.push([p.id, p.origem || '', p.codigo || p.sku || '', nP, nSagora, orig[String(S.id)] || '', H, vals, sug, regra, String(S.id), '', '']);
  });
  var ss = SpreadsheetApp.getActiveSpreadsheet(), sh = ss.getSheetByName(N89_ABA) || ss.insertSheet(N89_ABA);
  sh.clear();
  sh.getRange(1, 1, 1, N89_CAB.length).setValues([N89_CAB]).setFontWeight('bold').setBackground('#C8102E').setFontColor('#ffffff');
  sh.setFrozenRows(1);
  if (linhas.length) sh.getRange(2, 1, linhas.length, N89_CAB.length).setNumberFormat('@').setValues(linhas);
  var mudam = linhas.filter(function (l) { return l[8] !== l[3]; }).length;
  var r = { ligados: linhas.length, originais: Object.keys(orig).length, nomes_do_portal_que_mudam: mudam, regras: conta };
  log_('Sistema', 'site: nomes comparados (v89)', JSON.stringify(r));
  Logger.log(JSON.stringify(r));
  return r;
}

function site89Aplicar() {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), sh = ss.getSheetByName(N89_ABA);
  if (!sh) throw new Error('rode site89Comparar primeiro');
  var v = sh.getDataRange().getDisplayValues(), cab = v[0], ix = {}; cab.forEach(function (c, i) { ix[c] = i; });
  var shP = aba_('Produtos'), dados = shP.getDataRange().getDisplayValues(), cabP = dados[0];
  var cId = cabP.indexOf('id'), cNome = cabP.indexOf('nome'), cAt = cabP.indexOf('atualizado_em'), linhaDe = {};
  for (var i = 1; i < dados.length; i++) linhaDe[dados[i][cId]] = i + 1;
  var feitos = 0, quando = agora_();
  for (var k = 1; k < v.length; k++) {
    var L = v[k], sug = String(L[ix.sugerido] || '').trim(), id = L[ix.produto_id], ln = linhaDe[id];
    if (!ln || sug.length < 3 || L[ix.aplicado_em]) continue;
    var atual = dados[ln - 1][cNome];
    if (sug === atual) continue;
    shP.getRange(ln, cNome + 1).setValue(sug);
    if (cAt >= 0) shP.getRange(ln, cAt + 1).setValue(quando);
    sh.getRange(k + 1, ix.nome_antes + 1, 1, 2).setValues([[atual, quando]]);
    feitos++;
  }
  PropertiesService.getScriptProperties().deleteProperty('S89_SEM_NOMES');
  var c = _n89Cfg(); c.nome = true; nscCfgGravar_(c);   // volta a mandar os nomes portal → site
  log_('Sistema', 'site: nomes do portal iguais ao site (v89)', feitos + ' produtos renomeados no portal · envio de nomes religado');
  Logger.log(feitos + ' renomeados');
  return feitos;
}

/* trava dos nomes: enquanto a Propriedade S89_SEM_NOMES existir, nenhuma rodada manda nome pro site (não depende da Config, que uma rodada em andamento pode regravar) */
var _n89Cfg = nscCfg_;
nscCfg_ = function () { var o = _n89Cfg(); try { if (PropertiesService.getScriptProperties().getProperty('S89_SEM_NOMES')) o.nome = false; } catch (e) {} return o; };
function site89TravarNomes() { PropertiesService.getScriptProperties().setProperty('S89_SEM_NOMES', agora_()); log_('Sistema', 'site: nomes travados (v89)', ''); Logger.log('travado'); }
