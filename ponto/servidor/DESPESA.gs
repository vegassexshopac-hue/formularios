/* ═══════════ DESPESA.gs — v83: retirada do caixa para compras da loja (água, parafuso…) ═══════════
   Pedido da Madu (07/12/2026): "um botão pra retirar dinheiro do caixa pra comprar algumas coisas
   quando precisa… tipo água, hoje teve que comprar alguns parafusos".
   Colar no Apps Script como o ÚLTIMO arquivo (Arquivos › + › Script › DESPESA) e publicar Nova versão.

   Como funciona
   • Caixa e sangria › "Despesa (compra)": quem retirou (PIN), valor, o que comprou (tipo + descrição) e foto do cupom (opcional).
   • Fica na aba CaixaMov (tipo 'despesa', colunas categoria e anexo) e SAI do dinheiro esperado do fechamento
     (dinheiro = abertura + suprimentos + vendas em dinheiro − sangrias − despesas).
   • Só com o caixa aberto e ainda não fechado; segue a regra "só no computador da loja" como o suprimento.
   • O fechamento do dia grava o total de despesas (coluna 'despesas' da aba Caixa). */

ABAS.CaixaMov = ABAS.CaixaMov.concat(['categoria', 'anexo']);
ABAS.Caixa = ABAS.Caixa.concat(['despesas']);

var DP83_CATS = { agua: 'Água e café', limpeza: 'Limpeza', material: 'Material / ferramenta', manutencao: 'Manutenção', escritorio: 'Escritório', outro: 'Outro' };

function dp83Dia_(data, loja) {
  return ler_('CaixaMov').filter(function (m) { return m.data === data && m.loja === loja && m.tipo === 'despesa'; });
}
function dp83Total_(data, loja) {
  return dp83Dia_(data, loja).reduce(function (s, m) { return opxR2_(s + cx48Num_(m.valor)); }, 0);
}

function dp83Registrar_(req) {
  var c = checarColab_(req);
  return comTrava_(function () {
    var ap = cx48Terminal_(req, req.loja), loja = cx48Loja_(req, ap), hoje = hoje_();
    if (!cx48Abertura_(hoje, loja)) throw new Error('Abra o caixa antes de registrar a despesa.');
    if (cx48Fechado_(hoje, loja)) throw new Error('O caixa de hoje já foi fechado.');
    var v = valor_(req.valor);
    if (!(v > 0)) throw new Error('Digite o valor que saiu da gaveta');
    if (v > 2000) throw new Error('Valor alto demais para despesa do caixa. Fale com a administração.');
    var cat = DP83_CATS[req.categoria] ? req.categoria : '';
    if (!cat) throw new Error('Escolha o que foi comprado');
    var desc = String(req.obs || '').trim();
    if (desc.length < 3) throw new Error('Escreva o que comprou (ex.: 2 galões de água)');
    var anexo = '';
    var b64 = String((req.foto && req.foto.base64) || '').replace(/^data:image\/\w+;base64,/, '');
    if (b64) {
      try {
        var bytes = Utilities.base64Decode(b64);
        if (bytes.length > 1500 && bytes.length < 3 * 1024 * 1024) {
          var raiz = pastaAnexos_(), it = raiz.getFoldersByName('Despesas do caixa');
          var pasta = it.hasNext() ? it.next() : raiz.createFolder('Despesas do caixa');
          var nome = hoje + ' ' + hora_().replace(':', 'h') + ' - ' + loja + ' - ' + DP83_CATS[cat] + ' - R$ ' + v + '.jpg';
          anexo = 'https://drive.google.com/file/d/' + pasta.createFile(Utilities.newBlob(bytes, 'image/jpeg', nome)).getId() + '/view';
        }
      } catch (e) { anexo = ''; }
    }
    var m = { id: 'CM' + new Date().getTime() + Math.floor(Math.random() * 1e3), data: hoje, loja: loja, tipo: 'despesa', criado_em: agora_(),
              por_id: c.id, por: c.nome, por2_id: '', por2: '', contado: '', esperado: '', diferenca: '', valor: String(v),
              obs: desc.slice(0, 300), status: 'ok', terminal: ap ? ap.nome || ap.id : '', categoria: cat, anexo: anexo };
    gravar_('CaixaMov', m);
    log_(c.nome, 'despesa do caixa', loja + ' R$ ' + v + ' · ' + DP83_CATS[cat] + ' · ' + desc + (anexo ? ' · cupom: ' + anexo : ''));
    return { status: 'ok', valor: v, loja: loja, categoria: DP83_CATS[cat], foto: !!anexo };
  });
}

/* o dinheiro esperado na gaveta desconta as despesas */
var _dp83Esperado = opxEsperado_;
opxEsperado_ = function (data, loja) {
  var e = _dp83Esperado(data, loja), d = 0;
  try { d = dp83Total_(data, loja); } catch (x) { d = 0; }
  e.despesas = d;
  if (d) e.esperado.dinheiro = opxR2_((Number(e.esperado.dinheiro) || 0) - d);
  return e;
};

/* o fechamento guarda o total de despesas do dia */
var _dp83Fechar = opxFechar_;
opxFechar_ = function (req, por, eid, admin) {
  var f = _dp83Fechar(req, por, eid, admin);
  try {
    var data = f && f.data, loja = f && f.loja, d = dp83Total_(data, loja);
    if (f) f.despesas = d;
    if (d) {
      var r = ler_('Caixa').filter(function (x) { return x.id === f.id; })[0];
      if (r) { r.despesas = String(d); gravar_('Caixa', r); }
    }
  } catch (e) {}
  return f;
};

/* o cartão do caixa mostra as despesas de hoje (quem, o quê, quanto) */
var _dp83Pacote = cx48Pacote_;
cx48Pacote_ = function (admin) {
  var p = _dp83Pacote(admin);
  try {
    var hoje = hoje_(), movs = ler_('CaixaMov').filter(function (m) { return m.data === hoje && m.tipo === 'despesa'; });
    Object.keys(p.lojas || {}).forEach(function (k) {
      p.lojas[k].despesas = movs.filter(function (m) { return m.loja === k; }).map(function (m) {
        return { por: m.por, hora: String(m.criado_em).slice(11, 16), valor: cx48Num_(m.valor), categoria: DP83_CATS[m.categoria] || m.categoria || '', obs: m.obs || '', foto: !!m.anexo };
      });
    });
    p.despesaCats = DP83_CATS;
  } catch (e) {}
  return p;
};

var _dp83Rodar = rodar_;
rodar_ = function (req) {
  if (req && req.a === 'caixa' && req.op === 'despesa') {
    try {
      var r = dp83Registrar_(req);
      return { ok: true, feito: r, caixa48: cx48Pacote_(false) };
    } catch (e) { return { ok: false, erro: String(e && e.message || e) }; }
  }
  return _dp83Rodar(req);
};
