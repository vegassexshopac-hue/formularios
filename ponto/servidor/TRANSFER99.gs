/* ═══════════════════════════════════════════════════════════════
   LAS VEGAS SEX SHOP · PORTAL EQUIPE — TRANSFERÊNCIA DE PRODUTOS (v99 · 23/12/2026)
   Pedido da Madu: fazer a transferência Bosque ↔ Centro pelo sistema, e não pelo WhatsApp, com tudo registrado.
   ───────────────────────────────────────────────────────────────
   As peças boas continuam no ESTOQUE.gs (saem da origem ao enviar, entram no destino ao conferir).
   Este arquivo acrescenta o que vai junto:
   • defeitos: peças com defeito. Saem do estoque de venda da origem e NÃO entram no de venda do destino. Depois de recebidas
     ficam na lista "Com defeito" até a administração dizer o que foi feito (fornecedor, descarte, troca ou voltou para a venda).
   • dinheiro: fechamentos de caixa (de/até) e dinheiro em R$. Quem recebe conta e digita o valor; a diferença fica registrada.
     É só o registro de quem levou e quem recebeu: não lança sangria nem muda o fechamento do caixa.
   • extras: o que não tem cadastro (sacolas, copos…). Não mexe no estoque.
   • levado_por e obs_receb.
   As colunas novas entram sozinhas no fim da aba Transferencias.
   ───────────────────────────────────────────────────────────────
   COMO INSTALAR: Arquivos › + › Script › nome: TRANSFER99 — no FIM da lista (depois de todos).
   Implantar › Gerenciar implantações › lápis › Nova versão › Implantar.
   Para desfazer: apagar este arquivo e publicar Nova versão (a tela continua, sem os campos acima).
   ═══════════════════════════════════════════════════════════════ */

['extras', 'levado_por', 'obs_receb', 'defeitos', 'dinheiro'].forEach(function (c) { if (ABAS.Transferencias.indexOf(c) < 0) ABAS.Transferencias.push(c); });
EST_TIPOS.defeito = 'Com defeito (saiu da venda)';
EST_TIPOS.defeito_volta = 'Com defeito (voltou para a venda)';
var TRF99_BAIXAS = { fornecedor: 'Devolvida ao fornecedor', descarte: 'Descartada', troca: 'Trocada', venda: 'Consertada, voltou para a venda' };

function trf99Json_(v, p) { try { var o = JSON.parse(v || ''); return o == null ? p : o; } catch (e) { return p; } }
function trf99Achar_(id) { return ler_('Transferencias').filter(function (x) { return x.id === id; })[0] || null; }
function trf99Txt_(v, n) { return String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, n); }
function trf99Extras_(lista) {
  var l = [];
  (Array.isArray(lista) ? lista.slice(0, 60) : []).forEach(function (x) {
    var nome = trf99Txt_(x && x.nome, 80), q = estNum_(x && x.qtd);
    if (nome) l.push({ nome: nome, qtd: q > 0 ? q : 1 });
  });
  return l;
}
function trf99Defeitos_(lista) {
  var l = (Array.isArray(lista) ? lista.slice(0, 100) : []).filter(function (x) { return x && estNum_(x.qtd) > 0; });
  if (!l.length) return [];
  var cat = {}; ler_('Produtos').forEach(function (p) { cat[p.id] = p; });
  return l.map(function (x) {
    if (!cat[x.produto_id]) throw new Error('Produto não encontrado');
    return { produto_id: x.produto_id, produto: cat[x.produto_id].nome, qtd: estNum_(x.qtd), motivo: trf99Txt_(x.motivo, 80), ja: x.ja ? 1 : 0 };   // ja = já tinha saído do estoque antes
  });
}
function trf99Dinheiro_(d) {
  if (!d) return null;
  var re = /^\d{4}-\d{2}-\d{2}$/, o = { de: re.test(d.de) ? d.de : '', ate: re.test(d.ate) ? d.ate : '', valor: Math.round(Number(d.valor) * 100) / 100 || 0, fim: trf99Txt_(d.fim, 60) };
  if (o.valor < 0) throw new Error('Valor em dinheiro inválido');
  if (!o.ate) o.ate = o.de; if (!o.de) o.de = o.ate;
  if (o.ate < o.de) { var x = o.de; o.de = o.ate; o.ate = x; }
  return o.de || o.valor ? o : null;
}
function trf99Mover_(defs, local, sinal, tipo, ref, por) {
  var l = defs.filter(function (x) { return !x.ja; }).map(function (x) { return { produto_id: x.produto_id, produto: x.produto, loja: local, delta: sinal * x.qtd, obs: 'com defeito' + (x.motivo ? ': ' + x.motivo : '') }; });
  if (l.length) estMovimentar_(l, tipo, ref, por, '');
}

/* o portal só mostra os campos novos quando o servidor avisa que sabe guardar */
var _trf99Pacote = estPacote_;
estPacote_ = function (admin) {
  var p = _trf99Pacote.apply(this, arguments); if (!p) return p;
  p.transf99 = 2; p.baixas99 = TRF99_BAIXAS; p.defeitos99 = [];
  ler_('Transferencias').forEach(function (t) {
    if (t.status !== 'recebida') return;
    trf99Json_(t.defeitos, []).forEach(function (x, n) {
      if (!x.baixa && x.recebido > 0) p.defeitos99.push({ t: t.id, n: n, local: t.para, produto: x.produto, qtd: x.recebido, motivo: x.motivo, em: t.recebida_em });
    });
  });
  return p;
};
var _trf99Transf = estTransf_;
estTransf_ = function (t) {
  var o = _trf99Transf(t);
  o.extras = trf99Json_(t.extras, []); o.defeitos = trf99Json_(t.defeitos, []); o.dinheiro = trf99Json_(t.dinheiro, null);
  return o;
};

/* ───────── enviar ───────── (já roda dentro da trava do estTransferir_) */
var _trf99Enviar = estTransferirDentro_;
estTransferirDentro_ = function (req, por, admin) {
  var extras = trf99Extras_(req.extras), defs = trf99Defeitos_(req.defeitos), din = trf99Dinheiro_(req.dinheiro), levou = trf99Txt_(req.levado_por, 60);
  if (!extras.length && !defs.length && !din && !levou) return _trf99Enviar(req, por, admin);
  var locais = estLocaisMapa_(), de = String(req.de || ''), para = String(req.para || ''), uid = estUid_(req.uid), t = uid ? trf99Achar_('T' + uid) : null, repetida = !!t;
  if (t && t.extras) { var r0 = estTransf_(t); r0.repetida = true; return r0; }          // reenvio: já estava tudo gravado
  if (!locais[de] || !locais[para]) throw new Error('Escolha de onde sai e para onde vai');
  if (de === para) throw new Error('Origem e destino são o mesmo local');
  var bons = (Array.isArray(req.itens) ? req.itens : []).filter(function (i) { return i && estNum_(i.qtd) > 0; });
  if (!bons.length && !extras.length && !defs.length && !din) throw new Error('Nenhum item com quantidade');
  if (!t) {
    var saem = bons.concat(defs.filter(function (x) { return !x.ja; }));
    if (saem.length) estConferirSaldo_(estItensValidos_(saem), de, admin);               // peças boas + com defeito, juntas, têm de caber no saldo
    if (bons.length) t = trf99Achar_(_trf99Enviar(req, por, admin).id);
    else {
      t = { id: 'T' + (uid || new Date().getTime() + '' + Math.floor(Math.random() * 1e3)), criada_em: agora_(), de: de, para: para, itens: '[]', qtd_total: '0',
            status: 'em_transito', por: por, recebida_em: '', recebida_por: '', divergencias: '[]', obs: String(req.obs || '').slice(0, 200) };
    }
  }
  t.extras = JSON.stringify(extras); t.defeitos = JSON.stringify(defs); t.dinheiro = din ? JSON.stringify(din) : ''; t.levado_por = levou; t.obs_receb = '';
  gravar_('Transferencias', t);
  var ref = locais[de].nome + ' → ' + locais[para].nome;
  trf99Mover_(defs, de, -1, 'defeito', ref, por);
  if (!bons.length || defs.length || din) log_(por, 'transferência', ref + ' · vai junto: ' + [defs.length ? defs.length + ' produto(s) com defeito' : '', din ? 'fechamentos/dinheiro' : '', extras.length ? extras.length + ' item(ns) sem cadastro' : ''].filter(String).join(', '));
  var o = estTransf_(t); if (repetida) o.repetida = true; return o;
};

/* ───────── receber ───────── (já roda dentro da trava do estReceberTransf_) */
var _trf99Receber = estReceberTransfDentro_;
estReceberTransfDentro_ = function (req, por) {
  var a = trf99Achar_(req.id), din = a && trf99Json_(a.dinheiro, null), contou = null;
  if (a && a.status === 'em_transito' && din && din.valor) {
    contou = req.dinheiro == null || req.dinheiro === '' ? NaN : Math.round(Number(req.dinheiro) * 100) / 100;
    if (isNaN(contou) || contou < 0) throw new Error('Conte o dinheiro e digite o valor que chegou. Se o campo não aparece, feche e abra o portal de novo.');
  }
  var r = _trf99Receber(req, por);                        // confere, põe as peças boas no estoque do destino e grava quem recebeu
  var obs = trf99Txt_(req.obs_receb, 200), extras = r.extras, defs = r.defeitos, divs = r.divergencias || [];
  if (!extras.length && !defs.length && !din && !obs) return r;
  function conf(lista, cheg, marca) {
    cheg = Array.isArray(cheg) ? cheg : [];
    lista.forEach(function (x, n) {
      var q = cheg[n] == null ? x.qtd : Math.max(0, Math.min(x.qtd, estNum_(cheg[n]))); x.recebido = q;
      if (q !== x.qtd) { var d = { produto: x.nome || x.produto, enviado: x.qtd, recebido: q, extra: 1 }; d[marca] = 1; divs.push(d); }
    });
  }
  conf(defs, req.defeitos, 'defeito'); conf(extras, req.extras, 'junto');
  if (din) {
    din.fech_ok = !din.de || req.fechamentos !== false ? 1 : 0;
    if (!din.fech_ok) divs.push({ produto: 'Fechamentos de caixa', enviado: 1, recebido: 0, extra: 1, fech: 1 });
    if (din.valor) { din.recebido = contou; if (contou !== din.valor) divs.push({ produto: 'Dinheiro', enviado: din.valor, recebido: contou, extra: 1, dinheiro: 1 }); }
  }
  var t = trf99Achar_(r.id);
  t.extras = JSON.stringify(extras); t.defeitos = JSON.stringify(defs); t.dinheiro = din ? JSON.stringify(din) : ''; t.obs_receb = obs; t.divergencias = JSON.stringify(divs);
  gravar_('Transferencias', t);
  if (divs.length) log_(por, 'transferência recebida', 'diferença: ' + divs.map(function (d) { return d.produto + ' (' + d.enviado + ' → ' + d.recebido + ')'; }).join(', ').slice(0, 400));
  return estTransf_(t);
};

/* cancelou antes de chegar: a peça com defeito volta para onde estava, igual às outras */
var _trf99Cancelar = estCancelarTransfDentro_;
estCancelarTransfDentro_ = function (req, por) {
  var a = trf99Achar_(req.id), r = _trf99Cancelar(req, por);
  if (a) trf99Mover_(trf99Json_(a.defeitos, []), estLocalVivo_(a.de), 1, 'transf_cancelada', 'Volta para a origem', por);
  return r;
};

/* o que foi feito com a peça com defeito (só a administração) */
var _trf99Op = estOp_;
estOp_ = function (req, por, admin) {
  if (!req || req.op !== 'defeitoBaixa') return _trf99Op.apply(this, arguments);
  if (!admin) throw new Error('Só a administração pode fazer isso');
  if (!Object.prototype.hasOwnProperty.call(TRF99_BAIXAS, String(req.como))) throw new Error('Escolha o que foi feito');
  return comTrava_(function () {
    var t = trf99Achar_(req.id), defs = t ? trf99Json_(t.defeitos, []) : [], x = defs[Number(req.n)];
    if (!x || t.status !== 'recebida' || !(x.recebido > 0)) throw new Error('Peça com defeito não encontrada');
    if (x.baixa) throw new Error('Essa peça já foi resolvida');
    x.baixa = { como: req.como, em: agora_(), por: por };
    t.defeitos = JSON.stringify(defs); gravar_('Transferencias', t);
    if (req.como === 'venda') estMovimentar_([{ produto_id: x.produto_id, produto: x.produto, loja: estLocalVivo_(t.para), delta: x.recebido }], 'defeito_volta', 'Consertada', por, '');
    log_(por, 'peça com defeito', x.produto + ' · ' + x.recebido + ' · ' + TRF99_BAIXAS[req.como]);
    return {};
  });
};
