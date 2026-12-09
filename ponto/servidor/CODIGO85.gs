/* ═══════════ Portal Equipe Las Vegas · v85 — Código automático para produto sem código de barras ═══════════
   Pedido da Madu (09/12/2026): "os produtos novos que eu estou cadastrando, que não tiver código de barras, eu quero que você
   coloque automaticamente o da próxima série — tem lingerie que não chega com código de barras, mas a gente precisa imprimir etiqueta e bipar".
   • Série = os códigos internos curtos do catálogo (só números, até 6 dígitos — ex.: 605, 3224). O próximo é o MAIOR + 1
     (e nunca volta atrás: guarda o último dado na Config, chave "codigo_serie_ultimo"). Pula qualquer número que já seja
     código ou SKU de outro produto. Vai no campo sku (o mesmo do "cód. 3224" da etiqueta); o EAN (codigo) fica vazio.
   • Automático em: produto novo cadastrado no portal sem código (produtoNovo), produto novo criado na entrada de mercadoria
     e produto novo que chega do site (importação da Nuvemshop) sem código.
   • op "gerarCodigo" {produto_id | ids:[...]} (equipe e administração): dá o próximo código a quem ainda não tem nenhum
     (usado na tela de etiquetas). Produto que já tem código não muda.
   Arquivo novo: colar no Apps Script como ÚLTIMO arquivo (CODIGO85) e implantar. */

function est85Proximo_(todos) {
  var usados = {}, max = 0;
  todos.forEach(function (p) {
    [String(p.sku || '').trim(), String(p.codigo || '').trim()].forEach(function (c) {
      if (!c) return; usados[c.replace(/^0+(?=\d)/, '')] = 1; usados[c] = 1;
      if (/^\d{1,6}$/.test(c)) max = Math.max(max, Number(c));
    });
  });
  var n = Math.max(max, Number(cfg_('codigo_serie_ultimo') || 0) || 0) + 1;
  while (usados[String(n)]) n++;
  return n;
}
/* dá código aos produtos (ids) que não têm nenhum; devolve {id: código} */
function est85Dar_(ids, por) {
  var quer = {}; (ids || []).forEach(function (i) { quer[String(i)] = 1; });
  if (!Object.keys(quer).length) return {};
  return comTrava_(function () {
    var todos = ler_('Produtos'), dados = {}, ultimo = 0;
    todos.forEach(function (p) {
      if (!quer[p.id] || String(p.sku || '').trim() || String(p.codigo || '').trim()) return;
      var n = est85Proximo_(todos);
      p.sku = String(n); p.atualizado_em = agora_(); gravar_('Produtos', p);
      dados[p.id] = p.sku; ultimo = n; setCfg_('codigo_serie_ultimo', String(n));
    });
    if (ultimo) log_(por || 'Sistema', 'código automático', Object.keys(dados).length + ' produto(s) · até ' + ultimo);
    return dados;
  });
}

/* produto novo cadastrado no portal sem código → já sai com o próximo da série */
var _estProdutoNovo85 = estProdutoNovo_;
estProdutoNovo_ = function (req, por) {
  var o = _estProdutoNovo85(req, por);
  if (o && o.id && !o.codigo) { try { var d = est85Dar_([o.id], por); if (d[o.id]) { o.sku = d[o.id]; o.codigoAuto = d[o.id]; } } catch (e) { log_('Sistema', 'erro código automático', String(e && e.message || e)); } }
  return o;
};

/* entrada de mercadoria: produtos novos da nota sem código */
var _estConfirmarDentro85 = estConfirmarDentro_;
estConfirmarDentro_ = function (req, por) {
  var r = _estConfirmarDentro85(req, por);
  try {
    var itens = (req && req.entrada && req.entrada.itens) || [], ids = itens.filter(function (i) { return i && i.criar && i.produto_id; }).map(function (i) { return i.produto_id; });
    if (ids.length) { var d = est85Dar_(ids, por); if (r && Object.keys(d).length) r.codigosAuto = d; }
  } catch (e) { log_('Sistema', 'erro código automático', String(e && e.message || e)); }
  return r;
};

/* produtos novos vindos do site (Nuvemshop) sem código */
if (typeof nsJuntarProdutos_ === 'function') {
  var _nsJuntar85 = nsJuntarProdutos_;
  nsJuntarProdutos_ = function (variantes, cfg, por) {
    var antes = {}; ler_('Produtos').forEach(function (p) { antes[p.id] = 1; });
    var r = _nsJuntar85(variantes, cfg, por);
    try {
      var novos = ler_('Produtos').filter(function (p) { return !antes[p.id] && !String(p.sku || '').trim() && !String(p.codigo || '').trim(); }).map(function (p) { return p.id; });
      if (novos.length) est85Dar_(novos, por || 'Site');
    } catch (e) { log_('Sistema', 'erro código automático', String(e && e.message || e)); }
    return r;
  };
}

var _estOp85 = estOp_;
estOp_ = function (req, por, admin) {
  if (String(req && req.op || '') === 'gerarCodigo') {
    var ids = Array.isArray(req.ids) ? req.ids.slice(0, 300) : [req.produto_id];
    var d = est85Dar_(ids.filter(Boolean).map(String), por);
    return { semPacote: true, codigos: d, proximo: est85Proximo_(ler_('Produtos')) };
  }
  return _estOp85(req, por, admin);
};
