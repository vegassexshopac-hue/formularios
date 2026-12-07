/* ═══════════════════════════════════════════════════════════════
   LAS VEGAS SEX SHOP · VENDA DA KOMMO CONTA NA META (Portal Equipe) — v77 · 07/12/2026
   Problema achado em 07/12: a venda do WhatsApp/Instagram lançada no PDV com o botão "Kommo"
   NÃO entrava na meta (aba Vendas). A ideia da v41 era a meta vir da própria Kommo quando o lead vai
   para "Venda ganha", mas os leads chegam com valor R$ 0 → essas vendas sumiam da meta, do ranking e da
   Árvore da Meta. Ex.: Isabel vendeu R$ 2.329,95 em 02/12 e R$ 1.991,93 em 04/12 no PDV, mas a meta só via
   R$ 1.754,97 e R$ 339,98 — e as duas bolinhas da árvore não apareciam.
   A partir de 01/12/2026 (M77_DESDE):
   1) venda da Kommo no PDV soma na meta de quem vendeu (como qualquer venda do PDV);
   2) cancelar essa venda tira da meta;
   3) o valor do lead da Kommo ("Venda ganha") deixa de somar, para não contar duas vezes;
   4) setCfg_ grava TODAS as linhas repetidas da aba Config (havia "arvore" e "camp_jogos" em dobro:
      o portal lia a de baixo e gravava a de cima → a árvore "ligava" de novo a cada acesso).
   Acerto das vendas de dezembro já feitas: rodar m77Acertar UMA vez pelo editor (Executar).
   Arquivo SEPARADO — fica DEPOIS de todos (o último da lista do Apps Script).
   ═══════════════════════════════════════════════════════════════ */

var M77_DESDE = '2026-12-01';
ABAS.VendasPDV = ABAS.VendasPDV.concat(['meta_kommo']);   // 'sim' = já somou na meta (o acerto e o cancelar olham isto)
function m77Conta_(v) { return !!v && v.origem === 'kommo' && String(v.data) >= M77_DESDE; }

/* soma na aba Vendas e devolve a linha nova para atualizar a tela de quem vendeu */
function m77Somar_(v, sinal, por) {
  pdvAgregar_(v.data, v.loja, { id: v.colaboradora_id, nome: v.colaboradora }, sinal * (Number(v.total) || 0), por);
  v.meta_kommo = sinal > 0 ? 'sim' : 'tirada'; gravar_('VendasPDV', v);
}

/* 1) venda */
var _m77Vender = pdvVenderDentro_;
pdvVenderDentro_ = function (c, req) {
  var d = _m77Vender(c, req);
  if (!req || !req.kommo || !d || !d.pdvVenda || d.pdvRepetida) return d;
  try {
    var v = ler_('VendasPDV').filter(function (x) { return x.id === d.pdvVenda.id; })[0];
    if (m77Conta_(v) && v.status !== 'cancelada' && v.meta_kommo !== 'sim') {
      m77Somar_(v, 1, c.nome + ' (PDV · Kommo)');
      var ch = v.data + '|' + v.loja + '|' + v.colaboradora_id, nova = ler_('Vendas').filter(function (x) { return x.chave === ch; })[0];
      if (nova && d.metas && Array.isArray(d.metas.vendas)) {
        var lista = d.metas.vendas.filter(function (x) { return x.chave !== ch; });
        if (mesDe_(nova.data) === d.metas.mes) lista.push(limpar_(nova));
        d.metas.vendas = lista;
      }
    }
  } catch (e) { log_('Sistema', 'erro meta venda kommo', String(e && e.message || e)); }
  return d;
};

/* 2) cancelar */
var _m77Cancelar = pdvCancelarLinha_;
pdvCancelarLinha_ = function (v, por, motivo) {
  var antes = v && ler_('VendasPDV').filter(function (x) { return x.id === v.id; })[0];
  _m77Cancelar(v, por, motivo);
  try {
    var depois = v && ler_('VendasPDV').filter(function (x) { return x.id === v.id; })[0];
    if (m77Conta_(depois) && depois.meta_kommo === 'sim' && antes && antes.status !== 'cancelada' && depois.status === 'cancelada')
      m77Somar_(depois, -1, por + ' (cancelou PDV #' + depois.numero + ' · Kommo)');
  } catch (e) { log_('Sistema', 'erro meta cancelar kommo', String(e && e.message || e)); }
};

/* 3) total do dia lançado à mão: volta a contar a venda da Kommo (ela agora está na meta) */
var _m77SomaDia = pdvSomaDia_;
pdvSomaDia_ = function (data, loja, eid) {
  if (String(data) < M77_DESDE) return _m77SomaDia(data, loja, eid);
  return r2_(ler_('VendasPDV').filter(function (v) { return v.data === data && v.loja === loja && v.colaboradora_id === eid && v.status !== 'cancelada'; })
    .reduce(function (s, v) { return s + (Number(v.total) || 0); }, 0));
};

/* 4) valor do lead da Kommo não soma mais (a venda já entrou pelo PDV) */
var _m77KmAplicar = kmAplicar_;
kmAplicar_ = function (row, sinal, quem) {
  if (row && String(row.data) >= M77_DESDE) return;
  return _m77KmAplicar(row, sinal, quem);
};

/* 5) Config com chave repetida: grava em todas as linhas da chave */
setCfg_ = function (k, v) {
  var rs = ler_('Config').filter(function (x) { return x.chave === k; });
  if (!rs.length) gravar_('Config', { chave: k, valor: v, descricao: '' });
  rs.forEach(function (r) { r.valor = v; gravar_('Config', r); });
  _cfg = null;
};

/* ACERTO ÚNICO: soma na meta as vendas da Kommo de dezembro que já passaram pelo PDV.
   Rodar pelo editor: escolher m77Acertar › Executar. Só soma as que ainda não estão marcadas meta_kommo = sim (nunca soma duas vezes). */
function m77Acertar() {
  var P = PropertiesService.getScriptProperties();
  if (P.getProperty('m77_acertado')) return 'Já acertado em ' + P.getProperty('m77_acertado');
  return comTrava_(function () {
    if (P.getProperty('m77_acertado')) return 'Já acertado';
    var vs = ler_('VendasPDV').filter(function (v) { return m77Conta_(v) && v.status !== 'cancelada' && v.meta_kommo !== 'sim'; }), soma = 0, porPessoa = {};
    vs.forEach(function (v) {
      m77Somar_(v, 1, 'Acerto v77 (venda Kommo #' + v.numero + ')');
      soma += Number(v.total) || 0; porPessoa[v.colaboradora] = r2_((porPessoa[v.colaboradora] || 0) + (Number(v.total) || 0));
    });
    P.setProperty('m77_acertado', agora_());
    var txt = vs.length + ' vendas · R$ ' + r2_(soma) + ' · ' + JSON.stringify(porPessoa);
    log_('Sistema', 'acerto meta kommo (v77)', txt);
    return txt;
  });
}
