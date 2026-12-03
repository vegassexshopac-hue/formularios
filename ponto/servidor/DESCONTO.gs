/* ═══════════════════════════════════════════════════════════════
   LAS VEGAS SEX SHOP · PORTAL EQUIPE — LIMITE DE DESCONTO POR PESSOA (v75 · 03/12/2026)
   Pedido da Madu: vendedoras dão até 20% sozinhas; Sabrina (promovida a GERENTE), Madu e a
   administração podem dar até 100%.
   ───────────────────────────────────────────────────────────────
   • Quem manda no limite é quem ESTÁ LOGADA com o PIN (quem lança a venda), não a escolhida em
     "Quem vendeu?". Assim uma vendedora não libera 100% só escolhendo a Sabrina na lista.
   • Gerente / dona = cargo com "gerente", "proprietária", "dona", "sócia", "diretora" ou "admin",
     ou o nome começando com Madu, Maria Eduarda, Sabrina ou Sabrynna.
   • Equipe = o "Desconto máximo que a vendedora pode dar sozinha" de Administração › PDV › Regras.
     Na 1ª vez que este arquivo roda, se ali estiver o padrão antigo (15%), passa para 20% sozinho
     (uma vez só — depois a administração pode mudar à vontade por aquela tela).
   • Vale para o desconto digitado, com cartão fidelidade e com cupom da roleta (todos leem o mesmo limite).
   ───────────────────────────────────────────────────────────────
   COMO INSTALAR: Arquivos › + › Script › nome: DESCONTO — no FIM da lista (depois de todos).
   Implantar › Gerenciar implantações › lápis › Nova versão › Implantar.
   Para desfazer: apagar este arquivo e publicar Nova versão (volta o limite único da tela de Regras).
   ═══════════════════════════════════════════════════════════════ */

var DESC75 = { equipe: 20, gerente: 100, antigo: 15 };
var _desc75Quem = null;        // quem está logada nesta chamada (enquanto monta o pacote ou grava a venda)

function desc75Gerente_(c) {
  if (!c) return false;
  var cargo = norm_(c.cargo), nome = norm_(c.nome);
  return /gerente|propriet|dona|socia|diretor|admin/.test(cargo) || /^(madu|maria eduarda|sabrina|sabrynna)\b/.test(nome);
}

/* uma vez só: o limite da equipe que estava no padrão antigo (15%) vira 20% */
function desc75Migrar_() {
  var props = PropertiesService.getScriptProperties();
  if (props.getProperty('DESC75_MIGRADO')) return;
  try {
    var c = cfgJson_('pdv', {}) || {};
    if (c.desconto_max == null || Number(c.desconto_max) === DESC75.antigo) {
      c.desconto_max = DESC75.equipe;
      setCfg_('pdv', JSON.stringify(c));
      log_('Sistema', 'config', 'desconto da equipe 15% → 20% (v75)');
    }
  } catch (e) {}
  props.setProperty('DESC75_MIGRADO', '1');
}

var _desc75Cfg = pdvCfg_;
pdvCfg_ = function () {
  desc75Migrar_();
  var o = _desc75Cfg();
  if (_desc75Quem && desc75Gerente_(_desc75Quem)) { o.desconto_max = Math.max(Number(o.desconto_max) || 0, DESC75.gerente); o.gerente = 1; }
  return o;
};

/* marca quem está logada enquanto monta o pacote dela (o site lê o limite do pacote) */
var _desc75Dados = dadosColab_;
dadosColab_ = function (c) {
  var antes = _desc75Quem;
  _desc75Quem = c || null;
  try { return _desc75Dados.apply(this, arguments); } finally { _desc75Quem = antes; }
};

/* e enquanto grava a venda — mesmo quando a venda é lançada para outra colega ("Quem vendeu?") */
var _desc75Venda = COLAB.venda;
COLAB.venda = function (c, req) {
  var antes = _desc75Quem;
  _desc75Quem = c || null;
  try { return _desc75Venda(c, req); } finally { _desc75Quem = antes; }
};
