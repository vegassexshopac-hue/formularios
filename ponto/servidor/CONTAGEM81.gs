/* ═══════════ Portal Equipe Las Vegas · v81 — Contagem por setor (categoria) ═══════════
   Pedido da Madu (07/12/2026): lista do que falta contar, separada por categoria, para cada uma saber o que ainda não foi bipado.
   • op "contagemFalta" {id}: devolve os produtos que o sistema diz ter no local (só os ids — NUNCA a quantidade, a contagem continua às cegas)
     e quem pegou cada setor.
   • op "contagemSetor" {id, categoria, acao: 'pegar' | 'soltar' | 'terminar' | 'reabrir'}: dona do setor e "setor concluído".
     Setor de outra pessoa: a equipe não toma; a administração pode soltar/reabrir qualquer um.
   Guarda os setores na aba Config, chave "cnt_setores_<id da contagem>".
   Arquivo novo: colar no Apps Script como ÚLTIMO arquivo (CONTAGEM81) e implantar. Sem ele o site mostra a lista pelo catálogo todo. */

function est81Esperados_(local) {
  var m = {};
  estSaldos_().forEach(function (s) { if (s.loja === local && s.qtd > 0) m[s.produto_id] = 1; });
  return Object.keys(m);
}
function est81Setores_(id) {
  try { var s = JSON.parse(cfg_('cnt_setores_' + id) || '{}'); return s && typeof s === 'object' ? s : {}; } catch (e) { return {}; }
}

var _estOp81 = estOp_;
estOp_ = function (req, por, admin) {
  var op = String(req && req.op || '');
  if (op === 'contagemFalta') {
    var c = estContagemAchar_(String(req.id || ''), false);
    return { semPacote: true, falta: { id: c.id, local: c.local, esperados: est81Esperados_(c.local), setores: est81Setores_(c.id) } };
  }
  if (op === 'contagemSetor') {
    var cat = String(req.categoria || '').trim().slice(0, 80), acao = String(req.acao || 'pegar');
    if (!cat) throw new Error('Escolha o setor');
    if (['pegar', 'soltar', 'terminar', 'reabrir'].indexOf(acao) < 0) throw new Error('Ação inválida');
    var setores = comTrava_(function () {
      var c = estContagemAchar_(String(req.id || ''), true), s = est81Setores_(c.id), eu = String(por || ''), x = s[cat];
      var deOutra = x && x.por && x.por !== eu;
      if (acao === 'pegar') {
        if (deOutra && !admin) throw new Error(String(x.por).split(' ')[0] + ' já está contando ' + cat);
        s[cat] = { por: eu, desde: agora_() };
      } else if (acao === 'soltar') {
        if (deOutra && !admin) throw new Error('Esse setor é de ' + String(x.por).split(' ')[0]);
        delete s[cat];
      } else if (acao === 'terminar') {
        if (deOutra && !admin) throw new Error('Esse setor é de ' + String(x.por).split(' ')[0]);
        s[cat] = { por: (x && x.por) || eu, desde: (x && x.desde) || agora_(), fim: agora_(), fim_por: eu };
      } else {   // reabrir
        if (x) { delete x.fim; delete x.fim_por; s[cat] = x; }
      }
      setCfg_('cnt_setores_' + c.id, JSON.stringify(s));
      log_(eu, 'contagem: setor ' + acao, c.nome + ' · ' + cat);
      return s;
    });
    return { semPacote: true, setores: setores };
  }
  return _estOp81(req, por, admin);
};
