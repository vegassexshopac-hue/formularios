/* ═══════════ Portal Equipe Las Vegas · v98 — acesso de GERENTE ═══════════
   Quem tem "Gerente" no cargo ganha o botão Gerência no próprio portal (Início e menu) e abre as telas da
   administração que são da função dela, com o PIN DELA:
     Precisa de mim · Balanço (Estoque › Contagens) · Ponto (hoje, pedidos, espelho, banco) · Escala ·
     Caixa e sangria · Cancelamentos · Mural, Agenda e Checklist · Arena, Metas (só ver) e Produtividade.
   Não aparecem: cadastro e PINs, editar metas/prêmios, preços e produtos, regras, aparelhos, site, clientes, roleta.
   Quem manda de verdade é o servidor (GERENTE98.gs): o que não está na lista dele é recusado. Aqui é só a tela.
   Sem o GERENTE98.gs publicado nada muda para ninguém (o servidor não manda "gerencia" no pacote). */
const GER98 = {dentro:false, sess:null, abrindo:false};
const GER98_TELAS = ['central','arena','metas','pdv','caixa','estoque','hoje','pedidos','escala','mes','banco','produtividade','mural','agenda','checklist'];
const GER98_ACOES = ['admDados','admAoVivo','admEstoque','admPonto','admDecidir','admEscala','admSangria','admOperacao','admCaixa48','admPdvPedidoCancel','admEvento','admApagarEvento','admConfig'];
const GER98_SO_ADM = 'Isso fica só com a administração';
const ger98Sou = () => !!(S.sess && S.sess.dados && S.sess.dados.gerencia);
const ger98On = () => !!(S.adm && S.adm.perfil==='gerente');
const ger98Eu = () => (GER98.sess && GER98.sess.dados && GER98.sess.dados.colaboradora) || {};

/* ───────── entrar e sair ───────── */
async function ger98Abrir(){
  if(GER98.abrindo || !ger98Sou()) return;
  GER98.abrindo = true; S.portalTab = 'inicio';
  const sess = S.sess, c = sess.cred || {};
  const cred = {gerEid:sess.eid, ...(c.pinHash ? {gerPinHash:c.pinHash} : {gerPin:c.pin})};
  const v = document.createElement('div'); v.className = 'ger98-abre'; v.innerHTML = '<div><div class="ic">👑</div><b>Abrindo a Gerência…</b><div class="barra"><i></i></div></div>';
  document.body.appendChild(v);
  try{
    const d = await api('admDados', cred);
    if(S.sess !== sess) return;                       // saiu enquanto carregava
    GER98.sess = sess; GER98.dentro = true; S.sess = null;
    S.adm = {cred, dados:d, tab:'central', eid:null, mes:mesDe(d.hoje), perfil:'gerente', _v34:true, v5:true, estSub:'contagens', pdvSub:'cancel'};
    S.tela = 'admin'; render(); window.scrollTo(0, 0);
  }catch(e){ toast(erroRede(e) ? 'Sem conexão com a internet. Tente de novo.' : e.message, true); }
  finally{ GER98.abrindo = false; v.remove(); }
}
async function ger98Atualizar(sess){                  // o portal dela volta com os dados novos (escala, avisos…)
  try{ const d = await api('dados', {eid:sess.eid, ...sess.cred}); if(S.sess===sess){ sess.dados = d; if(S.tela==='portal' && S.portalTab==='inicio' && !modalAberto()) render(); } }catch(e){}
}

const _renderV98 = render;
render = function render(){
  let voltou = false;
  if(GER98.dentro && !ger98On()){                     // tocou em sair/voltar: volta para o portal dela, sem pedir PIN
    if(!S.adm && !S.sess && S.tela==='inicio'){ S.sess = GER98.sess; S.tela = 'portal'; S.portalTab = 'inicio'; voltou = true; }
  }
  const eu = GER98.dentro;
  document.body.classList.toggle('ger98', ger98On());
  NOMES34.pdv = ger98On() ? 'Cancelamentos' : 'PDV';
  const r = _renderV98.apply(this, arguments);
  if(eu) LS.set('lv_ultimo', 'eq');                   // o aparelho continua lembrando dela, nunca da administração
  if(GER98.dentro && !ger98On()){ const s = GER98.sess; GER98.dentro = false; GER98.sess = null; if(voltou) ger98Atualizar(s); }
  return r;
};
if(typeof admGuardar==='function'){ const _g = admGuardar; admGuardar = function admGuardar(){ if(GER98.dentro) return; return _g.apply(this, arguments); }; }
if(typeof admEsquecer==='function'){ const _e = admEsquecer; admEsquecer = function admEsquecer(){ if(GER98.dentro) return; return _e.apply(this, arguments); }; }
if(typeof admLembrada==='function'){ const _l = admLembrada; admLembrada = function admLembrada(){ return ger98On() ? false : _l.apply(this, arguments); }; }

/* o que não é da função dela nem sai do aparelho (telas que se atualizam sozinhas) */
const _apiV98 = api;
api = async function api(a){
  if(ger98On() && /^adm/.test(a) && !GER98_ACOES.includes(a)) throw new Error(GER98_SO_ADM);
  return _apiV98.apply(this, arguments);
};
/* Kommo, comprovante e entregas pedem o PIN da administração: aqui dentro ficam quietos */
if(typeof kmQuem==='function'){ const _k = kmQuem; kmQuem = function kmQuem(){ return ger98On() ? null : _k.apply(this, arguments); }; }
if(typeof c53Quem==='function'){ const _c = c53Quem; c53Quem = function c53Quem(){ return ger98On() ? null : _c.apply(this, arguments); }; }
if(typeof ent50Quem==='function'){ const _q = ent50Quem; ent50Quem = function ent50Quem(){ return ger98On() ? null : _q.apply(this, arguments); }; }
if(typeof site44Adm==='function'){ const _s = site44Adm; site44Adm = function site44Adm(){ return ger98On() ? false : _s.apply(this, arguments); }; }
if(typeof p41Kommo==='function'){ const _p = p41Kommo; p41Kommo = async function p41Kommo(){ if(ger98On()){ P41.k = P41.prod = null; P41.kErro = 'motor antigo'; return null; } if(P41.kErro==='motor antigo') P41.kErro = ''; return _p.apply(this, arguments); }; }

/* ───────── telas ───────── */
const _telaAdminV98 = telaAdmin;
telaAdmin = function telaAdmin(){
  if(!ger98On()) return _telaAdminV98.apply(this, arguments);
  const A = S.adm;
  if(!GER98_TELAS.includes(A.tab)) A.tab = 'central';
  if(A.estSub!=='contagens' && A.estSub!=='contar') A.estSub = 'contagens';
  A.pdvSub = 'cancel';
  const t = document.createElement('template'); t.innerHTML = _telaAdminV98.apply(this, arguments);
  t.content.querySelectorAll('.abas button').forEach(b=>{ const m = (b.getAttribute('onclick')||'').match(/adm\.tab='([\w-]+)'/); if(m && !GER98_TELAS.includes(m[1])) b.remove(); });
  if(A.tab==='estoque' || A.tab==='pdv') t.content.querySelectorAll('.pdv-sub').forEach(x=>x.remove());
  return t.innerHTML;
};
const _admMetasV98 = admMetas;
admMetas = function admMetas(){
  if(!ger98On()) return _admMetasV98.apply(this, arguments);
  return `<div style="max-width:420px;margin-bottom:12px">${seletorMes(S.adm.mes,'admMudarMes')}</div>${painelMetasHTML(S.adm.mes, true)}
    <p class="apagado" style="font-size:13px;margin-top:12px">Metas e premiação são definidas pela administração.</p>`;
};
const _admCentralV98 = admCentral34;
admCentral34 = function admCentral34(){
  const h = _admCentralV98.apply(this, arguments);
  return ger98On() ? h.replace(/, (Madu|Matheus) 👋/, `, ${esc(primeiroNome(ger98Eu().nome||''))} 👋`) : h;
};
/* Produtividade sem a parte da Kommo (só a administração abre aquele motor): sai da tela e da conta do índice, em vez de aparecer zerada */
const GER98_KOMMO = ['resposta','tarefas','msgs'];
const _p41PesosV98 = p41Pesos;
p41Pesos = function p41Pesos(){
  const p = _p41PesosV98.apply(this, arguments);
  if(!ger98On()) return p;
  GER98_KOMMO.forEach(k=>{ p[k] = 0; });
  const t = Object.values(p).reduce((a,b)=>a+b, 0) || 1;
  Object.keys(p).forEach(k=>{ p[k] = p[k]*100/t; });
  return p;
};
const _admProdutividadeV98 = admProdutividade;
admProdutividade = function admProdutividade(){
  if(!ger98On()) return _admProdutividadeV98.apply(this, arguments);
  if(GER98_KOMMO.includes(P41.aba)) P41.aba = 'indice';
  P41.k = P41.prod = null; P41.kErro = 'motor antigo';
  const t = document.createElement('template'); t.innerHTML = _admProdutividadeV98.apply(this, arguments);
  t.content.querySelectorAll('.p41-cardp').forEach(c=>{ if(/Kommo|mensagens|clientes atendidas/.test(c.querySelector('.p41-lbl')?.textContent||'')) c.remove(); });
  t.content.querySelectorAll('.p41-abas button').forEach(x=>{ if(GER98_KOMMO.some(k=>(x.getAttribute('onclick')||'').includes(`'${k}'`))) x.remove(); });
  t.content.querySelector('.p41-semkommo')?.closest('section').remove();
  const sub = t.content.querySelector('.p41-topo p'); if(sub) sub.textContent = sub.textContent.replace(', pelo checklist e pela Kommo', ' e pelo checklist');
  return t.innerHTML;
};
/* alertas de compras e transferências abrem telas que não são dela */
const _opAlertasV98 = opAlertas;
opAlertas = function opAlertas(){ const L = _opAlertasV98.apply(this, arguments); return ger98On() ? L.filter(a=>a.i!=='ti-shopping-cart-plus' && a.i!=='ti-truck') : L; };

/* ninguém decide sobre si mesma (o servidor também recusa) */
const _cardPedidoV98 = cardPedido;
cardPedido = function cardPedido(s, admin){
  const h = _cardPedidoV98.apply(this, arguments);
  if(!ger98On() || s.colaboradora_id!==ger98Eu().id) return h;
  return h.replace(/<button class="btn p ok" onclick="decidir\([\s\S]*?Recusar<\/button>/, '<span class="selo info">Seu pedido: quem responde é a administração</span>');
};
/* o editor do ponto (app4.js) é o último arquivo a carregar: espera a página terminar */
document.addEventListener('DOMContentLoaded', ()=>{
  const base = abrirEditor;
  abrirEditor = function abrirEditor(eid){
    if(ger98On() && eid===ger98Eu().id){ toast('O seu próprio ponto quem corrige é a administração. Mande em Meus pedidos.', true); return; }
    return base.apply(this, arguments);
  };
});
const _admConferirSangriaV98 = admConferirSangria;
admConferirSangria = function admConferirSangria(){
  const r = _admConferirSangriaV98.apply(this, arguments);
  if(ger98On()){ const i = $('#sg-conf'); if(i){ if(!i.value) i.value = primeiroNome(ger98Eu().nome||''); i.readOnly = true; } }
  return r;
};

/* menu: quem está e como volta */
const _cascaV98 = montarCasca12;
montarCasca12 = function montarCasca12(){
  /* o grupo só existe enquanto o menu é montado: o "Mais" do celular usa a mesma lista e não conhece este item */
  const g = ger98Sou() && {n:'Gerente', cor:'var(--g-vendas)', k:['ger98']};
  if(g) GRUPOS_PORTAL.unshift(g);
  let w;
  try{ w = _cascaV98.apply(this, arguments); }
  finally{ if(g) GRUPOS_PORTAL.splice(GRUPOS_PORTAL.indexOf(g), 1); }
  if(ger98On()){
    const m = $('#menu12'), c = ger98Eu(), box = m && m.querySelector('.menu-eu');
    if(box){ const av = box.querySelector('.av'); if(av){ av.innerHTML = '👑'; av.style.background = c.cor || '#F5B524'; } const t = box.querySelector('div'); if(t) t.innerHTML = `<b>${esc(primeiroNome(c.nome||''))}</b><small>Gerência</small>`; }
    const s = m && m.querySelector('[data-sair] span'); if(s) s.textContent = 'Voltar ao meu portal';
  }
  return w;
};
const _itensBuscaV98 = itensBusca;
itensBusca = function itensBusca(){
  if(!ger98On()){
    const r = _itensBuscaV98.apply(this, arguments);
    if(ger98Sou()) r.unshift({t:'Gerência', s:'Balanço, ponto, escala, caixa e números da equipe', i:'ti-crown', go:()=>ger98Abrir()});
    return r;
  }
  const nome = {...NOMES34, estoque:'Balanço (contagens)', pdv:'Cancelamentos de venda'};
  return GER98_TELAS.map(k=>({t:nome[k]||k, s:'Gerência', i:'ti-crown', go:()=>{ S.adm.tab = k; render(); }}));
};

/* ───────── botão Gerência no portal dela ───────── */
NOMES12.portal.ger98 = 'Gerência';
const _telaPortalV98 = telaPortal;
telaPortal = function telaPortal(){
  const h = _telaPortalV98.apply(this, arguments);
  if(!ger98Sou()) return h;
  return h.replace(/<div class="abas([^>]*)>/, m => m + `<button class="aba" style="flex:0 0 auto" onclick="S.portalTab='ger98';ger98Abrir()"><i class="ti ti-crown"></i> Gerência </button>`);
};
const ger98Card = () => `<button class="ger98-card" onclick="ger98Abrir()"><span class="ic">👑</span><span class="cresce"><b>Gerência</b><small>Balanço, ponto da equipe, escala, caixa e números</small></span><i class="ti ti-chevron-right"></i></button>`;
const _portalInicioV98 = portalInicio;
portalInicio = function portalInicio(){
  const h = _portalInicioV98.apply(this, arguments);
  if(!ger98Sou()) return h;
  return ger98Card() + h;
};

const _portalMaisV98 = portalMais;
portalMais = function portalMais(){ const h = _portalMaisV98.apply(this, arguments); return ger98Sou() ? ger98Card() + h : h; };

document.head.insertAdjacentHTML('beforeend', `<style>
.ger98-card{display:flex;align-items:center;gap:14px;width:100%;text-align:left;margin:0 0 14px;padding:14px 16px;border-radius:18px;color:#fff;background:linear-gradient(120deg,#1C1416,#7d0b16 60%,#E3101F);box-shadow:0 14px 30px -16px rgba(227,16,31,.7);cursor:pointer;transition:transform .2s}
.ger98-card:hover{transform:translateY(-2px)}.ger98-card:active{transform:scale(.985)}
.ger98-card .ic{font-size:28px}.ger98-card b{display:block;font-size:17px}.ger98-card small{display:block;font-size:13px;opacity:.88}.ger98-card>i{font-size:22px}
.ger98-abre{position:fixed;inset:0;z-index:999;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.88);text-align:center}
.ger98-abre .ic{font-size:44px}.ger98-abre b{display:block;margin:8px 0 12px;font-size:17px;color:#1C1416}
.ger98-abre .barra{position:static;width:190px;height:7px;padding:0;border-radius:99px;background:rgba(0,0,0,.08);overflow:hidden;margin:0 auto}
.ger98-abre .barra i{display:block;height:100%;width:40%;border-radius:99px;background:linear-gradient(90deg,#E3101F,#F5B524);animation:pin36Barra 1.1s ease-in-out infinite}
/* botões que são só da administração (o servidor também recusa) */
${['cnApagar(','cnDesfazer(','apagarDia(','opCaixaCfgModal(','cx48AdmCfg(','cx48AdmReabrir(','opFecharCaixa(','admPdvCancelar(','admAbrirVenda('].map(f=>`body.ger98 [onclick*="${f}"]`).join(',')}{display:none!important}
</style>`);
