/* ═══════════════════════════════════════════════════════════════
   LAS VEGAS SEX SHOP · PORTAL EQUIPE — TRANSFERÊNCIA DE PRODUTOS (v99 · 23/12/2026)
   Pedido da Madu: fazer a transferência Bosque ↔ Centro pelo sistema, e não pelo WhatsApp, com tudo registrado.
   ───────────────────────────────────────────────────────────────
   O estoque continua sendo movimentado pelo ESTOQUE.gs (sai da origem ao enviar, entra no destino ao conferir).
   Este arquivo só acrescenta o que faltava no registro:
   • extras: o que vai junto e não tem cadastro (sacolas, copos, fechamento de caixa…), com o que chegou de cada um.
     Não mexe no estoque. Dá para mandar uma transferência só com extras.
   • levado_por: quem levou a mercadoria.
   • obs_receb: observação de quem recebeu.
   As 3 colunas novas entram sozinhas no fim da aba Transferencias.
   ───────────────────────────────────────────────────────────────
   COMO INSTALAR: Arquivos › + › Script › nome: TRANSFER99 — no FIM da lista (depois de todos).
   Implantar › Gerenciar implantações › lápis › Nova versão › Implantar.
   Para desfazer: apagar este arquivo e publicar Nova versão (a tela nova continua, sem os campos acima).
   ═══════════════════════════════════════════════════════════════ */

['extras', 'levado_por', 'obs_receb'].forEach(function (c) { if (ABAS.Transferencias.indexOf(c) < 0) ABAS.Transferencias.push(c); });

function trf99Extras_(lista) {
  var l = [];
  (Array.isArray(lista) ? lista.slice(0, 60) : []).forEach(function (x) {
    var nome = String(x && x.nome || '').replace(/\s+/g, ' ').trim().slice(0, 80), q = estNum_(x && x.qtd);
    if (nome) l.push({ nome: nome, qtd: q > 0 ? q : 1 });
  });
  return l;
}
function trf99Achar_(id) { return ler_('Transferencias').filter(function (x) { return x.id === id; })[0] || null; }

/* o portal só mostra os campos novos quando o servidor avisa que sabe guardar */
var _trf99Pacote = estPacote_;
estPacote_ = function (admin) { var p = _trf99Pacote.apply(this, arguments); if (p) p.transf99 = 1; return p; };

var _trf99Transf = estTransf_;
estTransf_ = function (t) {
  var o = _trf99Transf(t);
  try { o.extras = JSON.parse(t.extras || '[]'); } catch (e) { o.extras = []; }
  if (!Array.isArray(o.extras)) o.extras = [];
  return o;
};

/* ───────── enviar ───────── (já roda dentro da trava do estTransferir_) */
var _trf99Enviar = estTransferirDentro_;
estTransferirDentro_ = function (req, por, admin) {
  var extras = trf99Extras_(req.extras), levou = String(req.levado_por || '').trim().slice(0, 60), r, t;
  var temItens = Array.isArray(req.itens) && req.itens.some(function (i) { return i && estNum_(i.qtd) > 0; });
  if (temItens || !extras.length) {
    r = _trf99Enviar(req, por, admin);
    if (!extras.length && !levou) return r;
    t = trf99Achar_(r.id);
    if (!t || t.extras || t.levado_por) return r;         // reenvio do mesmo pedido: já estava gravado
    t.extras = JSON.stringify(extras); t.levado_por = levou; gravar_('Transferencias', t);
    var o = estTransf_(t); if (r.repetida) o.repetida = true; return o;
  }
  /* só extras: nada sai do estoque, mas o envio e o recebimento ficam registrados do mesmo jeito */
  var locais = estLocaisMapa_(), de = String(req.de || ''), para = String(req.para || ''), uid = estUid_(req.uid);
  if (uid) { var ja = trf99Achar_('T' + uid); if (ja) { var r0 = estTransf_(ja); r0.repetida = true; return r0; } }
  if (!locais[de] || !locais[para]) throw new Error('Escolha de onde sai e para onde vai');
  if (de === para) throw new Error('Origem e destino são o mesmo local');
  t = { id: 'T' + (uid || new Date().getTime() + '' + Math.floor(Math.random() * 1e3)), criada_em: agora_(), de: de, para: para, itens: '[]', qtd_total: '0',
        status: 'em_transito', por: por, recebida_em: '', recebida_por: '', divergencias: '[]', obs: String(req.obs || '').slice(0, 200),
        extras: JSON.stringify(extras), levado_por: levou, obs_receb: '' };
  gravar_('Transferencias', t);
  log_(por, 'transferência', locais[de].nome + ' → ' + locais[para].nome + ' · ' + extras.length + ' item(ns) sem cadastro · em_transito');
  return estTransf_(t);
};

/* ───────── receber ───────── (já roda dentro da trava do estReceberTransf_) */
var _trf99Receber = estReceberTransfDentro_;
estReceberTransfDentro_ = function (req, por) {
  var r = _trf99Receber(req, por);                        // confere, põe no estoque do destino e grava quem recebeu
  var obs = String(req.obs_receb || '').trim().slice(0, 200), extras = r.extras || [];
  if (!extras.length && !obs) return r;
  var t = trf99Achar_(r.id), divs = r.divergencias || [], cheg = Array.isArray(req.extras) ? req.extras : [];
  extras.forEach(function (x, n) {
    var q = cheg[n] == null ? x.qtd : Math.max(0, Math.min(x.qtd, estNum_(cheg[n])));
    x.recebido = q;
    if (q !== x.qtd) divs.push({ produto: x.nome, enviado: x.qtd, recebido: q, extra: 1 });
  });
  t.extras = JSON.stringify(extras); t.obs_receb = obs; t.divergencias = JSON.stringify(divs);
  gravar_('Transferencias', t);
  return estTransf_(t);
};
