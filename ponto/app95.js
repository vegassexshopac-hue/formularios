/* ═══════════ v95 (12/12/2026) — CLIENTES NA ADMINISTRAÇÃO: painel detalhado + parâmetros ═══════════
   Pedido da Madu: "faltou colocar o botão clientes na administração, só que bem mais detalhado, com parâmetros e tudo mais".
   Administração › Vendas › Clientes ganha 3 abas na frente das que já existiam:
     📊 Painel        — números das clientes, identificação da cliente nas vendas, equipe (vendas, sugestões, anotações,
                        contatos, cadastros), sugestões que viraram venda (por tipo, produto, últimas), melhores clientes
     🛍️ Últimas vendas — a mesma lista da equipe, com os filtros de loja e de quem vendeu
     ⚙️ Parâmetros    — quanto dura cada tipo de produto, regras da lista de reposição, cliente especial e o que a
                        equipe pode (sugestão na comanda, ver as últimas vendas, editar cadastro, mudar aniversário, IA)
   Servidor: CLIENTES93.gs (ops painel e cfg_salvar). Para voltar: tirar a linha do app95 no app9.js. */
(function(){ if(typeof CL94==='undefined' || typeof admClientes!=='function' || typeof cl94Api!=='function') return;
const st = document.createElement('style'); st.textContent = `
.a95-k{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin-bottom:14px}
.a95-k div{background:#fff;border:1px solid #f0e6e7;border-radius:16px;padding:12px 13px;animation:cl93Sobe .35s both}
.a95-k b{display:block;font-size:24px;line-height:1.1}.a95-k small{display:block;font-size:12px;color:var(--creme2,#777);line-height:1.3;margin-top:3px}
.a95-k i{font-style:normal;font-size:11.5px;font-weight:800;color:#1a7f4b;background:#e8f7ee;border-radius:99px;padding:1px 7px;margin-left:4px;vertical-align:middle}
.a95-bx{background:#fff;border:1px solid #f0e6e7;border-radius:18px;padding:14px 15px;margin-bottom:12px;animation:cl93Sobe .35s both}
.a95-bx h4{margin:0 0 3px;font-size:16px}.a95-bx .sub{font-size:12.5px;color:var(--creme2,#777);margin:0 0 10px;line-height:1.4}
.a95-met{height:18px;border-radius:99px;background:#f3ecec;overflow:hidden;margin:6px 0 4px}
.a95-met i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#E3101F,#F5B524);transform-origin:left;animation:cl94Barra .9s cubic-bezier(.2,.8,.2,1) both}
.a95-met.bom i{background:linear-gradient(90deg,#1a7f4b,#5fd08a)}
.a95-tb{width:100%;border-collapse:collapse;font-size:13.5px}.a95-tb th{font-size:11.5px;text-align:right;color:var(--creme2,#777);font-weight:700;padding:6px 6px;border-bottom:2px solid #f3e2e4;white-space:nowrap}
.a95-tb th:first-child,.a95-tb td:first-child{text-align:left}.a95-tb td{padding:8px 6px;border-bottom:1px solid #f4eeee;text-align:right;white-space:nowrap}
.a95-tb td small{color:var(--creme2,#777);font-size:11.5px;display:block}.a95-rol{overflow-x:auto}
.a95-pct{display:inline-block;min-width:44px;text-align:center;border-radius:99px;padding:1px 8px;font-weight:800;font-size:12px}
.a95-pct.a{background:#e8f7ee;color:#1a7f4b}.a95-pct.m{background:#fff3d6;color:#8a5a00}.a95-pct.b{background:#fde8ea;color:#B30A17}
.a95-tp{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px}.a95-tp span{background:#faf6f6;border-radius:14px;padding:7px 12px;font-size:13px}.a95-tp b{font-size:15px}
.a95-li{display:flex;gap:10px;align-items:center;padding:8px 0;border-top:1px solid #f4eeee;font-size:13.5px}.a95-li:first-child{border-top:0}
.a95-li .t{flex:1;min-width:0}.a95-li .t b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.a95-li .t small{color:var(--creme2,#777);font-size:12px}
.a95-li .v{font-weight:800;white-space:nowrap}.a95-li.abre{cursor:pointer}.a95-li.abre:hover{background:#fff8f8}
.a95-li .pos{width:26px;height:26px;border-radius:50%;background:#f3ecec;font-weight:800;font-size:12px;display:grid;place-items:center;flex:none}
.a95-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}@media(max-width:900px){.a95-2{grid-template-columns:minmax(0,1fr)}}
/* parâmetros */
.a95-p{display:flex;gap:12px;align-items:center;padding:11px 0;border-top:1px solid #f4eeee}.a95-p:first-of-type{border-top:0}
.a95-p .t{flex:1;min-width:0}.a95-p .t b{display:block;font-size:14.5px}.a95-p .t small{display:block;font-size:12.5px;color:var(--creme2,#777);line-height:1.4}
.a95-n{display:flex;align-items:center;gap:6px;flex:none}
.a95-n button{width:36px;height:36px;border-radius:50%;border:1.5px solid #e6dcdd;background:#fff;font-size:19px;font-weight:700;cursor:pointer;transition:transform .1s,border-color .2s}
.a95-n button:hover{border-color:#E3101F}.a95-n button:active{transform:scale(.9)}
.a95-n input{width:64px;text-align:center;padding:8px 4px;border-radius:12px;border:1.5px solid #e6dcdd;font:inherit;font-size:16px;font-weight:800}
.a95-n span{font-size:12px;color:var(--creme2,#777);min-width:30px}
.a95-n input.mud{border-color:#F5B524;background:#fffaf0}
.a95-sw{flex:none;display:inline-flex;border-radius:99px;background:#f1eded;padding:3px}
.a95-sw button{border:0;background:none;border-radius:99px;padding:8px 14px;font:inherit;font-size:13px;font-weight:800;cursor:pointer;color:#8b7f81;transition:background .2s,color .2s}
.a95-sw button.on.s{background:#1a7f4b;color:#fff}.a95-sw button.on.n{background:#8b7f81;color:#fff}
.a95-sv{position:sticky;bottom:10px;display:flex;gap:8px;background:rgba(255,255,255,.94);backdrop-filter:blur(6px);border:1px solid #f0e6e7;border-radius:18px;padding:10px;box-shadow:0 10px 30px -12px rgba(0,0,0,.3);margin-top:6px}
.a95-sv .ok{flex:1;border:0;border-radius:14px;background:linear-gradient(120deg,#B30A17,#E3101F);color:#fff;font:inherit;font-weight:800;font-size:15px;padding:12px;cursor:pointer}
.a95-sv .ok[disabled]{opacity:.45;cursor:default}.a95-sv .pd{border:1.5px solid #e6dcdd;background:#fff;border-radius:14px;padding:0 14px;font:inherit;font-weight:700;font-size:13px;cursor:pointer}
`; document.head.appendChild(st);

const A95 = window.A95 = { d:null, cfg:null, padrao:null, carregando:false, erro:'', form:null, visto:false, salvando:false };
const MES = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;

async function a95Carregar(forcar){
  if(A95.carregando || (A95.d && !forcar)) return;
  A95.carregando = true; A95.erro = '';
  try{ const r = await cl94Api({op:'painel'}); A95.d = r.painel; A95.cfg = r.cfg; A95.padrao = r.padrao; A95.form = null; CL94.cfg = CL94.cfg || {}; }
  catch(e){ A95.erro = /desconhecida/i.test(e.message) ? 'O painel ainda não foi ligado no servidor (publicar o CLIENTES93 no Apps Script).' : e.message; }
  A95.carregando = false; if(S.tela==='admin' && S.adm?.tab==='clientes') render();
}
window.a95Atualizar = () => { A95.d = null; a95Carregar(true); render(); };

/* ═════════ 📊 painel ═════════ */
function a95Painel(){
  if(A95.erro) return `<div class="nota warn"><i class="ti ti-info-circle"></i><div>${esc(A95.erro)} <button class="btn p" onclick="a95Atualizar()">Tentar de novo</button></div></div>`;
  if(!A95.d){ a95Carregar(); return `<div class="a95-k">${'<div><div class="cl93-sk" style="height:52px"></div></div>'.repeat(6)}</div>`; }
  const P = A95.d, C = P.clientes, V = P.vendas, G = P.sugestoes, mes = MES[Number(P.mes.slice(5))-1], ident = pct(V.identificadas, V.mes);
  const k = (n, t, extra='') => `<div><b class="num">${n}${extra}</b><small>${t}</small></div>`;
  const faixa = p => p >= 70 ? 'a' : p >= 40 ? 'm' : 'b';
  const TP = {repor:'🔁 Hora de repor', combina:'🧩 Combina', junto:'🧺 Levam junto', favorita:'❤️ A cara dela', queridinho:'⭐ Queridinho', sug:'✨ Sugestão'};
  const CT = {posvenda:'🛍️ Pós-venda', repor:'🔁 Reposição', aniversario:'🎂 Aniversário', cashback:'💸 Cashback', sumida:'💭 Sumida', contato:'💬 Contato avulso', whatsapp:'💬 WhatsApp'};
  const contatos = Object.keys(P.contatos||{});
  return `<div class="a95-k">
      ${k(C.total, 'clientes no cadastro')}
      ${k(C.com_whats, 'com WhatsApp', `<i>${pct(C.com_whats, C.total)}%</i>`)}
      ${k(C.com_aniversario, 'com aniversário', `<i>${pct(C.com_aniversario, C.total)}%</i>`)}
      ${k(C.novas_mes, 'cadastradas em '+mes)}
      ${k(C.com_compra, 'já compraram pelo portal')}
      ${k(C.ativas_30, 'compraram nos últimos 30 dias')}
      ${k(C.recorrentes, 'voltaram (2 compras ou mais)', `<i>${pct(C.recorrentes, C.com_compra)}%</i>`)}
      ${k(C.sumidas, 'sumidas há mais de 90 dias')}
      ${k('👑 '+C.especiais, 'clientes especiais')}
      ${k('🔁 '+P.radar, 'na hora de repor agora')}</div>

    <div class="a95-bx"><h4>🪪 A cliente está sendo identificada na venda?</h4>
      <p class="sub">Sem a <b>Cliente fidelidade</b> na comanda, o portal não sugere nada, não dá selo nem cashback, e a venda não entra no histórico dela. É o número mais importante desta tela.</p>
      <div style="display:flex;align-items:baseline;gap:10px"><b class="num" style="font-size:30px">${ident}%</b><span style="font-size:13.5px">${V.identificadas} de ${V.mes} vendas de ${mes} com cliente · ${brl2(V.total)} no mês</span></div>
      <div class="a95-met ${ident>=70?'bom':''}"><i style="width:${Math.max(2, ident)}%"></i></div>
      <small class="apagado" style="font-size:12px">${ident>=70?'Muito bom! A equipe está identificando a cliente.':ident>=40?'Dá pra melhorar: veja na tabela abaixo quem identifica menos.':'Baixo: a maior parte das vendas sai sem cliente. Vale reforçar com a equipe.'}</small></div>

    <div class="a95-bx"><h4>👩‍💼 Equipe em ${mes}</h4><p class="sub">Quem vende, quem identifica a cliente e quem usa as ferramentas da tela Clientes.</p>
      <div class="a95-rol"><table class="a95-tb"><thead><tr><th>Vendedora</th><th>Vendas</th><th>Total</th><th>Com cliente</th><th>Sugestões vendidas</th><th>Anotações</th><th>Clientes chamadas</th><th>Cadastros alterados</th></tr></thead><tbody>
      ${P.equipe.length ? P.equipe.map(e=>{ const p = pct(e.identificadas, e.vendas); return `<tr><td><b>${esc(e.nome||'—')}</b></td><td class="num">${e.vendas}</td><td class="num">${brl2(e.total)}</td><td><span class="a95-pct ${faixa(p)}">${p}%</span><small>${e.identificadas} de ${e.vendas}</small></td><td class="num">${e.sug}<small>${brl2(e.sug_valor)}</small></td><td class="num">${e.notas}</td><td class="num">${e.contatos}</td><td class="num">${e.cadastros}</td></tr>`; }).join('') : '<tr><td colspan="8" style="text-align:center;color:#999">Sem vendas neste mês ainda.</td></tr>'}
      </tbody></table></div></div>

    <div class="a95-2">
      <div class="a95-bx"><h4>🎯 Sugestões que viraram venda</h4><p class="sub">Produto que a vendedora pôs na comanda por um botão de sugestão e que saiu na venda.</p>
        <div style="display:flex;align-items:baseline;gap:10px;margin-bottom:8px"><b class="num" style="font-size:28px">${G.n}</b><span style="font-size:13.5px">em ${mes} · <b>${brl2(G.valor)}</b> a mais</span></div>
        ${Object.keys(G.tipos).length ? `<div class="a95-tp">${Object.keys(G.tipos).sort((a,b)=>G.tipos[b].n-G.tipos[a].n).map(t=>`<span>${TP[t]||esc(t)} <b>${G.tipos[t].n}</b></span>`).join('')}</div>` : ''}
        ${G.produtos.length ? `<small class="apagado" style="font-size:12px;font-weight:700">O que mais saiu por sugestão</small>${G.produtos.map((x,i)=>`<div class="a95-li"><span class="pos">${i+1}</span><div class="t"><b>${esc(x.produto)}</b></div><span class="v num">${x.n}× · ${brl2(x.valor)}</span></div>`).join('')}` : '<p class="suave" style="font-size:13.5px;margin:0">Ainda nenhuma neste mês. Começa a contar quando a equipe usar o "Pôr na comanda" e o "+" das sugestões.</p>'}</div>
      <div class="a95-bx"><h4>🕒 Últimas sugestões vendidas</h4><p class="sub">Quem vendeu, o quê e para quem.</p>
        ${G.ultimas.length ? G.ultimas.slice(0, 10).map(x=>`<div class="a95-li ${x.cliente_id?'abre':''}" ${x.cliente_id?`onclick="pv66Ficha('${esc(x.cliente_id)}')"`:''}><div class="t"><b>${esc(x.produto)}</b><small>${esc(x.quando.slice(8,10)+'/'+x.quando.slice(5,7))} ${esc(x.quando.slice(11,16))} · ${esc(x.vendedora)}${x.cliente?' · '+esc(x.cliente):''} · ${TP[x.tipo]||''}</small></div><span class="v num">${brl2(x.valor)}</span></div>`).join('') : '<p class="suave" style="font-size:13.5px;margin:0">Nada por aqui ainda.</p>'}</div></div>

    <div class="a95-2">
      <div class="a95-bx"><h4>🏆 Melhores clientes</h4><p class="sub">As que mais compraram pelo portal. Toque para abrir a ficha.</p>
        ${P.top.length ? P.top.slice(0, 10).map((c,i)=>`<div class="a95-li abre" onclick="pv66Ficha('${esc(c.id)}')"><span class="pos">${i<3?['🥇','🥈','🥉'][i]:i+1}</span><div class="t"><b>${esc(c.nome)}</b><small>${c.compras} ${c.compras===1?'compra':'compras'} · ticket ${brl2(c.ticket)} · última ${esc(c.ultima.slice(8,10)+'/'+c.ultima.slice(5,7))}</small></div><span class="v num">${brl2(c.gasto)}</span></div>`).join('') : '<p class="suave" style="font-size:13.5px;margin:0">Ainda sem compras com cliente identificada.</p>'}</div>
      <div class="a95-bx"><h4>📣 O que a equipe fez em ${mes}</h4><p class="sub">Contatos pelo portal, anotações e mudanças de cadastro.</p>
        ${contatos.length ? contatos.sort((a,b)=>P.contatos[b]-P.contatos[a]).map(t=>`<div class="a95-li"><div class="t"><b>${CT[t]||esc(t)}</b><small>clientes chamadas</small></div><span class="v num">${P.contatos[t]}</span></div>`).join('') : ''}
        <div class="a95-li"><div class="t"><b>📝 Anotações nas fichas</b><small>tamanho, gostos, presentes</small></div><span class="v num">${P.notas_mes}</span></div>
        <div class="a95-li abre" onclick="cl94Hist('')"><div class="t"><b>✏️ Cadastros alterados</b><small>toque para ver quem mudou o quê</small></div><span class="v num">${P.alteracoes_mes} ›</span></div></div></div>`;
}

/* ═════════ ⚙️ parâmetros ═════════ */
const PAR = [
  ['🔁 Quanto tempo dura cada produto', 'Depois desse tempo o portal entende que acabou e sugere repor. Se a cliente já comprou 2 vezes ou mais, ele usa o ritmo dela.', [
    ['n','dura_lubrificante','Lubrificante','dias'], ['n','dura_excitante','Gel excitante','dias'], ['n','dura_retardante','Retardante','dias'], ['n','dura_massagem','Massagem e beijáveis','dias'],
    ['n','dura_perfume','Perfumaria íntima','dias'], ['n','dura_higienizador','Higienizador de brinquedo','dias'], ['n','dura_preservativo','Preservativo','dias']]],
  ['📲 Lista "Hora de repor" do Pós-venda', 'Quem entra na lista para a equipe chamar.', [
    ['n','radar_recente','Não chamar quem comprou há menos de','dias','Quem acabou de comprar fica no pós-venda normal.'],
    ['n','radar_pausa','Esperar para chamar a mesma cliente de novo','dias','Vale para qualquer contato feito pelo portal. Evita incomodar.'],
    ['n','radar_ate','Parar de sugerir depois de','dias','Passou disso, ela vira "sumida".'],
    ['n','radar_max','Tamanho máximo da lista','clientes']]],
  ['👑 Cliente especial', 'Quem ganha a coroa na ficha e na comanda.', [
    ['n','vip_pct','As que mais gastaram: os primeiros','%','Ex.: 10 = as 10% que mais compraram pelo portal.'],
    ['n','vip_min','Mínimo de compras para ser especial','compras']]],
  ['🛡️ O que a equipe pode', 'Liga e desliga na hora. Para a administração tudo continua aparecendo.', [
    ['s','comanda','Sugestões na comanda do Vender','Mostra "Ofereça pra ela" e "Quem leva isso também leva" na hora da venda.'],
    ['s','vendas_equipe','Equipe vê as Últimas vendas','A lista de vendas da tela Clientes. Desligue se não quiser nome e produto de cliente aparecendo no computador do balcão.'],
    ['s','editar_equipe','Equipe edita o cadastro da cliente','Nome, WhatsApp, e-mail e observação. Fica tudo no histórico.'],
    ['s','aniv_equipe','Equipe muda aniversário já cadastrado','O aniversário vale 10% de desconto. Desligado, só a administração troca.'],
    ['s','ia','"Quero mais ideias" com inteligência artificial','Frases extras criadas pela IA. A frase pronta continua aparecendo mesmo desligado.']]]
];
function a95Form(){ if(!A95.form) A95.form = {...A95.cfg}; return A95.form; }
const a95Mudou = () => !!A95.cfg && Object.keys(a95Form()).some(k=>String(a95Form()[k]) !== String(A95.cfg[k]));
window.a95Set = function(k, v){ const f = a95Form(); f[k] = v; a95ParamPintar(); };
window.a95Mais = function(k, d){ const f = a95Form(), passo = /^dura_|radar_ate|radar_max/.test(k) ? 5 : 1; f[k] = Math.max(0, (Number(f[k])||0) + d*passo); a95ParamPintar(); };
window.a95ParamPintar = function(){ const el = document.getElementById('a95-param'); if(el) el.innerHTML = a95ParamHtml(); };
window.a95Salvar = async function(padrao){
  if(A95.salvando) return; A95.salvando = true; a95ParamPintar();
  try{ const r = await cl94Api(padrao ? {op:'cfg_salvar', padrao:1} : {op:'cfg_salvar', cfg:a95Form()}); A95.cfg = r.cfg; A95.form = null; CL94.em = 0; A95.d = null; toast(padrao ? '↩️ Voltou ao padrão' : '✔ Parâmetros salvos. Valem para a equipe em até 10 minutos'); }
  catch(e){ toast(e.message, true); }
  A95.salvando = false; a95ParamPintar();
};
function a95ParamHtml(){
  if(A95.erro) return `<div class="nota warn"><i class="ti ti-info-circle"></i><div>${esc(A95.erro)}</div></div>`;
  if(!A95.cfg){ a95Carregar(); return '<div class="cl93-sk" style="height:120px"></div>'; }
  const f = a95Form(), P0 = A95.padrao || {};
  const linha = it => { const [tipo, k, nome, a, b] = it;
    if(tipo==='n') return `<div class="a95-p"><div class="t"><b>${nome}</b>${b?`<small>${b}</small>`:''}${P0[k]!=null && Number(f[k])!==Number(P0[k])?`<small style="color:#8a5a00">padrão: ${P0[k]} ${a}</small>`:''}</div>
      <div class="a95-n"><button onclick="a95Mais('${k}',-1)" title="Diminuir">−</button><input inputmode="numeric" class="${String(f[k])!==String(A95.cfg[k])?'mud':''}" value="${esc(f[k])}" onchange="a95Set('${k}', this.value.replace(/\\D/g,'')||0)"><button onclick="a95Mais('${k}',1)" title="Aumentar">+</button><span>${a}</span></div></div>`;
    const on = Number(f[k]) ? 1 : 0;
    return `<div class="a95-p"><div class="t"><b>${nome}</b><small>${a}</small></div><div class="a95-sw"><button class="${on?'on s':''}" onclick="a95Set('${k}',1)">Ligado</button><button class="${!on?'on n':''}" onclick="a95Set('${k}',0)">Desligado</button></div></div>`; };
  return PAR.map(([t, sub, itens])=>`<div class="a95-bx"><h4>${t}</h4><p class="sub">${sub}</p>${itens.map(linha).join('')}</div>`).join('')
    + `<div class="a95-sv"><button class="ok" ${a95Mudou() && !A95.salvando?'':'disabled'} onclick="a95Salvar()">${A95.salvando?'Salvando…':a95Mudou()?'✔ Salvar parâmetros':'Nada para salvar'}</button><button class="pd" onclick="a95Salvar(true)" title="Volta tudo ao valor original">↩️ Padrão</button></div>`;
}

/* ═════════ encaixe na Administração › Vendas › Clientes ═════════ */
const SUBS = [['painel95','ti-chart-bar','Painel'], ['vendas95','ti-shopping-bag','Últimas vendas'], ['param95','ti-adjustments-horizontal','Parâmetros']];
const _adm = admClientes;
admClientes = function admClientes(){
  if(typeof FA!=='undefined' && FA.L && !A95.visto){ A95.visto = true; if(!FA.sub || FA.sub==='lista') FA.sub = 'painel95'; }
  let h = _adm.apply(this, arguments);
  try{
    if(typeof FA==='undefined' || !FA.L) return h;
    const a = h.indexOf('<div class="fid-sub">'); if(a < 0) return h;
    const bts = SUBS.map(([s,i,n])=>`<button class="${FA.sub===s?'on':''}" onclick="FA.sub='${s}';render()"><i class="ti ${i}"></i>${n}</button>`).join('');
    h = h.slice(0, a+21) + bts + h.slice(a+21);
    if(!SUBS.some(x=>x[0]===FA.sub)) return h;
    const fim = h.indexOf('Atualizar</button></div>', a); if(fim < 0) return h;
    const corpo = FA.sub==='painel95' ? `<div style="display:flex;justify-content:flex-end;margin:-4px 0 8px"><button class="btn" onclick="a95Atualizar()"><i class="ti ti-refresh"></i> Atualizar o painel</button></div>` + a95Painel()
      : FA.sub==='vendas95' ? `<div id="a95-vendas">${(window.cl94VendasHtml && cl94VendasHtml()) || '<div class="cl93-vazio">Sem vendas neste mês ainda.</div>'}</div>`
      : `<div id="a95-param">${a95ParamHtml()}</div>`;
    return h.slice(0, fim + 24) + corpo;
  }catch(e){ console.warn('v95', e); return h; }
};
/* os botões de filtro das Últimas vendas repintam também na Administração */
if(typeof cl93Pintar==='function'){
  const _pintar = cl93Pintar;
  cl93Pintar = function cl93Pintar(){ const r = _pintar.apply(this, arguments); const el = document.getElementById('a95-vendas'); if(el && window.cl94VendasHtml) el.innerHTML = cl94VendasHtml(); return r; };
}
})();
