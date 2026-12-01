/* ═══════════ Portal Equipe Las Vegas · v71 — GUIRLANDA DO PÓS-VENDA (dezembro/2026) ═══════════
   Pedido da Madu (30/11): no lugar da Hora de Ouro, cada vendedora faz o pós-venda das clientes que ELA atendeu.
   • Dia trabalhado sem cliente dela atrasada no pós-venda = 1 bolinha na guirlanda da semana (seg–sáb).
   • 5 bolinhas — ou, quando a semana acaba, todos os dias trabalhados — = 1 raspadinha (sorteada no servidor, ARVORE.gs).
   Usa o desenho e as cores da árvore (arvore.js) e se encaixa por fora dela. Carregado pelo rapido.js, depois do arvore.js.
   Sem os dados do servidor (c.guirlanda), nada aparece. Para voltar: tirar a linha do guirlanda.js no fim do rapido.js. */
(function(){
  const css = `
.gu-coroa{background:radial-gradient(ellipse at 50% 30%,#4a0d24 0%,#1C1416 65%);border-radius:24px;padding:12px;margin-bottom:12px;color:#fff;text-align:center;animation:cpSobe .35s var(--mola)}
.gu-coroa svg{display:block;width:100%;max-width:300px;height:auto;margin:0 auto}
.gu-coroa b{font-size:22px;color:#F5B524}
.gu-dias{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px;margin:8px 0 4px}
.gu-dias div{border-radius:12px;padding:7px 2px;text-align:center;font-size:12px;font-weight:700;background:#F7F4F5;color:#7a6e71}
.gu-dias div i{display:block;font-style:normal;font-size:17px;line-height:1.2}
.gu-dias .ok{background:#E6F4EC;color:#145A3A}.gu-dias .perdeu{background:#FDE8EA;color:#B0121F}.gu-dias .hoje{background:#FFF3D6;color:#7a5200;outline:2px solid #F5B524}
.gu-rasp{position:relative;border-radius:18px;overflow:hidden;border:2px dashed #F5B524;background:radial-gradient(circle at 50% 40%,#fff,#FFF3D6);aspect-ratio:4/3}
.gu-rasp .pr{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center;padding:14px}
.gu-rasp .pr .em{font-size:58px;line-height:1}.gu-rasp .pr b{font-size:21px}
.gu-rasp canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:grab}
@media(prefers-reduced-motion:reduce){.gu-coroa .av-pisca{animation:none}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
})();
/* ───────── GUIRLANDA DO PÓS-VENDA ───────── */
const guD = () => { const c = cpD(); return c && c.participa && c.guirlanda && !c.guirlanda.erro && c.guirlanda.atual ? c.guirlanda : null; };
const GU_DIA = ['Seg','Ter','Qua','Qui','Sex','Sáb'];
function guCoroa(w, cor){
  const n = w.por, cx = 150, cy = 140, R = 92;
  let s = `<defs><radialGradient id="gu-luz"><stop offset="0" stop-color="#F5B524" stop-opacity=".5"/><stop offset="1" stop-color="#F5B524" stop-opacity="0"/></radialGradient></defs>
    <circle cx="${cx}" cy="${cy}" r="${R+26}" fill="url(#gu-luz)"/>`;
  for(let i=0;i<36;i++){ const t = i/36*Math.PI*2, x = cx+R*Math.cos(t), y = cy+R*Math.sin(t), r = 22 + (i%3)*3;
    s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${i%2?'#145a3a':'#0f4a30'}"/>`; }
  for(let i=0;i<14;i++){ const t = (i/14)*Math.PI*2+.2, x = cx+(R+12)*Math.cos(t), y = cy+(R+12)*Math.sin(t); s += `<circle class="av-pisca" style="animation-delay:${(i%4)*.5}s" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" fill="#F5B524"/>`; }
  for(let i=0;i<n;i++){ const t = Math.PI + (i+.5)/n*Math.PI, x = cx+R*Math.cos(t), y = cy+R*Math.sin(t), on = i < w.ok;
    s += on ? `<g class="av-b"><rect x="${(x-3).toFixed(1)}" y="${(y-19).toFixed(1)}" width="6" height="6" rx="1" fill="#C9A227"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="15" fill="${cor}" stroke="rgba(0,0,0,.35)"/><circle cx="${(x-5).toFixed(1)}" cy="${(y-5).toFixed(1)}" r="4" fill="rgba(255,255,255,.55)"/></g>`
            : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="14" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2" stroke-dasharray="4 4"/>`; }
  s += `<path d="M${cx} ${cy+R-6} l-34 -16 l4 30 z M${cx} ${cy+R-6} l34 -16 l-4 30 z" fill="#E3101F" stroke="#9e0a17" stroke-width="2"/><path d="M${cx-6} ${cy+R} l-16 40 l12 -4 l6 10 l6 -46 z M${cx+6} ${cy+R} l16 40 l-12 -4 l-6 10 l-6 -46 z" fill="#c40d1b"/><circle cx="${cx}" cy="${cy+R-4}" r="9" fill="#E3101F" stroke="#9e0a17" stroke-width="2"/>`;
  return `<div class="gu-coroa"><svg viewBox="0 0 300 290" role="img" aria-label="Guirlanda com ${w.ok} de ${w.por} bolinhas">${s}</svg><div><b>${w.ok} de ${w.por}</b> bolinhas nesta semana</div></div>`;
}
function guTela(c){
  const g = guD(); if(!g) return cpVazio('🎀','A guirlanda ainda não chegou','Assim que a administração ligar, ela aparece aqui.');
  const w = g.atual, a = c.arvore && c.arvore.equipe ? c.arvore : null;
  const eu = a ? a.equipe.findIndex(p=>p.id===S.sess?.eid) : -1, cor = eu >= 0 ? avCor(a.equipe[eu], eu) : '#E3101F';
  const ic = {ok:'✅', perdeu:'✗', folga:'—', hoje:'⏳', futuro:'·', fora:''};
  const dias = w.dias.map((x,i)=>x.st==='fora' ? `<div style="opacity:.35"><i>·</i>${GU_DIA[i]}</div>` : `<div class="${x.st}"><i>${x.st==='hoje' && !x.pend ? '⏳' : ic[x.st]}</i>${GU_DIA[i]}</div>`).join('');
  const hoje = w.pend_hoje ? `Hoje: falta${w.pend_hoje===1?'':'m'} <b>${w.pend_hoje} cliente${w.pend_hoje===1?'':'s'}</b> no seu pós-venda`
    : 'Nenhuma cliente sua atrasada no pós-venda 👏';
  const rasp = (g.raspar||[]).map(sem=>`<button class="av-abrir" onclick="guRaspar('${esc(sem)}')"><span class="em">🎟️</span><span><b>Raspar a raspadinha</b><small>semana de ${cpDia(sem)} · prêmio garantido</small></span></button>`).join('');
  const prem = (g.premios||[]).slice().reverse().map(p=>`<div class="cp-it ${p.status==='entregue'?'ok':''}"><span class="av">🎟️</span><div class="t"><b>${esc(p.premio)}</b><small>semana de ${esc(String(p.ref).slice(-2))}/${esc(String(p.ref).slice(5,7))} · ${p.status==='entregue'?'entregue ✔':'a administração entrega 💋'}</small></div></div>`).join('');
  return guCoroa(w, cor) + `
    <div class="av-card"><h3>📅 A sua semana</h3>
      <div class="gu-dias">${dias}</div>
      <p style="margin:8px 0 0">${hoje}</p>
      <button class="btn pri" style="width:100%;margin-top:10px" onclick="S.portalTab='inicio';render()">💬 Fazer o pós-venda</button>
      ${rasp}</div>
    ${prem ? `<div class="av-card"><h3>🎟️ As suas raspadinhas</h3><div class="cp-lista">${prem}</div></div>` : ''}`;
}
async function guRaspar(semana){
  let r; try{ r = await cpApi('guirlanda', {semana}); }catch(e){ return toast(e.message, true); }
  cpAtualizar(r.campanha);
  const p = r.premio, em = (p.premio.match(/^\p{Extended_Pictographic}️?/u)||['🎁'])[0], nome = p.premio.replace(/^\p{Extended_Pictographic}️?\s*/u, '');
  cpModal('🎟️ Raspadinha do pós-venda', `<p class="av-dica">Raspe com o dedo 👆</p><div class="gu-rasp"><div class="pr"><span class="em">${esc(em)}</span><b>${esc(nome)}</b><small class="suave">A administração entrega para você 💋</small></div><canvas id="gu-cv"></canvas></div>
    <button class="btn pri" style="width:100%;margin-top:10px" onclick="cpFechar()">Fechar</button>`);
  const cv = $('#gu-cv'); if(!cv) return;
  requestAnimationFrame(()=>{
    const b = cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1; cv.width = b.width*dpr; cv.height = b.height*dpr;
    const x = cv.getContext('2d'); x.setTransform(dpr,0,0,dpr,0,0);
    const gr = x.createLinearGradient(0,0,b.width,b.height); gr.addColorStop(0,'#b8860b'); gr.addColorStop(.5,'#ffd34d'); gr.addColorStop(1,'#a8740a');
    x.fillStyle = gr; x.fillRect(0,0,b.width,b.height); x.fillStyle = '#5a3d00'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = '900 26px Poppins, sans-serif'; x.fillText('RASPE AQUI', b.width/2, b.height/2-10); x.font = '700 13px Inter, sans-serif'; x.fillText('★ LAS VEGAS ★', b.width/2, b.height/2+20);
    x.globalCompositeOperation = 'destination-out';
    let down = false, n = 0, foi = false;
    const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX-r.left, e.clientY-r.top]; };
    const ver = () => { if(foi) return; const d = x.getImageData(0,0,cv.width,cv.height).data; let l = 0, t = 0; for(let i=3;i<d.length;i+=160){ t++; if(d[i]===0) l++; } if(l/t > .5){ foi = true; cv.style.transition = 'opacity .4s'; cv.style.opacity = 0; cpConfete(90); navigator.vibrate?.([60,40,120]); } };
    const cava = e => { const [px,py] = pos(e); x.beginPath(); x.arc(px,py,22,0,Math.PI*2); x.fill(); if(++n % 8 === 0) ver(); };
    cv.onpointerdown = e => { down = true; cv.setPointerCapture?.(e.pointerId); cava(e); };
    cv.onpointermove = e => { if(down) cava(e); };
    cv.onpointerup = cv.onpointercancel = () => { down = false; ver(); };
  });
}

/* ───────── encaixes (por fora do arvore.js) ───────── */
{
  const guRot = h => typeof h === 'string' ? h.replace(/(🏆 )?Cartela cheia · semana de G(\d+)\/(\d+)/g, (m, e, d, mm) => (e ? '🎀 ' : '') + 'Guirlanda do pós-venda · semana de ' + d + '/' + mm) : h;
  ['cpAdmResumo','cpAdmPremios'].forEach(nome => {
    const f = window[nome]; if(typeof f !== 'function') return;
    window[nome] = function(){ return guRot(f.apply(this, arguments)); };
  });
}
if(typeof CH_COR !== 'undefined') CH_COR.guirlanda = ['#B0124F','#FCE4EC'];
{
  const _msSubsGu = typeof msSubs === 'function' ? msSubs : null;
  msSubs = function msSubs(c, subs){
    if(_msSubsGu) _msSubsGu(c, subs);
    if(c.participa && c.guirlanda && !c.guirlanda.erro && c.guirlanda.atual && !subs.some(s=>s[0]==='guirlanda')){
      const i = subs.findIndex(s=>s[0]==='arvore');
      subs.splice(i >= 0 ? i+1 : 0, 0, ['guirlanda','ti-gift','Pós-venda', (c.guirlanda.raspar||[]).length]);
    }
  };
}
if(typeof chInfo === 'function'){
  const _chInfoGu = chInfo;
  chInfo = function chInfo(k, c){
    if(k !== 'guirlanda') return _chInfoGu(k, c);
    const g = c.guirlanda && c.guirlanda.atual || {}, por = g.por || 5;
    return { em:'🎀', nome:'Guirlanda do Pós-venda', frase:'Fez o pós-venda de todas as suas clientes no dia? Ganha 1 bolinha na guirlanda da semana. Encheu a guirlanda, ganha uma raspadinha.',
      passos:[['Chame as SUAS clientes','Quem você atendeu aparece no Início, no Pós-venda. Toque, mande a mensagem (o cashback dela já vai junto).'],['Zerou a lista no dia = 1 bolinha','Dia trabalhado sem nenhuma cliente sua atrasada vale 1 bolinha. Folga não conta nem desconta.'],[`${por} bolinhas = raspadinha`,'Ou todos os dias que você trabalhou, quando a semana acabar. A guirlanda zera toda segunda.']],
      ganha:'Uma raspadinha por semana, com prêmio garantido.' };
  };
}
if(typeof chStatus === 'function'){
  const _chStatusGu = chStatus;
  chStatus = function chStatus(k, c){
    if(k !== 'guirlanda' || !guD()) return _chStatusGu(k, c);
    const g = guD(), w = g.atual, r = (g.raspar||[]).length;
    return { txt:`🎀 ${w.ok} de ${w.por} na semana`, dir: r ? 'raspadinha liberada!' : w.pend_hoje ? `faltam ${w.pend_hoje} hoje` : 'em dia ✔', pct: w.ok/w.por*100, n: r };
  };
}
if(typeof chAgora === 'function'){
  const _chAgoraGu = chAgora;
  chAgora = function chAgora(c, tem){
    const L = _chAgoraGu(c, tem), g = guD();
    if(!g || !tem('guirlanda')) return L;
    const cor = CH_COR.guirlanda[0], add = [];
    if((g.raspar||[]).length) add.push({k:'guirlanda', em:'🎟️', t:'A sua raspadinha do pós-venda chegou!', s:'Você encheu a guirlanda. Raspe e veja o prêmio.', b:'Raspar', pulsa:true, cor});
    if(g.atual.pend_hoje) add.push({k:'guirlanda', em:'💬', t:`Falta${g.atual.pend_hoje===1?'':'m'} ${g.atual.pend_hoje} pós-venda${g.atual.pend_hoje===1?'':'s'} hoje`, s:'Zere a sua lista e ganhe a bolinha do dia', b:'Ver', cor});
    return add.concat(L);
  };
}
if(typeof chTela === 'function'){
  const _chTelaGu = chTela;
  chTela = function chTela(c, subs){
    if(CP.sub !== 'guirlanda' || !subs.some(s=>s[0]==='guirlanda')) return _chTelaGu(c, subs);
    const titulo = `<div class="linha entre quebra" style="gap:8px;margin-bottom:10px"><h2 class="secao" style="margin:0">🎯 Campanha do mês</h2><button class="icone" title="Atualizar" onclick="cpRecarregar()"><i class="ti ti-refresh"></i></button></div>`;
    const nav = `<div class="ch-nav"><button class="volta" onclick="CP.sub='inicio';render()"><i class="ti ti-arrow-left"></i> Todos os jogos</button>${subs.map(([k,i,n])=>{ const st = chStatus(k, c); return `<button class="${k==='guirlanda'?'on':''}" onclick="${chIr(k)}"><i class="ti ${i}"></i>${n}${st.n?`<span class="contador">${st.n}</span>`:''}</button>`; }).join('')}</div>`;
    const info = chInfo('guirlanda', c), cor = CH_COR.guirlanda;
    const como = `<div class="ch-como" style="--cor:${cor[0]};--fundo:${cor[1]}"><h3>${info.em} ${info.nome}</h3><p>${esc(info.frase)}</p>
      <div class="ch-passos">${info.passos.map((p,i)=>`<div><i>${i+1}</i><b>${esc(p[0])}</b><span>${esc(p[1])}</span></div>`).join('')}</div>
      <div class="ch-ganha"><span>🎁</span><span>${esc(info.ganha)}</span></div></div>`;
    return titulo + nav + guTela(c) + como;
  };
}
if(typeof cpCartaoInicio === 'function'){
  const _cpIniGu = cpCartaoInicio;
  cpCartaoInicio = function cpCartaoInicio(){
    const h = _cpIniGu.apply(this, arguments), g = guD();
    if(!g || !(g.raspar||[]).length || (typeof mod45On === 'function' && S.tela === 'portal' && !mod45On('campanha'))) return h;
    const b = `<button class="rasp" onclick="S.portalTab='campanha';CP.sub='guirlanda';render()"><span class="ic">🎟️</span><span><b>Raspadinha do pós-venda!</b><small>você encheu a guirlanda · toque para raspar</small></span></button>`;
    return h && h.indexOf('<div class="cp-ini">') >= 0 ? h.replace('<div class="cp-ini">', '<div class="cp-ini">'+b) : `<div class="cp-ini">${b}</div>${h||''}`;
  };
}
