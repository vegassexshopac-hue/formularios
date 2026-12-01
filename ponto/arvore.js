/* ═══════════ Portal Equipe Las Vegas · v72 — ÁRVORE DA META (dezembro/2026) ═══════════
   Pedido da Madu (30/11): no lugar da raspadinha, uma árvore de Natal da equipe.
   • Bateu o valor do dia no PDV → a bolinha da vendedora aparece sozinha na árvore, com a cor dela.
   • A cada 4 bolinhas suas → arrasta 1 bolinha surpresa (sorteada no servidor, ARVORE.gs, da caixinha dela).
   • Raspadinha, bingo e Missão do Dia de novembro são desligados pelo servidor quando a árvore começa.
   Só desenha e se encaixa no campanha.js / camphub.js (carregado pelo rapido.js, depois de todos). Sem os dados do
   servidor (c.arvore), nada aparece. Para voltar: tirar a linha do arvore.js no fim do rapido.js. */
(function(){
  const css = `
.av-noite{position:relative;overflow:hidden;border-radius:24px;padding:14px 12px 10px;background:radial-gradient(ellipse at 50% 25%,#3a0c12 0%,#1C1416 62%);color:#fff;margin-bottom:12px;animation:cpSobe .35s var(--mola)}
.av-noite svg{display:block;width:100%;max-width:440px;height:auto;margin:0 auto}
.av-noite .av-cont{display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap;padding:6px 6px 2px}
.av-noite .av-cont b{font-size:26px;font-weight:900;color:#F5B524;font-variant-numeric:tabular-nums}
.av-noite .av-cont span{font-size:13.5px;opacity:.85}
.av-leg{display:flex;flex-wrap:wrap;gap:6px 14px;padding:4px 6px 2px;font-size:13px}
.av-leg span{display:inline-flex;align-items:center;gap:6px}
.av-pt{width:12px;height:12px;border-radius:50%;display:inline-block;flex:none;box-shadow:inset -2px -2px 0 rgba(0,0,0,.2)}
.av-b.novo{animation:avPop .8s cubic-bezier(.2,1.6,.4,1) both;transform-box:fill-box;transform-origin:center}
.av-pisca{animation:avPisca 2.4s infinite}
@keyframes avPop{from{transform:scale(0)}to{transform:scale(1)}}
@keyframes avPisca{50%{opacity:.25}}
@keyframes avBalanca{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}
.av-card{background:#fff;border:1px solid var(--linha);border-radius:20px;padding:14px;margin-bottom:12px;box-shadow:var(--sh)}
.av-card h3{margin:0 0 8px;font-size:16px}
.av-galho{display:flex;gap:10px;margin:6px 0 10px}
.av-galho i{width:34px;height:34px;border-radius:50%;border:2px dashed var(--linha2,#ddd);display:block}
.av-galho i.on{border-style:solid;box-shadow:inset -5px -5px 0 rgba(0,0,0,.16)}
.av-abrir{width:100%;display:flex;align-items:center;gap:12px;text-align:left;border:0;border-radius:18px;padding:14px 16px;font:inherit;cursor:pointer;color:#2a1a00;background:linear-gradient(120deg,#F5B524,#FFE08A);box-shadow:var(--sh2);margin-top:4px}
.av-abrir .em{font-size:32px;animation:cpPulsa 1.4s infinite}.av-abrir b{display:block;font-size:16px}.av-abrir small{opacity:.8}
.av-palco{position:relative;height:270px;touch-action:none;user-select:none;-webkit-user-select:none}
.av-palco .fio{position:absolute;left:50%;top:0;width:2px;height:64px;background:#C9A227;transform:translateX(-50%)}
.av-bola{position:absolute;left:50%;top:52px;width:150px;margin-left:-75px;border:0;background:none;padding:0;cursor:grab;touch-action:none}
.av-bola svg{display:block;width:100%;height:auto;transform-origin:50% 0;animation:avBalanca 2.6s ease-in-out infinite}
.av-bola:focus-visible{outline:3px solid #F5B524;outline-offset:4px;border-radius:50%}
.av-premio{display:none;flex-direction:column;align-items:center;gap:6px;text-align:center;padding:20px 12px;border:2px dashed #F5B524;border-radius:20px;background:radial-gradient(circle at 50% 40%,#fff,#FFF3D6)}
.av-premio .em{font-size:64px;line-height:1}.av-premio b{font-size:21px}
.av-aberto .av-palco,.av-aberto .av-dica{display:none}.av-aberto .av-premio{display:flex;animation:cpPula .5s var(--mola)}
.av-dica{text-align:center;font-weight:700;margin:0}
@media(prefers-reduced-motion:reduce){.av-b.novo,.av-pisca,.av-bola svg,.av-abrir .em{animation:none}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
})();

const AVM = { vistos:null };
const AV_CORES = ['#E3101F','#F5B524','#FFFFFF','#C2185B','#7B3FB5','#1E88E5'];
const avD = () => { const c = cpD(); return c && c.participa && c.arvore && !c.arvore.erro ? c.arvore : null; };
function avCor(p, i){ return /^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(p.cor||'') ? p.cor : AV_CORES[i % AV_CORES.length]; }
function avTinta(hex){ let h = hex.replace('#',''); if(h.length===3) h = h.split('').map(x=>x+x).join('');
  const [r,g,b] = [0,2,4].map(i=>parseInt(h.slice(i,i+2),16)); return (r*299+g*587+b*114)/1000 > 150 ? '#3a0a0f' : '#fff'; }
const avFalta = a => a.por - (a.bolinhas % a.por);

/* ───────── a árvore ───────── */
const AV_VAGAS = (() => { const v = [];
  for(let r=1;r<=12;r++){ const y = 82 + (r-1)*26, meia = (y-44)*0.47*0.86; for(let i=0;i<r;i++) v.push({x: r===1 ? 200 : 200 - meia + 2*meia*i/(r-1), y}); }
  let s = 11; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const ordem = v.map((_,i)=>[i, rnd()]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]);
  return ordem.map(i=>v[i]); })();
function avArvore(a){
  const eqp = (a.equipe||[]).map((p,i)=>({...p, cor:avCor(p,i)}));
  const bolas = []; eqp.forEach(p=>(p.dias||[]).forEach(d=>bolas.push({d, p, id:p.id+'|'+d})));
  bolas.sort((x,y)=>x.d.localeCompare(y.d) || String(x.p.id).localeCompare(String(y.p.id)));
  const primeira = AVM.vistos === null; AVM.vistos = AVM.vistos || new Set();
  const camada = (t,b,w) => `<polygon points="200,${t} ${200+w},${b} ${200-w},${b}" fill="url(#av-pinho)" stroke="#1f6b47" stroke-width="2" stroke-linejoin="round"/>`;
  let s = `<defs><linearGradient id="av-pinho" x1="0" x2="1"><stop offset="0" stop-color="#0b3322"/><stop offset=".55" stop-color="#145a3a"/><stop offset="1" stop-color="#0d3d28"/></linearGradient>
    <radialGradient id="av-luz"><stop offset="0" stop-color="#F5B524" stop-opacity=".75"/><stop offset="1" stop-color="#F5B524" stop-opacity="0"/></radialGradient></defs>
    <ellipse cx="200" cy="430" rx="150" ry="12" fill="rgba(0,0,0,.45)"/><rect x="182" y="384" width="36" height="44" rx="4" fill="#4a2a1a"/><rect x="182" y="384" width="12" height="44" fill="#5e3622"/>
    ${camada(44,172,82)}${camada(112,284,128)}${camada(204,396,178)}`;
  for(let i=0;i<10;i++){ const y = 140+i*25, w = (y-44)*0.43; s += `<circle class="av-pisca" style="animation-delay:${(i%4)*.6}s" cx="${200+(i%2?w:-w)}" cy="${y}" r="2.4" fill="#F5B524"/>`; }
  s += AV_VAGAS.map(v=>`<circle cx="${v.x.toFixed(1)}" cy="${v.y}" r="3.5" fill="rgba(255,255,255,.1)"/>`).join('');
  bolas.slice(0, AV_VAGAS.length).forEach((b,i)=>{
    const v = AV_VAGAS[i], x = v.x.toFixed(1), y = v.y, novo = !primeira && !AVM.vistos.has(b.id);
    s += `<g class="av-b ${novo?'novo':''}"><title>${esc(b.p.nome)} · ${cpDia(b.d)}</title><rect x="${x-3}" y="${y-14}" width="6" height="5" rx="1" fill="#C9A227"/>
      <circle cx="${x}" cy="${y}" r="10.5" fill="${b.p.cor}" stroke="rgba(0,0,0,.35)"/><circle cx="${x-3.5}" cy="${y-3.5}" r="3" fill="rgba(255,255,255,.55)"/>
      <text x="${x}" y="${y+4}" text-anchor="middle" font-size="10" font-weight="900" fill="${avTinta(b.p.cor)}">${esc(String(b.p.nome||'?').charAt(0))}</text></g>`;
  });
  bolas.forEach(b=>AVM.vistos.add(b.id));
  const estrela = [...Array(10)].map((_,i)=>{ const t = -Math.PI/2 + i*Math.PI/5, r = i%2 ? 7 : 17; return (200+r*Math.cos(t)).toFixed(1)+','+(34+r*Math.sin(t)).toFixed(1); }).join(' ');
  s += `<circle cx="200" cy="34" r="32" fill="url(#av-luz)"/><polygon points="${estrela}" fill="#F5B524" stroke="#fff" stroke-width="1.5"/>`;
  const leg = eqp.map(p=>`<span><i class="av-pt" style="background:${p.cor}"></i>${esc(p.nome)} · ${(p.dias||[]).length}</span>`).join('');
  return `<div class="av-noite"><svg viewBox="0 0 400 450" role="img" aria-label="Árvore de Natal da equipe com ${bolas.length} bolinhas">${s}</svg>
    <div class="av-cont"><span>Bolinhas na árvore da equipe</span><b>${bolas.length}</b></div><div class="av-leg">${leg}</div></div>`;
}

/* ───────── tela do jogo ───────── */
function avTela(c){
  const a = avD(); if(!a) return cpVazio('🎄','A árvore ainda não chegou','Assim que a administração ligar, ela aparece aqui.');
  const eu = (a.equipe||[]).findIndex(p=>p.id===S.sess?.eid), cor = eu >= 0 ? avCor(a.equipe[eu], eu) : '#E3101F';
  const hoje = c.hoje||0, falta = Math.max(0, a.valor_dia - hoje), pct = Math.min(100, hoje/a.valor_dia*100);
  const completa = a.abertas >= a.total, cheio = a.liberadas > 0 ? a.por : a.bolinhas % a.por;
  const galho = [...Array(a.por)].map((_,i)=>`<i class="${i<cheio?'on':''}" style="${i<cheio?`background:${cor};border-color:${cor}`:''}"></i>`).join('');
  const sit = completa ? 'Caixinha completa! 🏆 Todas as surpresas foram abertas.'
    : a.liberadas ? `${a.liberadas===1?'1 bolinha surpresa liberada':a.liberadas+' bolinhas surpresa liberadas'}! 🎁`
    : `Faltam ${avFalta(a)} bolinha${avFalta(a)===1?'':'s'} para a próxima surpresa`;
  const surpresas = (a.surpresas||[]).slice().reverse().map(p=>`<div class="cp-it ${p.status==='entregue'?'ok':''}"><span class="av">🎁</span><div class="t"><b>${esc(p.premio)}</b><small>bolinha surpresa nº ${esc(String(p.ref).split('-A')[1]||'')} · ${p.status==='entregue'?'entregue ✔':'a administração entrega 💋'}</small></div></div>`).join('');
  return avArvore(a) + `
    <div class="cp-topo"><div class="linha entre" style="gap:10px;align-items:flex-end"><div><h3>${falta ? 'Hoje: faltam '+brl(falta) : 'Bolinha de hoje garantida! 🎄'}</h3><p>${brl(hoje)} de ${brl(a.valor_dia)} · ${falta ? 'bateu, a sua bolinha vai para a árvore' : 'ela já está pendurada'}</p></div><span class="num">${Math.round(pct)}%</span></div>
      <div class="barra"><i style="width:${pct}%"></i></div></div>
    <div class="av-card"><h3>🌿 O seu galho</h3>
      <div style="display:flex;justify-content:space-between;align-items:baseline;gap:4px 10px;flex-wrap:wrap"><b>${a.bolinhas} bolinha${a.bolinhas===1?'':'s'} no mês</b><small class="suave">${a.abertas} de ${a.total} surpresas abertas</small></div>
      <div class="av-galho" aria-label="${cheio} de ${a.por}">${galho}</div>
      <p style="margin:0;font-weight:700">${sit}</p>
      ${a.liberadas && !completa ? `<button class="av-abrir" onclick="avAbrir()"><span class="em">🎁</span><span><b>Arrastar a bolinha surpresa</b><small>toque e descubra o seu prêmio</small></span></button>` : ''}</div>
    ${surpresas ? `<div class="av-card"><h3>🎁 As suas surpresas</h3><div class="cp-lista">${surpresas}</div></div>` : ''}`;
}

/* ───────── abrir a bolinha surpresa (arrastar para baixo) ───────── */
function avAbrir(){
  const a = avD(); if(!a || !a.liberadas) return;
  const eu = (a.equipe||[]).findIndex(p=>p.id===S.sess?.eid), cor = eu >= 0 ? avCor(a.equipe[eu], eu) : '#E3101F';
  cpModal('🎄 Bolinha surpresa', `<div id="av-caixa">
    <p class="av-dica">Arraste a bolinha para baixo 👇</p>
    <div class="av-palco"><div class="fio"></div><button class="av-bola" id="av-bola" aria-label="Abrir a bolinha surpresa"><svg viewBox="0 0 150 168"><rect x="62" y="0" width="26" height="20" rx="4" fill="#C9A227"/><circle cx="75" cy="94" r="70" fill="${cor}" stroke="rgba(0,0,0,.3)" stroke-width="2"/><path d="M8 94 Q75 122 142 94" stroke="rgba(0,0,0,.18)" stroke-width="9" fill="none"/><circle cx="52" cy="68" r="16" fill="rgba(255,255,255,.5)"/><text x="75" y="112" text-anchor="middle" font-size="46" font-weight="900" fill="${avTinta(cor)}">?</text></svg></button></div>
    <div class="av-premio"><span class="em" id="av-em"></span><b id="av-nome"></b><small class="suave">A administração entrega para você 💋</small></div>
    <button class="btn pri" id="av-ok" style="width:100%;margin-top:10px;display:none" onclick="cpFechar()">Fechar</button></div>`);
  const bola = $('#av-bola'); let y0 = null, dy = 0, foi = false;
  const abrir = async () => {
    if(foi) return; foi = true;
    bola.style.transition = 'transform .25s'; bola.style.transform = 'translateY(150px) scale(.6)'; bola.style.opacity = '.4';
    let r; try{ r = await cpApi('arvore'); }catch(e){ cpFechar(); return toast(e.message, true); }
    cpAtualizar(r.campanha);
    const p = r.premio, em = (p.premio.match(/^\p{Extended_Pictographic}️?/u)||['🎁'])[0];
    $('#av-em').textContent = em; $('#av-nome').textContent = p.premio.replace(/^\p{Extended_Pictographic}️?\s*/u, '');
    $('#av-caixa').classList.add('av-aberto'); $('#av-ok').style.display = '';
    cpConfete(90); navigator.vibrate?.([60,40,120]);
  };
  bola.addEventListener('pointerdown', e=>{ y0 = e.clientY; dy = 0; bola.setPointerCapture?.(e.pointerId); bola.style.transition = 'none'; });
  bola.addEventListener('pointermove', e=>{ if(y0===null) return; dy = Math.max(0, Math.min(160, e.clientY - y0)); bola.style.transform = `translateY(${dy}px)`; });
  const solta = () => { if(y0===null) return; y0 = null; if(dy > 70) abrir(); else { bola.style.transition = 'transform .3s'; bola.style.transform = ''; } };
  bola.addEventListener('pointerup', solta); bola.addEventListener('pointercancel', solta);
  bola.addEventListener('keydown', e=>{ if(e.key==='Enter' || e.key===' '){ e.preventDefault(); abrir(); } });
}

/* ───────── encaixes no campanha.js / missao.js / camphub.js ───────── */
/* administração: o prêmio da árvore aparece como "Árvore da Meta · bolinha surpresa nº X" (o campanha.js mostraria "Cartela cheia · semana de A1/12") */
{
  const avRot = h => typeof h === 'string' ? h.replace(/(🏆 )?Cartela cheia · semana de A(\d+)\/\d+/g, (m, e, n) => (e ? '🎄 ' : '') + 'Árvore da Meta · bolinha surpresa nº ' + n) : h;
  ['cpAdmResumo','cpAdmPremios'].forEach(nome => {
    const f = window[nome]; if(typeof f !== 'function') return;
    window[nome] = function(){ return avRot(f.apply(this, arguments)); };
  });
}
{
  const _msSubsAv = typeof msSubs === 'function' ? msSubs : null;
  msSubs = function msSubs(c, subs){
    if(_msSubsAv) _msSubsAv(c, subs);
    if(c.participa && c.arvore && !c.arvore.erro && !subs.some(s=>s[0]==='arvore')) subs.unshift(['arvore','ti-christmas-tree','Árvore', c.arvore.liberadas||0]);
  };
}
if(typeof CH_COR !== 'undefined') CH_COR.arvore = ['#145A3A','#E6F4EC'];
if(typeof chInfo === 'function'){
  const _chInfoAv = chInfo;
  chInfo = function chInfo(k, c){
    if(k !== 'arvore') return _chInfoAv(k, c);
    const a = c.arvore || {}, vd = brl(a.valor_dia||c.valor_dia), por = a.por||5;
    return { em:'🎄', nome:'Árvore da Meta', frase:`Bateu ${vd} no dia? A sua bolinha vai para a árvore da equipe. A cada ${por} bolinhas, você abre uma bolinha surpresa.`,
      passos:[['Bata o valor do dia',`Some ${vd} em vendas no mesmo dia (vale qualquer loja). Domingo e dia 25 não contam.`],['A bolinha aparece sozinha','O PDV confere e pendura a bolinha na árvore, com a sua cor.'],[`A cada ${por}, uma surpresa`,'Arraste a bolinha surpresa para baixo e veja o prêmio. A administração entrega.']],
      ganha:`${a.total||5} bolinhas surpresa na sua caixinha, com prêmios que você só descobre ao abrir.` };
  };
}
if(typeof chStatus === 'function'){
  const _chStatusAv = chStatus;
  chStatus = function chStatus(k, c){
    if(k !== 'arvore' || !avD()) return _chStatusAv(k, c);
    const a = avD(), cheio = a.liberadas ? a.por : a.bolinhas % a.por;
    return { txt:`🎄 ${a.bolinhas} bolinha${a.bolinhas===1?'':'s'} no mês`, dir: a.abertas>=a.total ? 'caixinha completa 🏆' : a.liberadas ? 'surpresa liberada!' : `faltam ${avFalta(a)}`, pct: cheio/a.por*100, n: a.liberadas };
  };
}
if(typeof chAgora === 'function'){
  const _chAgoraAv = chAgora;
  chAgora = function chAgora(c, tem){
    const L = _chAgoraAv(c, tem), a = avD();
    if(!a || !tem('arvore')) return L;
    const cor = CH_COR.arvore[0], add = [];
    if(a.liberadas && a.abertas < a.total) add.push({k:'arvore', em:'🎁', t:'Você tem uma bolinha surpresa para abrir!', s:'Arraste a bolinha e descubra o prêmio.', b:'Abrir', pulsa:true, cor});
    if((c.hoje||0) < a.valor_dia) add.push({k:'pdv', em:'🎄', t:`Faltam ${brl(a.valor_dia-(c.hoje||0))} para a bolinha de hoje`, s:`Você vendeu ${brl(c.hoje||0)} de ${brl(a.valor_dia)}`, b:'Vender', cor});
    return add.concat(L);
  };
}
if(typeof chInicio === 'function'){
  const _chInicioAv = chInicio;
  chInicio = function chInicio(c, subs, tem){
    const h = _chInicioAv(c, subs, tem);
    return tem('arvore') ? h.replace('<button class="ch-anel" onclick="">', `<button class="ch-anel" onclick="${chIr('arvore')}">`) : h;
  };
}
if(typeof chTela === 'function'){
  const _chTelaAv = chTela;
  chTela = function chTela(c, subs){
    if(CP.sub !== 'arvore' || !subs.some(s=>s[0]==='arvore')) return _chTelaAv(c, subs);
    const titulo = `<div class="linha entre quebra" style="gap:8px;margin-bottom:10px"><h2 class="secao" style="margin:0">🎯 Campanha do mês</h2><button class="icone" title="Atualizar" onclick="cpRecarregar()"><i class="ti ti-refresh"></i></button></div>`;
    const nav = `<div class="ch-nav"><button class="volta" onclick="CP.sub='inicio';render()"><i class="ti ti-arrow-left"></i> Todos os jogos</button>${subs.map(([k,i,n])=>{ const st = chStatus(k, c); return `<button class="${k==='arvore'?'on':''}" onclick="${chIr(k)}"><i class="ti ${i}"></i>${n}${st.n?`<span class="contador">${st.n}</span>`:''}</button>`; }).join('')}</div>`;
    const info = chInfo('arvore', c), cor = CH_COR.arvore;
    const como = `<div class="ch-como" style="--cor:${cor[0]};--fundo:${cor[1]}"><h3>${info.em} ${info.nome}</h3><p>${esc(info.frase)}</p>
      <div class="ch-passos">${info.passos.map((p,i)=>`<div><i>${i+1}</i><b>${esc(p[0])}</b><span>${esc(p[1])}</span></div>`).join('')}</div>
      <div class="ch-ganha"><span>🎁</span><span>${esc(info.ganha)}</span></div></div>`;
    return titulo + nav + avTela(c) + como;
  };
}
if(typeof cpCartaoInicio === 'function'){
  const _cpIniAv = cpCartaoInicio;
  cpCartaoInicio = function cpCartaoInicio(){
    const h = _cpIniAv.apply(this, arguments), c = cpD(), a = avD();
    if(!a || (typeof mod45On === 'function' && S.tela === 'portal' && !mod45On('campanha'))) return h;
    const ir = `onclick="S.portalTab='campanha';CP.sub='arvore';render()"`, falta = Math.max(0, a.valor_dia - (c.hoje||0));
    const b = a.liberadas && a.abertas < a.total
      ? `<button class="rasp" ${ir}><span class="ic">🎁</span><span><b>Bolinha surpresa liberada!</b><small>toque para abrir</small></span></button>`
      : `<button ${ir}><span class="ic">🎄</span><span><b>${falta ? 'Faltam '+brl(falta) : 'Bolinha de hoje garantida!'}</b><small>${falta ? 'para a sua bolinha de hoje na árvore' : a.bolinhas+' bolinha'+(a.bolinhas===1?'':'s')+' no mês 🎉'}</small></span></button>`;
    return h && h.indexOf('<div class="cp-ini">') >= 0 ? h.replace('<div class="cp-ini">', '<div class="cp-ini">'+b) : `<div class="cp-ini">${b}</div>${h||''}`;
  };
}
if(typeof cpCompara === 'function'){
  const _cpComparaAv = cpCompara;
  cpCompara = function cpCompara(antes, depois){
    const msgs = _cpComparaAv(antes, depois);
    const a0 = antes?.arvore, a1 = depois?.arvore;
    if(a0 && a1 && !a1.erro){
      if((a1.liberadas||0) > (a0.liberadas||0)) msgs.unshift(`🎁 ${a1.por} bolinhas! Abra a sua bolinha surpresa na Campanha.`);
      if((a1.bolinhas||0) > (a0.bolinhas||0)) msgs.unshift('🎄 Você bateu o valor do dia! A sua bolinha já está na árvore.');
    }
    return msgs;
  };
}
