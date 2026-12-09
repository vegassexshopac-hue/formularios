/* ═══════════ Portal Equipe Las Vegas · v84 — Lista completa dos já contados ═══════════
   Pedido da Madu (09/12/2026): "quero mais completo, quero saber quais os que a gente já fez, algo mais pesquisável" (como a lista da Nuvemshop).
   • op "contagemLista" {id}: um item por produto com leitura na contagem — total contado, quanto cada pessoa contou,
     nº de leituras, primeira e última leitura (e quem fez a última), e quantas foram correções da administração.
     Só o CONTADO: nunca o saldo do sistema (a contagem continua às cegas).
   Arquivo novo: colar no Apps Script como ÚLTIMO arquivo (CONTAGEM84) e implantar. Sem ele o site mostra a lista só com o total. */

var _estOp84 = estOp_;
estOp_ = function (req, por, admin) {
  if (String(req && req.op || '') === 'contagemLista') {
    var c = estContagemAchar_(String(req.id || ''), false), m = {};
    ler_('ContagemLeituras').forEach(function (l) {
      if (l.contagem_id !== c.id || !l.produto_id) return;
      var x = m[l.produto_id] || (m[l.produto_id] = { produto_id: l.produto_id, total: 0, pessoas: {}, leituras: 0, primeira: '', ultima: '', ultimo_por: '', ajustes: 0 });
      var d = estNum_(l.delta), q = String(l.quando || ''), cru = String(l.por || ''), nm = cru.replace(/ \((link|desfez|ajuste)\)$/, '');
      x.total = Math.round((x.total + d) * 1000) / 1000;
      x.pessoas[nm] = Math.round(((x.pessoas[nm] || 0) + d) * 1000) / 1000;
      x.leituras++;
      if (/ \(ajuste\)$/.test(cru)) x.ajustes++;
      if (q && (!x.primeira || q < x.primeira)) x.primeira = q;
      if (q >= x.ultima) { x.ultima = q; x.ultimo_por = nm; }
    });
    return { semPacote: true, lista: Object.keys(m).map(function (k) { return m[k]; }) };
  }
  return _estOp84(req, por, admin);
};
