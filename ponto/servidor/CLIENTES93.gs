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
