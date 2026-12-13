/* ═══════════ v94 (12/12/2026) — CLIENTES: as 7 melhorias aprovadas pela Madu ═══════════
   "adorei todas as sugestões. vamos implantar todas as melhorias, e lembrando sempre com botões intuitivos"
   1) 🔁 Radar de reposição: lista "provavelmente acabou" no Pós-venda e na tela Clientes (Mandar · ✓ · ficha).
   2) 📝 Anotações da equipe na ficha (tamanho, gosta, não gosta, presenteia, outro) — aparecem também na comanda.
   3) 🎯 Placar: sugestão que virou venda (por vendedora, no mês) — conta sozinho quando a venda é finalizada.
   4) 💬 "Como oferecer": frase pronta em cada sugestão + "Mais ideias" com IA.
   5) 🎂 Aniversário chegando: aviso na ficha junto com as sugestões (ela tem 10% no mês).
   6) 🧺 "Levam junto": quem leva isso também leva — na ficha e na comanda (mesmo sem cliente).
   7) 👑 Selo de cliente especial (as que mais compram).
   Servidor: CLIENTES93.gs (último arquivo do Apps Script). Sem ele, tudo isto fica escondido e o v93 segue igual.
   Para voltar: tirar a linha do app94 no app9.js. */
(function(){ if(typeof cl93Sugerir!=='function' || typeof pv66Api!=='function') return;
const st = document.createElement('style'); st.textContent = `
.cl93-tag.junto{background:#e4f6f1;color:#0b6b55}
.cl94-vip{background:linear-gradient(120deg,#F5B524,#ffe08a)!important;color:#5a3d00!important;font-weight:800}
.cl94-aniv{background:linear-gradient(120deg,#ffe9f0,#fff4d6);border:1px solid #f6c5d2;border-radius:14px;padding:9px 12px;font-size:13px;line-height:1.4;margin:0 0 10px;display:flex;gap:9px;align-items:center;animation:cl93Sobe .4s both}
.cl94-aniv .e{font-size:24px;animation:cl93Pisca 2.4s ease-in-out infinite}
/* como oferecer */
.cl94-fb{border:1.5px dashed #d9c48f;background:#fffdf6;color:#6b4a00;border-radius:12px;font:inherit;font-size:12.5px;font-weight:700;padding:7px 10px;cursor:pointer;display:flex;gap:6px;align-items:center;justify-content:center;transition:transform .12s,background .2s}
.cl94-fb:hover{transform:translateY(-1px);background:#fff6dc}.cl94-fb.on{background:#fff0c4;border-style:solid}
.cl94-fala{background:#f3fbf6;border:1px solid #cdebd8;border-radius:4px 14px 14px 14px;padding:9px 11px;font-size:13px;line-height:1.4;color:#14432a;animation:cl93Sobe .25s both;position:relative}
.cl94-fala+.cl94-fala{margin-top:-2px}.cl94-fala.ia{background:#f5f0ff;border-color:#dccdf7;color:#3b2470}
.cl94-fala small{display:block;font-size:10.5px;font-weight:800;letter-spacing:.3px;text-transform:uppercase;opacity:.65;margin-bottom:2px}
.cl94-ia{border:0;background:none;color:#6a2bc2;font:inherit;font-size:12.5px;font-weight:800;cursor:pointer;padding:2px 0;text-align:left}
.cl94-ia[disabled]{opacity:.6}
/* anotações */
.cl94-nt h4{display:flex;align-items:center;gap:6px}
.cl94-nt .sub{font-size:12.5px;color:var(--creme2,#777);margin:-4px 0 8px}
.cl94-chips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}
.cl94-chip{display:inline-flex;align-items:center;gap:6px;border-radius:12px;padding:6px 6px 6px 10px;font-size:13px;background:#f6f4f4;animation:cl93Sobe .3s both;max-width:100%}
.cl94-chip.tamanho{background:#e6f0ff}.cl94-chip.gosta{background:#fde8ea}.cl94-chip.nao_gosta{background:#f1f1f1}.cl94-chip.presente{background:#fff3d6}
.cl94-chip small{color:var(--creme2,#777);font-size:11px}
.cl94-chip button{border:0;background:rgba(0,0,0,.08);width:22px;height:22px;border-radius:50%;cursor:pointer;font-size:12px;line-height:1;flex:none}
.cl94-add{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}
@media(max-width:560px){.cl94-add{grid-template-columns:repeat(3,1fr)}}
.cl94-add button{border:1.5px solid #eee3e4;background:#fff;border-radius:14px;padding:9px 4px;font:inherit;font-size:12px;font-weight:700;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:3px;transition:transform .12s,border-color .2s,box-shadow .2s}
.cl94-add button span{font-size:21px}.cl94-add button:hover{transform:translateY(-2px);border-color:#E3101F;box-shadow:0 6px 14px -8px rgba(227,16,31,.5)}.cl94-add button:active{transform:scale(.95)}
.cl94-form{display:flex;gap:6px;flex-wrap:wrap;animation:cl93Sobe .25s both}
.cl94-form input{flex:1;min-width:160px;padding:11px 12px;border-radius:12px;border:2px solid #E3101F;font:inherit;font-size:15px}
.cl94-form input:focus{outline:0;box-shadow:0 0 0 4px rgba(227,16,31,.12)}
.cl94-form button{border:0;border-radius:12px;padding:0 16px;height:44px;font:inherit;font-weight:800;cursor:pointer}
.cl94-form .ok{background:#1a7f4b;color:#fff}.cl94-form .x{background:#eee}
/* radar */
.cl94-rd{display:flex;gap:10px;align-items:center;padding:10px 4px;border-bottom:1px solid var(--linha,#eee);animation:cl93Sobe .3s both}
.cl94-rd.foi{opacity:.5}.cl94-rd .av{font-size:22px;flex:none}.cl94-rd .t{flex:1;min-width:0;cursor:pointer}
.cl94-rd .t b{display:block;font-size:14.5px;text-decoration:underline dotted 1.5px;text-underline-offset:3px}
.cl94-rd .t small{display:block;color:var(--creme2,#777);font-size:12.5px;line-height:1.35}
.cl94-rd .t small b{display:inline;text-decoration:none;font-size:inherit;color:#444}
.cl94-rd .t small i{font-style:normal;background:#fff0dc;color:#a35a00;font-weight:800;border-radius:99px;padding:0 7px;font-size:11px}
/* placar */
.cl94-pl{background:#fff;border:1.5px solid #f6d58a;border-radius:16px;padding:10px 13px;margin-top:12px;animation:cl93Sobe .4s both}
.cl94-pl .l1{display:flex;gap:10px;align-items:center;cursor:pointer}.cl94-pl .l1 .e{font-size:26px}
.cl94-pl .l1 b{font-size:14.5px;display:block}.cl94-pl .l1 small{display:block;font-size:12.5px;color:var(--creme2,#777)}
.cl94-pl .n{margin-left:auto;background:linear-gradient(135deg,#E3101F,#F5B524);color:#fff;font-weight:800;font-size:20px;border-radius:14px;min-width:46px;height:42px;display:grid;place-items:center;padding:0 8px;flex:none}
.cl94-rk{margin-top:8px;display:grid;gap:5px}
.cl94-rk div{display:grid;grid-template-columns:90px 1fr 34px;gap:8px;align-items:center;font-size:13px}
.cl94-rk i{display:block;height:10px;border-radius:99px;background:linear-gradient(90deg,#E3101F,#F5B524);transform-origin:left;animation:cl94Barra .8s cubic-bezier(.2,.8,.2,1) both}
@keyframes cl94Barra{from{transform:scaleX(0)}}
.cl94-rk b{text-align:right}
/* comanda */
.pv66-fh .acts button.cl94-edb{background:rgba(255,255,255,.2);color:#fff;border:1.5px solid rgba(255,255,255,.6)}
.cl94-alt{font-size:12px;color:var(--creme2,#777);margin:-2px 4px 10px;line-height:1.7}
.cl94-alt button{border:1px solid #e6dcdd;background:#fff;border-radius:99px;padding:2px 10px;font:inherit;font-size:12px;font-weight:700;cursor:pointer;margin-left:4px;color:#B30A17}
.cl94-hl>div{border-top:1px solid #eee;padding:9px 0;animation:cl93Sobe .3s both}.cl94-hl>div:first-child{border-top:0}
.cl94-hl .q{display:flex;gap:8px;align-items:baseline;font-size:14px}.cl94-hl .q small{margin-left:auto;color:var(--creme2,#777);font-size:12px;white-space:nowrap}
.cl94-hl .m{font-size:13.5px;margin:3px 0;word-break:break-word}.cl94-hl .m s{color:#999}.cl94-hl .p{font-size:12.5px;color:var(--creme2,#777)}
.cl94-ed{position:fixed;inset:0;z-index:10050;background:rgba(20,10,12,.55);display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:24px 12px;animation:pv66Fade .2s}
.cl94-ed .cx{background:#fff;border-radius:22px;width:100%;max-width:440px;padding:16px;box-shadow:0 20px 60px rgba(0,0,0,.35);animation:cl93Sobe .25s both}
.cl94-ed .tp{display:flex;align-items:center;margin-bottom:4px}.cl94-ed .tp b{font-size:18px;flex:1}
.cl94-ed .tp button{border:0;background:#f1eded;width:34px;height:34px;border-radius:50%;cursor:pointer;font-size:16px}
.cl94-ed .ex{font-size:12.5px;color:var(--creme2,#777);margin:0 0 10px;line-height:1.4}
.cl94-ed label{display:block;font-size:13px;font-weight:700;margin-bottom:10px}.cl94-ed label small,.cl94-ed .trv small{font-weight:500;color:var(--creme2,#777);margin-left:4px}
.cl94-ed input{display:block;width:100%;margin-top:4px;padding:12px;border-radius:12px;border:1.5px solid #e6dcdd;font:inherit;font-size:15px;font-weight:500;box-sizing:border-box}
.cl94-ed input:focus{outline:0;border-color:#E3101F;box-shadow:0 0 0 4px rgba(227,16,31,.12)}
.cl94-ed .trv{background:#fff7e3;border:1px dashed #ecd9a6;border-radius:12px;padding:10px 12px;font-size:13.5px;margin-bottom:10px}
.cl94-ed .sv{width:100%;border:0;border-radius:14px;background:linear-gradient(120deg,#B30A17,#E3101F);color:#fff;font:inherit;font-weight:800;font-size:15.5px;padding:13px;cursor:pointer;margin-top:4px;transition:transform .12s}
.cl94-ed .sv:active{transform:scale(.97)}.cl94-ed .sv[disabled]{opacity:.6}
.cl94-vf{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px}
.cl94-vf button{border:1.5px solid #eee3e4;background:#fff;border-radius:99px;padding:7px 14px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;transition:transform .12s,background .2s,border-color .2s}
.cl94-vf button:hover{transform:translateY(-1px);border-color:#E3101F}.cl94-vf button.on{background:#1C1416;border-color:#1C1416;color:#fff}
.cl94-vf.quem{align-items:center;margin-top:-4px}.cl94-vf .rot{font-size:12.5px;font-weight:700;color:var(--creme2,#777);margin-right:2px}
.cl94-vf.quem button{padding:5px 12px 5px 5px;display:inline-flex;align-items:center;gap:6px;font-size:12.5px}.cl94-vf.quem button:first-of-type{padding-left:12px}
.cl94-vf.quem button i{width:24px;height:24px;border-radius:50%;background:linear-gradient(135deg,#E3101F,#F5B524);color:#fff;font-style:normal;font-weight:800;font-size:11.5px;display:grid;place-items:center}
.cl94-vf.quem button small{font-weight:700;opacity:.6}.cl94-vf.quem button.on{background:#E3101F;border-color:#E3101F}.cl94-vf.quem button.on i{background:#fff;color:#E3101F}
.cl94-dia{display:flex;align-items:baseline;gap:10px;margin:14px 2px 8px;padding-bottom:6px;border-bottom:2px solid #f3e2e4}
.cl94-dia>b{font-size:15px}.cl94-dia span{margin-left:auto;font-size:12.5px;color:var(--creme2,#777)}.cl94-dia span b{color:#B30A17;font-size:14px}
.cl94-vg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
@media(max-width:820px){.cl94-vg{grid-template-columns:minmax(0,1fr)}}
.cl94-vc{background:#fff;border:1px solid #f0e6e7;border-radius:18px;padding:12px 13px;display:flex;flex-direction:column;gap:9px;min-width:0;animation:cl93Sobe .35s both;transition:transform .15s,box-shadow .15s,border-color .15s}
.cl94-vc.abre{cursor:pointer}.cl94-vc.abre:hover{transform:translateY(-3px);box-shadow:0 12px 24px -14px rgba(227,16,31,.45);border-color:#f3b7bd}.cl94-vc.abre:active{transform:scale(.985)}
.cl94-vc .cab{display:flex;gap:10px;align-items:center;min-width:0}
.cl94-vc .av{width:42px;height:42px;border-radius:50%;background:linear-gradient(135deg,#E3101F,#F5B524);color:#fff;font-weight:800;font-size:14.5px;display:grid;place-items:center;flex:none}
.cl94-vc.anon .av{background:#e9e4e4;color:#9a8f91}.cl94-vc.anon .q>b{color:#9a8f91;font-weight:600}
.cl94-vc .q{flex:1;min-width:0}.cl94-vc .q>b{display:block;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cl94-vc .q small{display:block;font-size:12.5px;color:var(--creme2,#777);line-height:1.5}
.cl94-vc .q small b{color:#1C1416}
.cl94-vc .tg{font-size:10.5px;font-weight:800;border-radius:99px;padding:1px 8px;white-space:nowrap}.cl94-vc .tg.s{background:#e6f0ff;color:#1d4ed8}.cl94-vc .tg.k{background:#eef3ff;color:#3355aa}
.cl94-vc .tot{text-align:right;flex:none}.cl94-vc .tot b{display:block;font-size:17px;color:#B30A17;white-space:nowrap}.cl94-vc .tot small{font-size:11.5px;color:var(--creme2,#777)}
.cl94-vc .fotos{display:flex;gap:6px;flex-wrap:wrap}
.cl94-vc .th{position:relative;display:inline-flex;width:46px;height:46px;flex:none}
.cl94-vc .th .pf,.cl94-vc .th .pf-emo{border-radius:12px;box-shadow:0 0 0 1px #f0e6e7}
.cl94-vc .th i{position:absolute;right:-4px;top:-5px;background:#1C1416;color:#fff;font-style:normal;font-size:10.5px;font-weight:800;border-radius:99px;padding:1px 6px;border:2px solid #fff}
.cl94-vc .th.mais{background:#f6f1f1;border-radius:12px;align-items:center;justify-content:center;font-weight:800;font-size:13px;color:#7a6d6f}
.cl94-vc .nomes{font-size:12.5px;color:#4a4244;line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.cl94-vc .ir{font-size:12.5px;font-weight:700;color:#B30A17;display:flex;align-items:center;gap:3px;margin-top:auto}
.cl94-vmais{width:100%;margin-top:12px;border:1.5px dashed #e3cfd2;background:#fff;border-radius:14px;padding:11px;font:inherit;font-weight:800;font-size:14px;color:#B30A17;cursor:pointer;transition:transform .12s,background .2s}
.cl94-vmais:hover{background:#fff5f6;transform:translateY(-1px)}
.cl94-cn{font-size:12px;line-height:1.4;color:#4a3a12;background:#fff;border:1px dashed #ecd9a6;border-radius:10px;padding:5px 8px;margin:2px 0 6px}
`; document.head.appendChild(st);

const CL94 = window.CL94 = { juntos:null, placar:null, em:0, pedindo:null, off:false, tipoDe:{}, sug:{}, falas:{}, abertas:new Set(), ia:{}, nota:null, feitos:new Set(), verRank:false };
const adm = () => pv66Admin();
const cl94Api = dados => adm() ? api('admClientes', {...S.adm.cred, ...dados}) : api('clientes', {eid:S.sess.eid, ...S.sess.cred, ...dados});
window.cl94Api = cl94Api;
const semServ = e => /desconhecida/i.test(e && e.message || '');

/* placar + "levam junto": carrega uma vez e renova de vez em quando */
function cl94Carregar(forcar){
  if(CL94.off) return Promise.resolve();
  if(CL94.pedindo) return CL94.pedindo;
  if(!forcar && CL94.em && Date.now() - CL94.em < 10*60e3) return Promise.resolve();
  CL94.pedindo = cl94Api({op:'inicio'}).then(r=>{ CL94.juntos = r.juntos || {}; CL94.placar = r.placar || null; CL94.em = Date.now(); CL94.cfg = r.cfg || CL94.cfg || null; try{ if(r.cfg && r.cfg.dura) Object.assign(CL93_DURA, r.cfg.dura); }catch(e){} },
    e=>{ if(semServ(e)) CL94.off = true; }).finally(()=>{ CL94.pedindo = null; });
  return CL94.pedindo;
}
window.cl94Carregar = cl94Carregar;

/* ═════════ 6) 🧺 levam junto — entra nas sugestões ═════════ */
CL93_TAG.junto = ['🧺','Levam junto'];
const prodDe = id => ((typeof pdvD==='function' && pdvD().produtos) || []).find(p=>p.id===id);
function cl94Juntos(fontes, fora, loja, max){
  const J = CL94.juntos; if(!J) return [];
  const usados = new Set(fora), out = [];
  for(const id of fontes){
    for(const [pid] of (J[id] || [])){
      if(usados.has(pid)) continue;
      const p = prodDe(pid), base = prodDe(id); if(!p || !base || p.ativo===false || !(precoDe(p) > 0)) continue;
      const est = cl93Est(pid, loja); if(est === 0) continue;
      usados.add(pid); out.push({p, tipo:'junto', motivo:`Quem leva “${base.nome}” costuma levar este junto.`, est});
      if(out.length >= max) return out;
    }
  }
  return out;
}
const _sugerir = cl93Sugerir;
cl93Sugerir = function cl93Sugerir(f, opt){
  const s = _sugerir.apply(this, arguments); opt = opt || {};
  try{
    const max = opt.max || 5, car = opt.fora || [], levou = [];
    (f.historico||[]).forEach(v=>(v.itens||[]).forEach(i=>{ const p = pv66Prod(i); if(p) levou.push(p.id); }));
    const fontes = [...car, ...levou.slice(0, 6)];
    const novos = cl94Juntos(fontes, [...car, ...levou, ...s.lista.map(x=>x.p.id)], s.loja, 1);
    if(novos.length){ s.lista.splice(car.length ? 0 : Math.min(1, s.lista.length), 0, novos[0]); s.lista = s.lista.slice(0, max); }
    s.lista.forEach(x=>{ CL94.tipoDe[x.p.id] = x.tipo; });
  }catch(e){ console.warn('v94', e); }
  return s;
};

/* ═════════ 3) 🎯 placar: marca o que foi posto na comanda por sugestão e manda junto com a venda ═════════ */
const sugKey = () => 'lv_cl94_sug_' + (S.sess?.eid || '');
const sugLer = () => { try{ return LS.get(sugKey(), {}) || {}; }catch(e){ return {}; } };
const _por = cl93Por;
cl93Por = async function cl93Por(pid, cliId, bt){
  const r = await _por.apply(this, arguments);
  try{ if(typeof PDV!=='undefined' && PDV.car.some(i=>i.id===pid)){ const g = sugLer(); g[pid] = CL94.tipoDe[pid] || 'sug'; LS.set(sugKey(), g); } }catch(e){}
  return r;
};
const _api = api;
api = async function api(a, dados){
  let mandou = false;
  if(a==='venda' && dados && dados.pdv && Array.isArray(dados.itens) && !CL94.off){
    const g = sugLer(), l = dados.itens.filter(i=>i.id && g[i.id]).map(i=>({id:i.id, tipo:g[i.id]}));
    if(l.length){ dados = {...dados, sug93:l}; mandou = true; }
  }
  const r = await _api.call(this, a, dados);
  if(a==='venda' && dados && dados.pdv){ try{ LS.set(sugKey(), {}); }catch(e){} try{ if(typeof REL!=='undefined') REL.em = 0; }catch(e){} if(mandou){ CL94.em = 0; if(typeof CL93!=='undefined') CL93.postos.clear(); } }
  return r;
};
function cl94PlacarHtml(){
  const P = CL94.placar; if(!P || CL94.off) return '';
  const mes = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'][Number(P.mes.slice(5))-1] || '';
  const eu = P.eu || {n:0, valor:0}, max = Math.max(1, ...P.lista.map(x=>x.n));
  const frase = adm() ? `${P.total} ${P.total===1?'sugestão virou':'sugestões viraram'} venda em ${mes} · ${brl2(P.valor)}`
    : eu.n ? `Você já vendeu ${brl2(eu.valor)} com sugestões em ${mes}. Continue oferecendo!` : `Ofereça uma sugestão e toque em “Pôr na comanda”: quando a venda fechar, conta aqui.`;
  return `<div class="cl94-pl"><div class="l1" onclick="CL94.verRank=!CL94.verRank;cl94PlacarPintar()"><span class="e">🎯</span><span style="flex:1;min-width:0"><b>Sugestões que viraram venda</b><small>${esc(frase)}</small></span><span class="n num">${adm()?P.total:eu.n}</span></div>
    ${(CL94.verRank || adm()) && P.lista.length ? `<div class="cl94-rk">${P.lista.map((x,i)=>`<div><span>${i===0?'🥇 ':i===1?'🥈 ':i===2?'🥉 ':''}${esc(x.nome)}</span><i style="width:${Math.max(6, Math.round(x.n/max*100))}%;animation-delay:${i*90}ms"></i><b class="num">${x.n}</b></div>`).join('')}</div>`
      : P.lista.length && !adm() ? `<small class="apagado" style="display:block;margin-top:4px;font-size:12px">Toque para ver o placar da equipe (${P.total} no mês)</small>` : ''}</div>`;
}
window.cl94PlacarPintar = function(){ const el = document.getElementById('cl94-pl'); if(el) el.innerHTML = cl94PlacarHtml(); };

/* ═════════ 1) 🔁 radar de reposição ═════════ */
const radar = () => (typeof REL!=='undefined' && REL.d && REL.d.repor) || [];
function cl94MsgRepor(nome, cash){
  const eu = adm() ? '' : pv66Eu(), n = primeiroNome(nome||'');
  return `*Oi, ${n}!* 💋\n${eu?`Aqui é a *${eu}*, da Las Vegas.`:'Aqui é da *Las Vegas*.'} Passando pra saber como você está e se já está na hora de *repor os seus queridinhos* 😉\nSe quiser, eu já deixo separado pra você. E chegou novidade também!`
    + (cash && cash.saldo>0 ? `\n\n💸 Lembrando: você tem *${brl2(cash.saldo)} de cashback* pra usar${cash.vence?` até *${ddmm(cash.vence)}*`:''}.` : '')
    + `\n\n_É só me chamar!_ ❤️`;
}
window.cl94Zap = async function(id, ref, bt){
  if(bt) bt.disabled = true;
  const w = window.open('', '_blank');
  try{
    const r = await cl94Api({op:'radar_zap', cliente_id:id, ref});
    const url = 'https://wa.me/'+telWa(r.tel)+'?text='+encodeURIComponent(cl94MsgRepor(r.nome, r.cashback));
    if(w) w.location.href = url; else location.href = url;
    toast(r.ja ? `ℹ️ ${primeiroNome(r.ja.por||'')} já tinha chamado essa cliente` : '💬 Reposição registrada');
    CL94.feitos.add(id+'|'+ref); cl94RadarPintar();
  }catch(e){ if(w) try{ w.close(); }catch(_){ } toast(e.message, true); }
  finally{ if(bt) bt.disabled = false; }
};
window.cl94Feito = async function(id, ref, desfazer){
  const k = id+'|'+ref; if(desfazer) CL94.feitos.delete(k); else CL94.feitos.add(k); cl94RadarPintar();
  try{ await cl94Api({op:'radar_feito', cliente_id:id, ref, desfazer:desfazer?1:''}); }
  catch(e){ toast(e.message, true); if(desfazer) CL94.feitos.add(k); else CL94.feitos.delete(k); cl94RadarPintar(); }
};
function cl94RadarItem(x, i){
  const foi = CL94.feitos.has(x.id+'|'+x.ref);
  const quando = x.dias >= 60 ? `há ${Math.round(x.dias/30)} meses` : `há ${x.dias} dias`;
  return `<div class="cl94-rd ${foi?'foi':''}" style="animation-delay:${Math.min(i,12)*35}ms"><span class="av">🔁</span>
    <div class="t" title="Ver a ficha" onclick="pv66Ficha('${esc(x.id)}')"><b>${esc(x.nome)}</b>
      <small>Levou <b>${esc(x.produto)}</b> ${quando}${x.vezes>1?` <i>${x.vezes}× já</i>`:''}${x.vendedora?' · última compra com '+esc(x.vendedora):''}</small></div>
    ${foi?`<button class="pv66-ok" onclick="cl94Feito('${esc(x.id)}','${esc(x.ref)}',true)">Desfazer</button>`
      :`<button class="pv66-zap" onclick="cl94Zap('${esc(x.id)}','${esc(x.ref)}',this)"><i class="ti ti-brand-whatsapp"></i> Mandar</button><button class="pv66-ok" title="Já falei com ela" onclick="cl94Feito('${esc(x.id)}','${esc(x.ref)}')">✓</button>`}</div>`;
}
function cl94RadarHtml(max){
  const l = radar(); if(!l.length) return '';
  const ord = l;   /* v94d: a Las Vegas é uma equipe — a lista é de todas, sem "sua cliente" */
  const ver = max ? ord.slice(0, max) : ord;
  return `<div class="pv66-sec"><span style="font-size:20px">🔁</span><h4>Hora de repor <small>(${l.length})</small></h4></div>
    <p class="apagado" style="font-size:12.5px;margin:-2px 0 6px">O produto dela já deve ter acabado. Toque no <b>nome</b> para ver a ficha e em <b>Mandar</b> para chamar. A mensagem vai <b>sem o nome do produto</b>.</p>
    ${ver.map(cl94RadarItem).join('')}${max && ord.length > max ? `<button class="btn p" style="width:100%;margin-top:8px" onclick="pv66Abrir()">Ver todas (${ord.length}) no Pós-venda</button>` : ''}`;
}
function cl94RadarPintar(){
  document.querySelectorAll('.cl94-radar').forEach(el=>{ el.innerHTML = cl94RadarHtml(Number(el.dataset.max)||0); });
}
if(typeof pv66ListaHtml==='function'){
  const _lista = pv66ListaHtml;
  pv66ListaHtml = function pv66ListaHtml(){
    const h = _lista.apply(this, arguments);
    if(!h || !(typeof REL!=='undefined' && REL.d && REL.d.repor)) return h;
    return h + `<div class="cl94-radar">${cl94RadarHtml(0)}</div>`;
  };
}
if(typeof pv66CardHtml==='function'){
  const _card = pv66CardHtml;
  pv66CardHtml = function pv66CardHtml(){
    const h = _card.apply(this, arguments), n = radar().filter(x=>!CL94.feitos.has(x.id+'|'+x.ref)).length;
    return n ? h.replace('</small>', ` · 🔁 ${n} pra repor</small>`) : h;
  };
}
if(typeof relTela==='function'){
  const _rel = relTela;
  relTela = function relTela(){
    let h = _rel.apply(this, arguments);
    if(!adm() || !REL.d || !REL.d.repor) return h;
    if(!CL94.placar && !CL94.off) cl94Carregar().then(()=>{ if(typeof relPintar==='function') relPintar(); });
    return h + `<div class="cl94-radar">${cl94RadarHtml(0)}</div><div id="cl94-pl" style="margin-top:14px">${cl94PlacarHtml()}</div><button class="btn" style="margin-top:12px" onclick="cl94Hist('')">📜 Alterações de cadastro das clientes (quem mudou o quê)</button>`;
  };
}

/* ═════════ tela Clientes: placar + radar ═════════ */
const _tela = cl93Tela;
cl93Tela = function cl93Tela(){
  let h = _tela.apply(this, arguments);
  if(!CL94.off && !CL94.pedindo && (!CL94.placar || !CL94.em || Date.now() - CL94.em > 10*60e3)) cl94Carregar(true).then(()=>{ cl94PlacarPintar(); cl93Pintar(); });
  try{ if(typeof REL!=='undefined' && REL.d && !REL.carregando && Date.now() - REL.em > 5*60e3) relCarregar(true).then(()=>cl93Pintar(), ()=>{}); }catch(e){}
  return h.replace('<div class="cl93-busca">', `<div id="cl94-pl">${cl94PlacarHtml()}</div><div class="cl93-busca">`);
};
/* ═════════ v94d: 🛍️ últimas vendas (de toda a equipe, loja + site) na tela Clientes ═════════
   Pedido da Madu (12/12): "aqui precisa aparecer as últimas vendas, pra pessoa visualizar… melhor de todas,
   até porque a Las Vegas é uma equipe, não tem essa de funcionária ter cliente específica". */
function cl94Vendas(){
  const l = [], nomes = {};
  try{ const d = (typeof REL!=='undefined' && REL.d) || {}; [d.posvenda, d.repor, d.aniversarios, d.cashback, d.sumidas].forEach(x=>(x||[]).forEach(c=>{ nomes[c.id] = c.nome; })); (LS.get(cl93RecKey(), [])||[]).forEach(c=>{ nomes[c.id] = c.nome; }); }catch(e){}
  try{ (pdvD().vendas||[]).forEach(v=>{ if(v.status==='cancelada') return; l.push({quando:String(v.data||'').slice(0,10)+' '+String(v.hora||'').slice(0,5), data:String(v.data||'').slice(0,10), hora:String(v.hora||'').slice(0,5),
      origem: v.origem==='kommo'?'kommo':'portal', loja:v.loja, cliente:v.cliente||nomes[v.cliente_id]||(v.cliente_id?'Cliente fidelidade':''), cliente_id:v.cliente_id||'', vendedora:primeiroNome(v.colaboradora||''), total:Number(v.total)||0, numero:v.numero, itens:(v.itens||[]).map(i=>({id:i.id||'', nome:i.nome||'', qtd:Number(i.qtd)||1}))}); }); }catch(e){}
  try{ if(typeof SITE44!=='undefined' && SITE44.d) (SITE44.d.pedidos||[]).forEach(v=>{ if(v.situacao==='cancelado' || v.situacao==='aguardando') return; l.push({quando:String(v.data||'').slice(0,10)+' '+String(v.hora||'').slice(0,5), data:String(v.data||'').slice(0,10), hora:String(v.hora||'').slice(0,5),
      origem:'site', loja:'', cliente:v.cliente||'', cliente_id:'', vendedora:'', total:Number(v.total)||0, numero:v.numero, itens:(v.itens||[]).map(i=>({id:i.produto_id||'', nome:i.nome||'', qtd:Number(i.qtd)||1}))}); }); }catch(e){}
  return l.filter(v=>/^\d{4}-\d{2}-\d{2}/.test(v.data)).sort((a,b)=>a.quando<b.quando?1:a.quando>b.quando?-1:0);
}
/* v94e: layout novo das Últimas vendas — filtro por loja (botões), separado por dia com o total do dia,
   cartões em 2 colunas no computador, bolinha com as iniciais, fotos maiores e total em destaque. */
function cl94VendasHtml(){
  const todas = cl94Vendas(); if(!todas.length) return '';
  const lojas = S.boot?.lojas || {}, loja = k => lojas[k]?.nome || k || '', hoje = hojeISO();
  const F = CL94.fVendas || 'todas';
  const filtros = [['todas','✨','Todas'], ...Object.keys(lojas).map(k=>[k,'🏬','Loja '+loja(k)]), ['online','📲','WhatsApp e site']].filter(([k])=>k==='todas' || todas.some(v=>k==='online' ? v.origem!=='portal' : (v.origem==='portal' && v.loja===k)));
  const daLoja = todas.filter(v=>F==='todas' ? true : F==='online' ? v.origem!=='portal' : (v.origem==='portal' && v.loja===F));
  /* v94f: filtro de quem vendeu (junta com o da loja) */
  const cont = {}; daLoja.forEach(v=>{ if(v.vendedora) cont[v.vendedora] = (cont[v.vendedora]||0) + 1; });
  const vends = Object.keys(cont).sort((a,b)=>cont[b]-cont[a] || a.localeCompare(b));
  if(CL94.fVend && !cont[CL94.fVend]) CL94.fVend = '';
  const Q = CL94.fVend || '';
  const l = Q ? daLoja.filter(v=>v.vendedora===Q) : daLoja;
  const ver = CL94.verVendas ? l.slice(0, 80) : l.slice(0, 10);
  const ini = n => String(n||'').trim().split(/\s+/).slice(0,2).map(p=>p[0]||'').join('').toUpperCase();
  const ON = {site:['s','🌐','Site'], kommo:['k','📲','WhatsApp/Insta']};
  const cartao = (v, i) => {
    const it = v.itens.slice(0, 5), mais = v.itens.length - it.length, pecas = v.itens.reduce((t,x)=>t+(Number(x.qtd)||1), 0), on = ON[v.origem];
    const quem = v.cliente_id || v.cliente;
    return `<div class="cl94-vc ${v.cliente_id?'abre':''} ${quem?'':'anon'}" style="animation-delay:${Math.min(i,10)*45}ms" ${v.cliente_id?`onclick="pv66Ficha('${esc(v.cliente_id)}')" title="Abrir a ficha da cliente"`:''}>
      <div class="cab"><span class="av">${quem?esc(ini(v.cliente)):'?'}</span>
        <div class="q"><b>${quem?esc(v.cliente):'Cliente não identificada'}</b>
          <small>🕒 ${esc(v.hora||'')}${on?` · <span class="tg ${on[0]}">${on[1]} ${on[2]}</span>`:` · 🏬 ${esc(loja(v.loja))}`}${v.vendedora?` · vendeu <b>${esc(v.vendedora)}</b>`:''}</small></div>
        <div class="tot"><b class="num">${brl2(v.total)}</b><small>${pecas} ${pecas===1?'peça':'peças'}</small></div></div>
      <div class="fotos">${it.map(x=>`<span class="th" title="${esc(x.nome)}">${pv66Ico(x, 46)}${x.qtd!==1?`<i>${esc(String(x.qtd).replace('.',','))}×</i>`:''}</span>`).join('')}${mais>0?`<span class="th mais">+${mais}</span>`:''}</div>
      <div class="nomes">${v.itens.map(x=>esc(x.nome)).join(' · ')}</div>
      ${v.cliente_id?`<div class="ir">Ver a ficha e o que oferecer <i class="ti ti-chevron-right"></i></div>`:''}</div>`;
  };
  /* separa por dia, com o total do dia */
  const dias = []; ver.forEach(v=>{ let d = dias[dias.length-1]; if(!d || d.data!==v.data){ d = {data:v.data, itens:[]}; dias.push(d); } d.itens.push(v); });
  const nomeDia = d => d===hoje ? 'Hoje' : cl93Dias(d, hoje)===1 ? 'Ontem' : ['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'][new Date(d+'T12:00:00').getDay()]+', '+d.slice(8,10)+'/'+d.slice(5,7);
  let k = 0;
  const corpo = dias.map(d=>{ const doDia = l.filter(v=>v.data===d.data), soma = doDia.reduce((t,v)=>t+v.total, 0);
    return `<div class="cl94-dia"><b>${nomeDia(d.data)}</b><span>${doDia.length} ${doDia.length===1?'venda':'vendas'} · <b class="num">${brl2(soma)}</b></span></div><div class="cl94-vg">${d.itens.map(v=>cartao(v, k++)).join('')}</div>`; }).join('');
  return `<div class="cl93-sec"><span style="font-size:19px">🛍️</span><h4>Últimas vendas</h4><small>de toda a equipe</small></div>
    ${filtros.length > 2 ? `<div class="cl94-vf">${filtros.map(([k2,e,n])=>`<button class="${F===k2?'on':''}" onclick="CL94.fVendas='${k2}';CL94.verVendas=false;cl93Pintar()">${e} ${esc(n)}</button>`).join('')}</div>` : ''}
    ${vends.length > 1 ? `<div class="cl94-vf quem"><span class="rot">Quem vendeu:</span><button class="${!Q?'on':''}" onclick="CL94.fVend='';CL94.verVendas=false;cl93Pintar()">Todas</button>${vends.map(n=>`<button class="${Q===n?'on':''}" onclick="CL94.fVend='${esc(n)}';CL94.verVendas=false;cl93Pintar()"><i>${esc(n[0]||'')}</i>${esc(n)} <small>${cont[n]}</small></button>`).join('')}</div>` : ''}
    ${l.length ? corpo : '<div class="cl93-vazio">Nenhuma venda aqui este mês.</div>'}
    ${!CL94.verVendas && l.length > 10 ? `<button class="cl94-vmais" onclick="CL94.verVendas=true;cl93Pintar()"><i class="ti ti-chevron-down"></i> Ver todas do mês (${l.length})</button>` : ''}`;
}
window.cl94VendasHtml = cl94VendasHtml; window.cl94RadarHtml = cl94RadarHtml; window.cl94PlacarHtml = cl94PlacarHtml;
const _extras = cl93ExtrasHtml;
cl93ExtrasHtml = function cl93ExtrasHtml(){
  let h = _extras.apply(this, arguments);
  if(CL93.q.trim()) return h;
  try{
    /* equipe: nada de "suas clientes" — a lista da semana é da loja toda */
    const d = typeof REL!=='undefined' ? REL.d : null, a0 = h.indexOf('<div class="cl93-sec"><span style="font-size:19px">🛍️');
    if(d && a0 >= 0){ const f0 = h.indexOf('<div class="cl93-sec">', a0 + 10), fim0 = f0 >= 0 ? f0 : h.length; h = h.slice(0, a0) + h.slice(fim0); }
    const vz = h.indexOf('Procure a cliente ali em cima') >= 0 && h.indexOf('cl93-sec') < 0;
    /* v95: para a equipe, só mostra depois de saber se a administração deixou (não pisca na tela antes) */
    const vendas = (!adm() && !CL94.off && (!CL94.cfg || !CL94.cfg.vendas_equipe)) ? '' : cl94VendasHtml();
    if(vendas) h = vz ? vendas : vendas + h;
  }catch(e){ console.warn('v94d', e); }
  if(!radar().length) return h;
  const bloco = `<div class="cl94-radar" data-max="5">${cl94RadarHtml(5)}</div>`;
  if(h.indexOf('Procure a cliente ali em cima') >= 0 && h.indexOf('cl93-sec') < 0) return bloco;
  return h + bloco;
};

/* ═════════ 4) 💬 como oferecer ═════════ */
function cl94Frase(x){
  const p = x.p, f = cl93Fam(p), curto = String(p.nome).split(/\s+/).slice(0, 3).join(' ');
  if(x.tipo==='repor') return `E o ${curto}, você gostou? Pelo tempo, já deve estar no fim. Quer que eu separe outro pra você?`;
  if(x.tipo==='junto') return `Quem leva o que você escolheu costuma levar este junto, porque um completa o outro. Quer conhecer?`;
  if(x.tipo==='queridinho') return `Esse é um dos que mais saem aqui na loja, as clientes amam. Posso te mostrar?`;
  if(x.tipo==='favorita') return `Chegou esse aqui e eu lembrei de você, é bem o seu estilo. Quer dar uma olhada?`;
  return ({
    lubrificante:`Você costuma usar lubrificante com o seu brinquedo? Ele deixa tudo mais confortável e gostoso. Posso te mostrar um?`,
    higienizador:`Como você tem limpado o seu brinquedo? Esse higienizador é próprio pra isso e faz ele durar muito mais.`,
    massagem:`Pra combinar com a lingerie, que tal um beijável ou um óleo de massagem? Deixa a noite completa.`,
    perfume:`Pra combinar com a lingerie, que tal um perfume íntimo? É um detalhe que faz diferença.`,
    brinquedo:`Você já pensou em experimentar um brinquedo? Esse é ótimo pra começar e dá pra usar com o que você já leva.`,
    excitante:`Já usou gel excitante junto com o brinquedo? Aumenta bastante a sensação. Quer sentir o cheirinho?`,
    fantasia:`Você que ama lingerie: chegou fantasia linda. Quer dar uma olhada?`,
    jogo:`Já brincou com um joguinho a dois? É divertido, e ótimo pra dar de presente também.`
  })[f] || `Esse combina muito com o que você já leva. Posso te mostrar?`;
}
window.cl94Fala = function(pid){ if(CL94.abertas.has(pid)) CL94.abertas.delete(pid); else CL94.abertas.add(pid); if(PV66F.id) pv66FPintar(); };
window.cl94Ia = async function(pid, bt){
  if(bt) bt.disabled = true; CL94.ia[pid] = {carregando:true}; if(PV66F.id) pv66FPintar();
  try{ const x = CL94.cartoes[pid] || {}; const r = await cl94Api({op:'fala', produto_id:pid, tipo:x.tipo||'', motivo:x.motivo||''}); CL94.ia[pid] = {falas:r.falas||[]}; }
  catch(e){ CL94.ia[pid] = {erro: semServ(e) ? 'As ideias com IA ainda não foram ligadas no servidor.' : e.message}; }
  if(PV66F.id) pv66FPintar();
};
CL94.cartoes = {};
const _cartao = cl93Cartao;
cl93Cartao = function cl93Cartao(x, i, cliId){
  let h = _cartao.apply(this, arguments);
  try{
    const pid = x.p.id, on = CL94.abertas.has(pid), ia = CL94.ia[pid]; CL94.cartoes[pid] = {tipo:x.tipo, motivo:x.motivo};
    let bloco = `<button class="cl94-fb ${on?'on':''}" onclick="cl94Fala('${esc(pid)}')">💬 ${on?'Esconder a frase':'Como oferecer'}</button>`;
    if(on){
      bloco += `<div class="cl94-fala"><small>Você pode falar assim</small>“${esc(cl94Frase(x))}”</div>`;
      if(ia && ia.falas) bloco += ia.falas.map(t=>`<div class="cl94-fala ia"><small>✨ Outra ideia</small>“${esc(t)}”</div>`).join('');
      else if(ia && ia.erro) bloco += `<small class="apagado" style="font-size:12px">${esc(ia.erro)}</small>`;
      else if(!CL94.off && !(CL94.cfg && !CL94.cfg.ia)) bloco += `<button class="cl94-ia" ${ia&&ia.carregando?'disabled':''} onclick="cl94Ia('${esc(pid)}',this)">${ia&&ia.carregando?'✨ Pensando…':'✨ Quero mais ideias'}</button>`;
    }
    const a = h.indexOf('<button class="cl93-add');
    h = a >= 0 ? h.slice(0, a) + bloco + h.slice(a) : h.replace(/<\/div>\s*$/, bloco + '</div>');
  }catch(e){ console.warn('v94', e); }
  return h;
};

/* ═════════ 5) 🎂 aniversário chegando ═════════ */
function cl94Aniv(f){
  if(!/^\d{2}-\d{2}$/.test(f.aniversario||'')) return '';
  const hoje = hojeISO(), ano = Number(hoje.slice(0,4)); let melhor = null;
  [ano-1, ano, ano+1].forEach(a=>{ const d = cl93Dias(hoje, a+'-'+f.aniversario); if(melhor===null || Math.abs(d) < Math.abs(melhor)) melhor = d; });
  if(melhor > 20 || melhor < -7) return '';
  const dia = f.aniversario.slice(3)+'/'+f.aniversario.slice(0,2);
  const quando = melhor===0 ? '<b>É hoje!</b> Dê os parabéns' : melhor>0 ? `Faltam <b>${melhor} dia${melhor>1?'s':''}</b> (${dia})` : `Foi há ${-melhor} dia${melhor<-1?'s':''} (${dia})`;
  return `<div class="cl94-aniv"><span class="e">🎂</span><span><b>Aniversário chegando!</b> ${quando}. Ela ganha <b>10% de desconto</b> no mês do aniversário: ótima hora pra oferecer algo especial.</span></div>`;
}
const _bloco = cl93BlocoFicha;
cl93BlocoFicha = function cl93BlocoFicha(f){
  let h = _bloco.apply(this, arguments);
  try{ const an = cl94Aniv(f); if(an){ const a = h.indexOf('<div class="sub">'), b = a >= 0 ? h.indexOf('</div>', a) : -1; if(b >= 0) h = h.slice(0, b+6) + an + h.slice(b+6); } }catch(e){ console.warn('v94', e); }
  return h;
};

/* ═════════ 2) 📝 anotações da equipe  ·  7) 👑 cliente especial ═════════ */
const NT = {tamanho:['📏','Tamanho','Ex.: lingerie M, sutiã 44'], gosta:['❤️','Ela gosta','Ex.: renda vermelha, cheiro de morango'], nao_gosta:['🚫','Não gosta','Ex.: menta, nada que esquenta'], presente:['🎁','Presenteia','Ex.: compra pra amiga, pro marido'], obs:['📝','Outro','Ex.: prefere ser atendida pela manhã']};
window.cl94NotaAbrir = function(tipo){ CL94.nota = {tipo}; pv66FPintar(); setTimeout(()=>document.getElementById('cl94-nt-in')?.focus(), 40); };
window.cl94NotaFechar = function(){ CL94.nota = null; pv66FPintar(); };
window.cl94NotaSalvar = async function(){
  const f = PV66F.d, el = document.getElementById('cl94-nt-in'), texto = (el && el.value || '').trim(); if(!f || !CL94.nota) return;
  if(!texto){ toast('Escreva a anotação', true); return; }
  const tipo = CL94.nota.tipo; CL94.nota = null;
  try{ const r = await cl94Api({op:'nota', cliente_id:f.id, tipo, texto}); f.notas = r.notas; toast('📝 Anotado! Toda a equipe vai ver'); }
  catch(e){ toast(e.message, true); }
  pv66FPintar(); cl93CmdPintar();
};
window.cl94NotaApagar = async function(id){
  const f = PV66F.d; if(!f) return;
  try{ const r = await cl94Api({op:'nota_apagar', id}); f.notas = r.notas; toast('Anotação apagada'); }catch(e){ toast(e.message, true); }
  pv66FPintar(); cl93CmdPintar();
};
function cl94NotasHtml(f){
  const l = f.notas || [], N = CL94.nota;
  return `<div class="pv66-bx cl94-nt"><h4>📝 Anotações da equipe <small class="apagado">(${l.length})</small></h4>
    <div class="sub">O que vale lembrar no próximo atendimento. <b>Toda a equipe vê.</b> Fica só no portal.</div>
    ${l.length ? `<div class="cl94-chips">${l.map((n,i)=>`<span class="cl94-chip ${esc(n.tipo)}" style="animation-delay:${i*40}ms">${(NT[n.tipo]||NT.obs)[0]} <span><b>${esc((NT[n.tipo]||NT.obs)[1])}:</b> ${esc(n.texto)} <small>· ${esc(n.por||'')}</small></span><button title="Apagar" onclick="cl94NotaApagar('${esc(n.id)}')">✕</button></span>`).join('')}</div>` : ''}
    ${N ? `<div class="cl94-form"><input id="cl94-nt-in" maxlength="160" placeholder="${esc(NT[N.tipo][2])}" onkeydown="if(event.key==='Enter')cl94NotaSalvar();if(event.key==='Escape'){event.stopPropagation();cl94NotaFechar()}"><button class="ok" onclick="cl94NotaSalvar()">${NT[N.tipo][0]} Salvar</button><button class="x" onclick="cl94NotaFechar()">Cancelar</button></div>`
      : `<div class="cl94-add">${Object.entries(NT).map(([k,[e,n]])=>`<button onclick="cl94NotaAbrir('${k}')"><span>${e}</span>${n}</button>`).join('')}</div>`}</div>`;
}
if(typeof pv66FHtml==='function'){
  const _ficha = pv66FHtml;
  pv66FHtml = function pv66FHtml(){
    let h = _ficha.apply(this, arguments);
    const f = PV66F.d; if(!f || f.erro || !f.v94) return h;
    try{
      if(f.vip) h = h.replace('<div class="chips">', '<div class="chips"><span class="cl94-vip">👑 Cliente especial</span>');
      const a = h.indexOf('<div class="pv66-bx cl93-uc">'), b = a >= 0 ? a : h.indexOf('<div class="pv66-bx"><h4>💳');
      if(b >= 0) h = h.slice(0, b) + cl94NotasHtml(f) + h.slice(b);
      if(!CL94.juntos && !CL94.off && !CL94.pedindo) cl94Carregar().then(()=>{ if(PV66F.id && CL94.juntos && Object.keys(CL94.juntos).length) pv66FPintar(); });
    }catch(e){ console.warn('v94', e); }
    return h;
  };
}

/* ═════════ v94b: ✏️ editar o cadastro pela ficha ═════════ */
window.cl94EdAbrir = function(){
  const f = PV66F.d; if(!f || !f.v94b) return; const c = f.cadastro || {};
  document.getElementById('cl94-ed')?.remove();
  const d = document.createElement('div'); d.id = 'cl94-ed'; d.className = 'cl94-ed';
  d.onclick = e=>{ if(e.target===d) d.remove(); };
  d.innerHTML = `<div class="cx"><div class="tp"><b>✏️ Editar cadastro</b><button onclick="document.getElementById('cl94-ed').remove()">✕</button></div>
    <p class="ex">Mude só o que precisa. O que ficar em branco <b>continua como está</b>. Fica registrado quem alterou.</p>
    <label>👤 Nome<input id="ed-nome" maxlength="80" value="${esc(c.nome||f.nome||'')}"></label>
    <label>📱 WhatsApp novo <small>atual: ${esc(f.tel_mask||'sem número')}</small><input id="ed-tel" inputmode="tel" maxlength="20" placeholder="Só se mudou: DDD + número"></label>
    ${c.tem_nasc && !adm() && !f.pode_aniv ? `<div class="trv">🎂 Aniversário: <b>${esc(c.nasc)}</b> <small>já cadastrado · só a administração muda</small></div>`
      : `<label>🎂 Aniversário ${c.tem_nasc?`<small>atual: ${esc(c.nasc)}</small>`:'<small>ainda não tem</small>'}<input id="ed-nasc" inputmode="numeric" maxlength="10" placeholder="dia/mês/ano" oninput="let v=this.value.replace(/\\D/g,'').slice(0,8);this.value=v.length>4?v.slice(0,2)+'/'+v.slice(2,4)+'/'+v.slice(4):v.length>2?v.slice(0,2)+'/'+v.slice(2):v"></label>`}
    <label>✉️ E-mail<input id="ed-email" type="email" maxlength="80" value="${esc(c.email||'')}"></label>
    <label>📝 Observação do cadastro<input id="ed-obs" maxlength="200" value="${esc(c.obs||'')}"></label>
    <button class="sv" id="ed-sv" onclick="cl94EdSalvar()">✔ Salvar cadastro</button></div>`;
  document.body.appendChild(d);
};
window.cl94EdSalvar = async function(){
  const f = PV66F.d, g = id => (document.getElementById(id) || {}).value, bt = document.getElementById('ed-sv'); if(!f) return;
  const cliente = {nome:g('ed-nome'), tel:g('ed-tel') || '', email:g('ed-email'), obs:g('ed-obs')}; if(g('ed-nasc')) cliente.nascimento = g('ed-nasc');
  bt.disabled = true; bt.textContent = 'Salvando…';
  try{
    const r = await cl94Api({op:'cadastro', cliente_id:f.id, cliente});
    document.getElementById('cl94-ed')?.remove();
    toast(r.mudou ? '✔ Cadastro atualizado' : 'Nada mudou no cadastro');
    if(r.mudou){ delete CL93.fichas[f.id]; if(typeof REL!=='undefined') REL.em = 0; pv66Ficha(f.id); try{ if(typeof FID!=='undefined' && FID.cli && FID.cli.id===f.id) fidRecarregarCli(); }catch(e){} }
  }catch(e){ toast(e.message, true); bt.disabled = false; bt.textContent = '✔ Salvar cadastro'; }
};
document.addEventListener('keydown', e=>{ if(e.key==='Escape'){ const d = document.getElementById('cl94-ed'); if(d){ e.stopImmediatePropagation(); d.remove(); } } }, true);
if(typeof pv66FHtml==='function'){
  const _fichaEd = pv66FHtml;
  pv66FHtml = function pv66FHtml(){
    let h = _fichaEd.apply(this, arguments);
    const f = PV66F.d; if(!f || f.erro || !f.v94b) return h;
    try{
      const a = h.indexOf('<div class="acts">'), b = a >= 0 ? h.indexOf('</div>', a) : -1;
      if(b >= 0 && (adm() || f.pode_editar !== 0)) h = h.slice(0, b) + `<button class="cl94-edb" onclick="cl94EdAbrir()"><i class="ti ti-pencil"></i> Editar cadastro</button>` + h.slice(b);
      if((f.alteracoes||[]).length){ const k = h.indexOf('<div class="pv66-bx cl94-nt">'); const linha = `<div class="cl94-alt">✏️ Cadastro alterado: ${f.alteracoes.map(x=>`<span><b>${esc(x.campo)}</b> por ${esc(x.por)} em ${esc(x.quando.slice(8,10)+'/'+x.quando.slice(5,7))}</span>`).join(' · ')} <button onclick="cl94Hist('${esc(f.id)}')">📜 Ver histórico</button></div>`; if(k >= 0) h = h.slice(0, k) + linha + h.slice(k); }
    }catch(e){ console.warn('v94b', e); }
    return h;
  };
}

/* v94d: 📜 histórico das alterações de cadastro (quem mudou, quando, o que era e o que ficou) */
window.cl94Hist = async function(cliId){
  document.getElementById('cl94-ed')?.remove();
  const d = document.createElement('div'); d.id = 'cl94-ed'; d.className = 'cl94-ed'; d.onclick = e=>{ if(e.target===d) d.remove(); };
  const casca = corpo => `<div class="cx" style="max-width:520px"><div class="tp"><b>📜 Alterações de cadastro</b><button onclick="document.getElementById('cl94-ed').remove()">✕</button></div>
    <p class="ex">${cliId?'Tudo o que já foi mudado no cadastro desta cliente.':'As últimas alterações de cadastro, de todas as clientes.'} ${adm()?'':'O WhatsApp aparece só com o final.'}</p>${corpo}</div>`;
  d.innerHTML = casca('<p class="suave"><i class="ti ti-loader-2"></i> Buscando…</p>'); document.body.appendChild(d);
  try{
    const r = await cl94Api({op:'alteracoes', cliente_id:cliId||''}), l = r.alteracoes || [];
    d.innerHTML = casca(l.length ? `<div class="cl94-hl">${l.map((x,i)=>`<div style="animation-delay:${Math.min(i,12)*30}ms"><div class="q"><b>${esc(x.campo)}</b>${!cliId?` · ${esc(x.cliente)}`:''}<small>${esc(x.quando.slice(8,10)+'/'+x.quando.slice(5,7)+'/'+x.quando.slice(2,4))} ${esc(x.quando.slice(11,16))}</small></div>
      <div class="m"><s>${esc(x.antes)}</s> <i class="ti ti-arrow-right"></i> <b>${esc(x.depois)}</b></div><div class="p">por <b>${esc(x.por)}</b></div></div>`).join('')}</div>` : '<p class="suave">Nenhuma alteração registrada.</p>');
  }catch(e){ d.innerHTML = casca(`<div class="nota warn"><i class="ti ti-info-circle"></i><div>${esc(semServ(e)?'O histórico ainda não foi ligado no servidor.':e.message)}</div></div>`); }
};

/* ═════════ comanda: anotações + cliente especial + "levam junto" mesmo sem cliente ═════════ */
const _cmdHtml = cl93CmdHtml;
cl93CmdHtml = function cl93CmdHtml(){
  let h = _cmdHtml.apply(this, arguments); if(!h) return h;
  try{
    const f = (CL93.fichas[FID.cli.id] || {}).f; if(!f) return h;
    if(f.vip) h = h.replace('<b>Ofereça pra', '<b>👑 Ofereça pra');
    const notas = (f.notas || []).slice(0, 4);
    if(!CL93.fechado && (notas.length || f.vip)){
      const linha = `<div class="cl94-cn">${f.vip?'👑 <b>Cliente especial:</b> capriche no atendimento. ':''}${notas.map(n=>`${(NT[n.tipo]||NT.obs)[0]} ${esc(n.texto)}`).join(' · ')}</div>`;
      const a = h.indexOf('<div class="dica">'); if(a >= 0) h = h.slice(0, a) + linha + h.slice(a);
    }
  }catch(e){ console.warn('v94', e); }
  return h;
};
function cl94CmdSemCliente(){
  const el = document.getElementById('pdv-comanda'); if(!el) return;
  let box = document.getElementById('cl94-cmd');
  const sem = typeof FID==='undefined' || !FID.cli, car = (typeof PDV!=='undefined' ? PDV.car : []).map(i=>i.id).filter(Boolean);
  if(!sem || !car.length || !cl93On() || CL94.off){ if(box) box.remove(); return; }
  if(!CL94.juntos){ if(!CL94.pedindo) cl94Carregar().then(()=>cl94CmdSemCliente()); if(box) box.remove(); return; }
  const l = cl94Juntos(car, car, PDV.loja, 2);
  if(!l.length){ if(box) box.remove(); return; }
  l.forEach(x=>{ CL94.tipoDe[x.p.id] = 'junto'; });
  if(!box){ const itens = el.querySelector('#pdv-itens'); if(!itens) return; box = document.createElement('div'); box.id = 'cl94-cmd'; box.className = 'cl93-cmd topo'; itens.after(box); }
  box.innerHTML = `<div class="c93cab" style="cursor:default"><span class="e">🧺</span><b>Quem leva isso também leva</b></div><div class="dica">Ofereça junto. Toque no <b>+</b> pra pôr na comanda.</div>`
    + l.map((x,i)=>`<div class="cl93-l" style="animation-delay:${i*90}ms" title="${esc(x.motivo)}">${pIco(x.p, 38)}<div class="t"><b>${esc(x.p.nome)}</b><small>${esc(x.motivo)}</small></div><span class="v">${brl2(precoDe(x.p))}</span><button class="c93mais" title="Pôr na comanda" onclick="cl93Por('${esc(x.p.id)}','',this)">+</button></div>`).join('');
}
const _cmdPintar = cl93CmdPintar;
cl93CmdPintar = function cl93CmdPintar(){
  if(CL94.cfg && !CL94.cfg.comanda && !adm()){ document.getElementById('cl93-cmd')?.remove(); document.getElementById('cl94-cmd')?.remove(); return; }   /* v95: a administração pode desligar as sugestões na comanda */
  const r = _cmdPintar.apply(this, arguments);
  try{ if(!CL94.juntos && !CL94.off && !CL94.pedindo && cl93On()) cl94Carregar().then(()=>{ if(document.getElementById('pdv-comanda') && CL94.juntos && Object.keys(CL94.juntos).length) cl93CmdPintar(); }); cl94CmdSemCliente(); }catch(e){ console.warn('v94', e); }
  return r;
};

/* ───────── "Tirar dúvida" ───────── */
if(typeof AJ46_GUIA!=='undefined'){
  AJ46_GUIA.splice(7, 0, {id:'reposicao', t:'Chamar a cliente na hora de repor', p:'repor reposicao acabou radar chamar cliente whatsapp pos venda voltar comprar de novo lembrar',
    s:['No Início, toque em "Pós-venda" e desça até "Hora de repor" (também aparece na tela Clientes).','Ali ficam as clientes cujo produto já deve ter acabado. Toque no nome para abrir a ficha e ver o que ela levou.','Toque em "Mandar": abre o WhatsApp com a mensagem pronta. Ela vai sem o nome do produto.','Se você já falou com ela por outro caminho, toque no ✓.'], ir:'fn:pv66Abrir()', v:''},
    {id:'anotacoes', t:'Anotar o gosto e o tamanho da cliente', p:'anotar anotacao anotacoes tamanho gosto gosta nao gosta presente observacao ficha cliente lembrar',
    s:['Abra a ficha da cliente (menu Clientes).','Em "Anotações da equipe", toque no botão do que quer anotar: Tamanho, Ela gosta, Não gosta, Presenteia ou Outro.','Escreva e toque em Salvar. Toda a equipe vê, e a anotação aparece também na comanda quando a cliente for atendida.','Para apagar, toque no ✕ da anotação.'], ir:'fn:cl93Ir()', v:''});
}
})();
