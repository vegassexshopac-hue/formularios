/* ═══════════════════════════════════════════════════════════════
   LAS VEGAS SEX SHOP · PORTAL EQUIPE — ACESSO DE GERENTE (v98 · 22/12/2026)
   Pedido da Madu: quem é gerente precisa fazer o balanço, controlar o ponto, cuidar da rotina da
   loja e ver os números da equipe — sem usar o PIN da administração.
   ───────────────────────────────────────────────────────────────
   • Gerente = colaboradora ATIVA com "Gerente" no cargo (Administração › Cadastro da equipe).
     Tirou o cargo ou desativou → perde o acesso na hora.
   • Ela entra com o PIN DELA (gerEid + gerPinHash). O PIN da administração não muda e não é usado.
   • Só passam as ações da lista GER98_ACOES. O resto (cadastro e PINs, metas e prêmios, preços e
     produtos, regras, aparelhos, site, clientes, roleta, backup) continua só com a administração.
   • Ninguém decide sobre si mesma: o ponto, os pedidos, a venda cancelada, a sangria e o caixa da
     própria gerente ficam para a administração.
   • Tudo o que ela faz fica no histórico com o nome dela, e não como "Administração".
   • Na 1ª vez que roda, põe o cargo da Sabrynna como "Gerente" (uma vez só).
   ───────────────────────────────────────────────────────────────
   COMO INSTALAR: Arquivos › + › Script › nome: GERENTE98 — no FIM da lista (depois de todos).
   Implantar › Gerenciar implantações › lápis › Nova versão › Implantar.
   Para desfazer: apagar este arquivo e publicar Nova versão (o botão Gerência some sozinho do portal).
   ═══════════════════════════════════════════════════════════════ */

/* ação → 1 (inteira) ou a lista do que pode dentro dela (campo "op"; no admConfig, o campo "chave") */
var GER98_ACOES = {
  admDados: 1, admAoVivo: 1,
  admEstoque: ['contar', 'contagem', 'contagemAbrir', 'contagemFechar', 'contagemCancelar', 'contagemDetalhe', 'contagemAjustar', 'contagemLista', 'contagemFalta', 'contagemSetor', 'vincular'],
  admPonto: 1, admDecidir: 1,
  admEscala: 1,
  admSangria: 1, admOperacao: ['caixaConferir', 'caixaEsperado'], admCaixa48: ['obs'],
  admPdvPedidoCancel: 1,
  admEvento: 1, admApagarEvento: 1, admConfig: ['checklist']
};
var GER98_SO_ADM = 'Isso fica só com a administração';
var _ger98 = null;             // a gerente desta chamada (só depois de conferir o PIN dela)

function ger98Eh_(c) { return !!c && c.ativa === 'SIM' && /\bgerente\b/.test(norm_(c.cargo)); }

/* uma vez só: o cargo da Sabrynna vira "Gerente" */
function ger98Migrar_() {
  var props = PropertiesService.getScriptProperties();
  if (props.getProperty('GER98_MIGRADO')) return;
  try {
    comTrava_(function () {
      colabs_().forEach(function (c) {
        if (c.ativa !== 'SIM' || !/^(sabrynna|sabrina)\b/.test(norm_(c.nome)) || ger98Eh_(c)) return;
        var antes = c.cargo || 'sem cargo';
        c.cargo = 'Gerente'; gravar_('Colaboradoras', c);
        log_('Sistema', 'colaboradora', c.nome + ': cargo ' + antes + ' → Gerente (v98)');
      });
    });
    props.setProperty('GER98_MIGRADO', '1');
  } catch (e) {}               // não conseguiu agora: tenta de novo na próxima chamada
}

function ger98Pode_(req) {
  var a = String(req.a || '');
  if (!Object.prototype.hasOwnProperty.call(GER98_ACOES, a)) return false;
  var r = GER98_ACOES[a];
  if (r === 1) return true;
  var q = a === 'admConfig' ? req.chave : req.op;
  return typeof q === 'string' && r.indexOf(q) >= 0;
}
function ger98Achar_(aba, id) { return ler_(aba).filter(function (x) { return x.id === id; })[0] || null; }

/* ninguém decide sobre si mesma */
function ger98NaoSobreSi_(c, req) {
  var x, msg = '';
  if (req.a === 'admPonto' && req.eid === c.id) msg = 'O seu próprio ponto quem corrige é a administração. Mande o pedido em Meus pedidos.';
  else if (req.a === 'admDecidir') { x = ger98Achar_('Solicitacoes', req.id); if (x && x.colaboradora_id === c.id) msg = 'O seu próprio pedido quem responde é a administração.'; }
  else if (req.a === 'admSangria') { x = ger98Achar_('Sangrias', req.id); if (x && x.tirou_id === c.id) msg = 'Foi você quem tirou esta sangria: quem confere é a administração.'; }
  else if (req.a === 'admOperacao' && req.op === 'caixaConferir') {
    if (req.reabrir) msg = GER98_SO_ADM;
    x = ger98Achar_('Caixa', req.id); if (x && x.colaboradora_id === c.id) msg = 'Foi você quem fechou este caixa: quem confere é a administração.';
  }
  else if (req.a === 'admCaixa48') { x = ger98Achar_('CaixaMov', req.id); if (x && (x.por_id === c.id || x.colaboradora_id === c.id || x.por === c.nome || x.por2 === c.nome)) msg = 'Este registro do caixa é seu: quem confere é a administração.'; }
  else if (req.a === 'admPdvPedidoCancel') {
    x = ger98Achar_('CancelPedidos', req.id);
    var v = x && ger98Achar_('VendasPDV', x.venda_id);
    if ((x && x.colaboradora_id === c.id) || (v && (v.colaboradora_id === c.id || v.lancada_por_id === c.id))) msg = 'Essa venda é sua: quem cancela é a administração.';
  }
  if (msg) throw new Error(msg);
}

/* tira do pacote o que é só da administração */
function ger98Filtrar_(d) {
  if (!d || !d.ok || !d.colaboradoras) return d;
  ['roleta', 'nuvemshop', 'fidelidade', 'pontoGps', 'pontoGpsRaio', 'lojasGps', 'fotosChave'].forEach(function (k) { delete d[k]; });
  ['aparelhos', 'protocolos', 'trilha'].forEach(function (k) { if (d[k]) d[k] = []; });
  if (d.atalhos) d.atalhos = atalhos_(false);
  if (d.caixa48 && d.caixa48.whats) delete d.caixa48.whats;
  return d;
}

var _ger98ChecarAdmin = checarAdmin_;
checarAdmin_ = function (req) {
  if (_ger98) return;          // o PIN dela e a ação já foram conferidos logo abaixo, nesta mesma chamada
  return _ger98ChecarAdmin(req);
};

var _ger98Rodar = rodar_;
rodar_ = function (req) {
  if (!req || !req.gerEid) return _ger98Rodar(req);
  try {
    var c = checarColab_({ eid: req.gerEid, pinHash: req.gerPinHash, pin: req.gerPin });
    if (!ger98Eh_(c)) throw new Error('Seu acesso de gerente não está ativo. Fale com a administração.');
    if (!ger98Pode_(req)) throw new Error(GER98_SO_ADM);
    ger98NaoSobreSi_(c, req);
    var r2 = {}, k;
    for (k in req) if (['gerEid', 'gerPinHash', 'gerPin', 'adminPin', 'adminPinHash'].indexOf(k) < 0) r2[k] = req[k];
    if (r2.a === 'admSangria' && r2.conferiu) r2.conferiu = c.nome;
    if (r2.a === 'admOperacao') r2.quem = c.nome;
    if (r2.a === 'admPdvPedidoCancel') r2.por = c.nome;
    if (r2.motivo === 'Ajuste da administração') r2.motivo = 'Ajuste da gerência';
    _ger98 = c;
    return ger98Filtrar_(_ger98Rodar(r2));
  } catch (e) { return { ok: false, erro: String(e && e.message || e) }; }
  finally { _ger98 = null; }
};

/* o nome dela no lugar de "Administração" no histórico, no ponto e na contagem */
function ger98Por_(por) { return _ger98 && por === 'Administração' ? _ger98.nome + ' (gerente)' : por; }
var _ger98Log = log_;
log_ = function (quem, acao, detalhe) { return _ger98Log(ger98Por_(quem), acao, detalhe); };
var _ger98Dia = salvarDia_;
salvarDia_ = function (colab, data, mudancas, por, motivo) { return _ger98Dia(colab, data, mudancas, ger98Por_(por), motivo); };
var _ger98Est = estOp_;
estOp_ = function (req, por, admin) { return _ger98Est(req, _ger98 && por === 'Administração' ? _ger98.nome : por, admin); };

/* o portal dela sabe que é gerente (o botão Gerência só aparece com isto) */
var _ger98Dados = dadosColab_;
dadosColab_ = function (c) {
  ger98Migrar_();
  if (c && !ger98Eh_(c)) { var n = colabs_().filter(function (x) { return x.id === c.id; })[0]; if (ger98Eh_(n)) c = n; }
  var d = _ger98Dados.call(this, c);
  if (d && ger98Eh_(c)) d.gerencia = 1;
  return d;
};
var _ger98AdmDados = ADMIN.admDados;
ADMIN.admDados = function (req) { ger98Migrar_(); return _ger98AdmDados(req); };
