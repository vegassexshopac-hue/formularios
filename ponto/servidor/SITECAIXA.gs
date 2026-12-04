/* ═══════════════════════════════════════════════════════════════
   LAS VEGAS SEX SHOP · PORTAL EQUIPE — PEDIDOS DO SITE NO CAIXA (v76 · 04/12/2026)
   Pedido da Madu: "o portal não está contando os pedidos do site no PDV, as colaboradoras estão
   precisando passar manualmente para o caixa bater".
   ───────────────────────────────────────────────────────────────
   Por quê não batia: o pedido do site é pago pelo Mercado Pago e o dinheiro cai na mesma conta que a
   equipe confere no fechamento (ex.: 03/12, Bosque, Pix +R$ 150,64 = pedido #769). O esperado do
   caixa só somava as vendas do PDV — então a equipe lançava o pedido de novo no PDV.
   O que muda:
   • O pedido do site PAGO entra sozinho no esperado do caixa da loja que separa (Bosque),
     no dia em que foi pago, na forma em que foi pago (Pix; cartão de crédito à vista/parcelado; débito).
     Cancelado, estornado ou não pago não entra.
   • O pedido passa a guardar forma_pag, parcelas_pag e pago_em (vindos da Nuvemshop).
     Pedido antigo sem forma guardada conta como Pix (todos os lançados à mão até hoje foram Pix).
   • NÃO entra na meta de ninguém nem na aba Vendas (o relatório diário já mostra o site à parte).
   • A administração vê no esperado (caixaEsperado) a parte do site: e.site = { qtd, total, pedidos }.
   ⚠️ A equipe NÃO deve mais passar o pedido do site no PDV — senão conta duas vezes.
   ───────────────────────────────────────────────────────────────
   COMO INSTALAR: Arquivos › + › Script › nome: SITECAIXA — no FIM da lista (depois do DESCONTO).
   Implantar › Gerenciar implantações › lápis › Nova versão › Implantar.
   Para desfazer: apagar este arquivo e publicar Nova versão.
   ═══════════════════════════════════════════════════════════════ */

ABAS.VendasSite = ABAS.VendasSite.concat(['forma_pag', 'parcelas_pag', 'pago_em']);
var SC76_LOJA = typeof SITE_LOJA === 'string' ? SITE_LOJA : 'bosque';

/* ───────── o pedido guarda como e quando foi pago ───────── */
var _sc76DoSite = nsPedidoDoSite_;
nsPedidoDoSite_ = function (o) {
  var v = _sc76DoSite(o), pd = o.payment_details || {};
  var m = String(pd.method || o.payment_method || '').toLowerCase();
  v.forma_pag = /debit/.test(m) ? 'debito' : /credit|card|cartao|cartão/.test(m) ? 'credito' : /pix/.test(m) ? 'pix' : (m ? m.slice(0, 20) : '');
  v.parcelas_pag = String(Math.max(1, Number(pd.installments) || 1));
  var pago = '';
  if (o.paid_at) { try { var d = new Date(o.paid_at); if (!isNaN(d.getTime())) pago = Utilities.formatDate(d, TZ, 'yyyy-MM-dd HH:mm'); } catch (e) {} }
  v.pago_em = pago;
  return v;
};

/* dia em que o dinheiro entrou: pago_em; sem ele, o dia do pedido */
function sc76DiaPago_(v) {
  var p = String(v.pago_em || '');
  return /^\d{4}-\d{2}-\d{2}/.test(p) ? p.slice(0, 10) : String(v.data || '').slice(0, 10);
}
function sc76Pago_(v) {
  if (/cancel|void|refund/i.test(String(v.status || '') + ' ' + String(v.pagamento_status || ''))) return false;
  return String(v.pagamento_status || '') === 'paid';
}
/* forma no caixa: pix | dinheiro | debito | credito_vista | credito_parc (o resto — saldo do Mercado Pago, boleto… — vai no Pix) */
function sc76Forma_(v) {
  var f = String(v.forma_pag || '');
  if (f === 'credito') return (Number(v.parcelas_pag) || 1) > 1 ? 'credito_parc' : 'credito_vista';
  if (f === 'debito') return 'debito';
  return 'pix';
}
/** Pedidos do site pagos no dia que entram no caixa desta loja. */
function sc76SiteDia_(data, loja) {
  var t = { qtd: 0, total: 0, pix: 0, debito: 0, credito_vista: 0, credito_parc: 0, pedidos: [] };
  if (loja !== SC76_LOJA) return t;
  try {
    ler_('VendasSite').forEach(function (v) {
      if (!sc76Pago_(v) || sc76DiaPago_(v) !== data) return;
      var tot = opxR2_(opxNum_(v.total)); if (tot <= 0) return;
      var f = sc76Forma_(v);
      t[f] = opxR2_(t[f] + tot); t.total = opxR2_(t.total + tot); t.qtd++;
      t.pedidos.push({ numero: v.numero, total: tot, forma: f });
    });
  } catch (e) { log_('Sistema', 'site no caixa erro', String(e && e.message || e)); }
  return t;
}

/* ───────── o esperado do caixa soma os pedidos do site ───────── */
var _sc76Esperado = opxEsperado_;
opxEsperado_ = function (data, loja) {
  var e = _sc76Esperado(data, loja), s = sc76SiteDia_(data, loja);
  e.site = s;
  if (!s.qtd) return e;
  ['pix', 'debito', 'credito_vista', 'credito_parc'].forEach(function (k) {
    if (!s[k]) return;
    e.esperado[k] = opxR2_((Number(e.esperado[k]) || 0) + s[k]);
    e.vendas[k] = opxR2_((Number(e.vendas[k]) || 0) + s[k]);
    if (k === 'credito_vista' || k === 'credito_parc') e.vendas.credito = opxR2_((Number(e.vendas.credito) || 0) + s[k]);
  });
  e.vendas.total = opxR2_((Number(e.vendas.total) || 0) + s.total);
  e.vendas.site = s.total; e.vendas.site_qtd = s.qtd;
  return e;
};
