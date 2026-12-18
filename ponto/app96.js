/* ═══════════ Portal Equipe Las Vegas · v96 — Corrida da meta na tela inicial (18/12/2026) ═══════════
   Pedido da Madu: "deixar a página inicial do portal delas mais dinâmica" com a Corrida da meta da Arena.
   • No Início da vendedora entra o bloco "🏁 Corrida da meta" (o mesmo da Arena: foto de cada uma correndo
     até a bandeira, posição, valor do mês e quanto vendeu hoje). A própria vendedora aparece destacada.
   • Computador (≥ 1200 px): ocupa a largura toda, logo abaixo do "Boa tarde". Celular: logo abaixo da data.
   • Aparece mesmo com Arena e Metas desligadas em "O que a equipe vê".
   • Atualiza sozinha a cada 60 s enquanto o Início está aberto (pela ação leve "arena" do rapido.js) e
     só redesenha o bloco da corrida, sem mexer no resto da tela. Quem passou alguém desliza de posição.
   Nomes internos: CR96/cr96…. Para desligar: tirar a linha do app96 no app9.js. */
const CR96 = { prev:{}, pos:{}, timer:null, buscando:false, vistos:null };

function cr96Aqui(){ return S.tela==='portal' && S.portalTab==='inicio' && !!S.sess && !S.adm; }

function cr96HTML(){
  let A; try{ A = arenaCalc(); }catch(e){ return ''; }
  const M = A.M, eu = S.sess?.eid;
  if(!A.pessoas.length) return '';
  const lider = Math.max(1, A.pessoas[0]?.val||1);
  const lanes = A.pessoas.map((p,i)=>{
    const max = p.mt ? p.mt.hiper : lider;
    const pos = Math.min(100, p.val/max*100), prev = CR96.prev[p.c.id] ?? 0, corre = pos > prev + .3;
    const marca = (x, n) => p.mt && x ? `<i class="marca ${p.val>=x?'bat':''}" style="left:${Math.min(100,x/max*100)}%" data-n="${n}"></i>` : '';
    return `<div class="lane ${p.c.id===eu?'cr96-eu':''}" data-id="${esc(p.c.id)}" style="--cor:${esc(p.c.cor||'#F5B524')}">
      <div class="pos">${i+1}</div>
      <div class="trilha">${marca(p.mt?.meta,'meta')}${marca(p.mt?.super,'super')}<span class="bandeira">🏁</span>
        <div class="rastro" style="width:${prev}%" data-alvo="${pos}"></div>
        <div class="corredora ${corre?'corre':''}" style="left:${Math.max(3,prev)}%" data-alvo="${Math.max(3,Math.min(97,pos))}"><span class="fogo">🔥</span>${avatar(p.c,'',42).replace('lob-av','lob-av av')}</div></div>
      <div class="quem"><b>${esc(primeiroNome(p.c.nome))}${p.c.id===M.lider?' ⭐':''}${p.c.id===eu?' <small class="cr96-voce">(você)</small>':''}</b><span class="v">${brl(Math.round(p.val))}</span><small>${p.mt?Math.floor(p.pct)+'% da meta':'—'}${p.hoje?' · hoje '+brl(p.hoje):''}</small></div></div>`;
  }).join('');
  const meu = A.pessoas.findIndex(p=>p.c.id===eu);
  let frase = '';
  if(meu > 0){ const f = A.pessoas[meu-1]; frase = `🏃‍♀️ Faltam <b>${brl(Math.max(1, f.val - A.pessoas[meu].val + 1))}</b> para você passar a <b>${esc(primeiroNome(f.c.nome))}</b>`; }
  else if(meu === 0 && A.pessoas.length > 1){ const s = A.pessoas[1], dif = A.pessoas[0].val - s.val; frase = dif > 0 ? `👑 Você lidera! <b>${brl(dif)}</b> à frente da <b>${esc(primeiroNome(s.c.nome))}</b>` : `🤝 Empatada com a <b>${esc(primeiroNome(s.c.nome))}</b>, a próxima venda decide!`; }
  return `<div class="arena cr96"><div class="ar-bloco"><h3>🏁 Corrida da meta <span class="cr96-vivo"><span class="vivo"></span> ao vivo</span><small>quem chega primeiro na bandeira?</small></h3>
    ${frase?`<div class="cr96-frase">${frase}</div>`:''}
    <div class="corrida">${lanes}</div></div></div>`;
}

function cr96Animar(raiz){
  if(!raiz) return;
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    raiz.querySelectorAll('.lane').forEach(l=>{ const ra = l.querySelector('.rastro'), co = l.querySelector('.corredora'); ra.style.width = ra.dataset.alvo+'%'; co.style.left = co.dataset.alvo+'%'; CR96.prev[l.dataset.id] = Number(ra.dataset.alvo); });
  }));
  /* troca de posição desliza (FLIP) */
  const novas = {}; raiz.querySelectorAll('.lane').forEach(l=>{ novas[l.dataset.id] = l.getBoundingClientRect().top; });
  const mover = !(typeof semMov==='function' && semMov());
  if(mover) raiz.querySelectorAll('.lane').forEach(l=>{ const a = CR96.pos[l.dataset.id]; if(a==null) return; const dy = a - novas[l.dataset.id]; if(Math.abs(dy)<2) return; l.style.transition='none'; l.style.transform=`translateY(${dy}px)`; requestAnimationFrame(()=>requestAnimationFrame(()=>{ l.style.transition=''; l.style.transform=''; })); });
  CR96.pos = novas;
}
function cr96GuardarPos(){ document.querySelectorAll('.cr96 .lane').forEach(l=>{ CR96.pos[l.dataset.id] = l.getBoundingClientRect().top; }); }

function cr96Montar(){
  if(!cr96Aqui()) return;
  const w = document.querySelector('#app > .wrap') || document.querySelector('#app .wrap');
  if(!w || w.querySelector('.cr96-tudo')) return;
  const t = document.createElement('div'); t.innerHTML = cr96HTML() + din96HTML();
  const bloco = document.createElement('div'); bloco.className = 'cr96-tudo'; bloco.append(...t.childNodes);
  if(!bloco.children.length) return;
  const topo = w.querySelector(':scope > .ini49-topo');
  if(topo) topo.after(bloco);                                   /* computador: largura toda, abaixo do "Boa tarde" */
  else {
    const ola = w.querySelector(':scope > .ola'); if(!ola) return;
    const data = ola.nextElementSibling && ola.nextElementSibling.classList.contains('suave') ? ola.nextElementSibling : ola;
    const voltar = data.nextElementSibling && data.nextElementSibling.classList.contains('voltar') ? data.nextElementSibling : data;
    voltar.after(bloco);
  }
  cr96Animar(bloco); din96Animar(bloco);
  cr96Ligar();
}

/* atualiza só o bloco da corrida */
function cr96Repintar(){
  const velho = document.querySelector('.cr96'); if(!velho || !cr96Aqui()) return;
  cr96GuardarPos();
  const t = document.createElement('div'); t.innerHTML = cr96HTML(); const novo = t.firstElementChild; if(!novo) return;
  velho.replaceWith(novo); cr96Animar(novo);
  const dv = document.querySelector('.cr96-tudo > .din96'), t2 = document.createElement('div'); t2.innerHTML = din96HTML();
  if(dv && t2.firstElementChild){ t2.firstElementChild.classList.add('rep'); dv.replaceWith(t2.firstElementChild); din96Animar(document.querySelector('.cr96-tudo > .din96')); }
}
function cr96Ligar(){ if(!CR96.timer) CR96.timer = setInterval(cr96Buscar, 60000); }
async function cr96Buscar(){
  if(!cr96Aqui()){ clearInterval(CR96.timer); CR96.timer = null; return; }
  if(CR96.buscando || document.hidden || (typeof ARENA!=='undefined' && ARENA.buscando)) return;
  if(typeof modalAberto==='function' && modalAberto()) return;
  CR96.buscando = true;
  try{
    if(typeof RAP!=='undefined') RAP.naArena = true;            /* usa a ação leve "arena" (só vendas e metas) */
    let p; try{ p = api('dados', {eid:S.sess.eid, ...S.sess.cred}); } finally { if(typeof RAP!=='undefined') RAP.naArena = false; }
    const d = await p;
    if(d && d.ok!==false && S.sess && cr96Aqui()){ S.sess.dados = d; cr96Repintar(); }
  }catch(e){} finally{ CR96.buscando = false; }
}


/* ═════════════ v96b — o resto do Início dinâmico (ideias aprovadas pela Madu em 18/12) ═════════════
   1) Mural de conquistas: faixa correndo com as vendas de hoje da equipe (só quem vendeu e o valor, nunca o produto).
   2) Contagem regressiva: Natal → Ano Novo, fim do mês e o próximo evento da Agenda da equipe.
   3) Termômetro da loja: quanto a loja de hoje já vendeu contra a meta do dia (confete quando bate, 1 vez por dia).
   4) Missões de hoje: valor do dia da árvore, pós-venda zerado e checklist da loja, com barra que enche.
   5) Guirlanda da semana: as bolinhas de seg a sáb e a raspadinha piscando quando liberar.
   6) Aniversário da equipe + recado: evento da Agenda com "aniversário" no título mostra a foto da aniversariante;
      o aviso mais recente do Mural aparece como recado do dia.
   Tudo usa dados que o aparelho já tem (sem servidor novo). Cartão sem dado não aparece. */
const DIN96 = { relogio:null };
const din96Eq = () => { try{ return metasDe(mesDe(hojeISO())).equipe || []; }catch(e){ return S.sess?.dados?.equipe || []; } };
const din96Pessoa = id => din96Eq().find(c=>c.id===id) || null;
const din96Ir = tab => `S.portalTab='${tab}';render()`;
const din96Pode = k => typeof mod45On!=='function' || mod45On(k);

/* 1) Mural de conquistas */
function din96Conquistas(){
  let pv = []; try{ pv = pdvD().vendas.filter(v=>v.status!=='cancelada' && v.data===hojeISO()); }catch(e){}
  if(!pv.length) return '';
  pv = pv.slice().sort((a,b)=>String(b.criada_em||b.hora).localeCompare(String(a.criada_em||a.hora))).slice(0,12);
  const maior = Math.max(...pv.map(v=>v.total));
  const it = pv.map(v=>{ const c = din96Pessoa(v.colaboradora_id) || {nome:v.colaboradora||'Equipe', cor:'#F5B524'};
    const em = v.total===maior && pv.length>1 ? '🏆' : v.total>=300 ? '🔥' : v.qtd_itens>=3 ? '🛍️' : '✨';
    const txt = v.total===maior && pv.length>1 ? `fez a maior venda do dia: <b>${brl(v.total)}</b>` : v.total>=300 ? `fechou uma venda de <b>${brl(v.total)}</b>!` : v.qtd_itens>=3 ? `vendeu <b>${v.qtd_itens} peças</b> numa venda só` : `vendeu <b>${brl(v.total)}</b>`;
    return `<span class="din96-ci">${avatar(c,'',26).replace('lob-av','lob-av av')} ${em} <b>${esc(primeiroNome(c.nome))}</b> ${txt} <small>${esc(String(v.hora||'').slice(0,5))}${S.boot.lojas[v.loja]?' · '+esc(S.boot.lojas[v.loja].nome):''}</small></span>`; }).join('');
  const dur = Math.max(18, pv.length*6);
  return `<div class="din96-mural" title="Vendas de hoje da equipe"><span class="din96-mt"><span class="vivo"></span> Conquistas de hoje</span><div class="din96-trilho"><div class="din96-corre" style="animation-duration:${dur}s">${it}${it}</div></div></div>`;
}

/* 2) Contagem regressiva */
function din96Alvos(){
  const hoje = hojeISO(), ano = Number(hoje.slice(0,4)), L = [];
  const natal = `${ano}-12-25`;
  if(hoje < natal) L.push({t:'Natal', em:'🎄', ate:natal+'T00:00:00'});
  else L.push({t:'Ano Novo', em:'🥂', ate:`${ano+1}-01-01T00:00:00`});
  const ym = mesDe(hoje), ult = diasDoMes(ym).slice(-1)[0];
  let uteis = 0; try{ uteis = diasUteis(ym).filter(d=>d>=hoje).length; }catch(e){}
  L.push({t:'Fim do mês', em:'🏁', ate:ult+'T23:59:59', sub: uteis ? `${uteis} dia${uteis===1?'':'s'} de loja para bater a meta` : ''});
  const ev = (S.sess?.dados?.calendario?.eventos||[]).filter(e=>e.tipo!=='aviso' && e.data>hoje && !/anivers/i.test(e.titulo||'')).sort((a,b)=>a.data.localeCompare(b.data))[0];
  if(ev) L.push({t:ev.titulo, em:'📅', ate:ev.data+'T'+(/^\d\d:\d\d/.test(ev.hora||'')?ev.hora.slice(0,5):'00:00')+':00'});
  return L;
}
function din96Falta(ate){
  const ms = Math.max(0, new Date(ate).getTime() - agoraServidor().getTime());
  const d = Math.floor(ms/864e5), h = Math.floor(ms/36e5)%24, m = Math.floor(ms/6e4)%60, s = Math.floor(ms/1e3)%60;
  return {d,h,m,s};
}
const din96p2 = n => String(n).padStart(2,'0');
function din96Contagem(){
  const L = din96Alvos(), A = L[0], f = din96Falta(A.ate);
  const cx = (v, r, k) => `<div><b data-cd="${k}">${din96p2(v)}</b><small>${r}</small></div>`;
  return `<div class="din96-card din96-cd" data-ate="${A.ate}"><h4>${A.em} Contagem para o ${esc(A.t)}</h4>
    <div class="din96-rel">${cx(f.d,'dias','d')}${cx(f.h,'horas','h')}${cx(f.m,'min','m')}${cx(f.s,'seg','s')}</div>
    <div class="din96-cd-mais">${L.slice(1).map(x=>{ const g = din96Falta(x.ate); return `<span>${x.em} <b>${esc(x.t)}</b> em ${g.d?g.d+'d ':''}${g.h}h${x.sub?' · '+esc(x.sub):''}</span>`; }).join('')}</div></div>`;
}
function din96Tique(){
  const el = document.querySelector('.din96-cd'); if(!el){ clearInterval(DIN96.relogio); DIN96.relogio = null; return; }
  const f = din96Falta(el.dataset.ate);
  el.querySelectorAll('[data-cd]').forEach(b=>{ const v = din96p2(f[b.dataset.cd]); if(b.textContent!==v){ b.textContent = v; b.classList.remove('vira'); void b.offsetWidth; b.classList.add('vira'); } });
}

/* 3) Termômetro da loja */
function din96Termometro(){
  let M, loja; try{ M = metasDe(mesDe(hojeISO())); loja = lojaAtual(); }catch(e){ return ''; }
  const mt = M.m[loja], hoje = hojeISO(); if(!mt || !mt.meta || !S.boot.lojas[loja]) return '';
  const vendHoje = M.v.filter(v=>v.data===hoje && v.loja===loja).reduce((s,v)=>s+(Number(v.valor)||0),0);
  const antes = (M.porLoja[loja]||0) - vendHoje;
  let restam = 1; try{ restam = Math.max(1, diasUteis(mesDe(hoje)).filter(d=>d>=hoje).length); }catch(e){}
  const metaDia = Math.max(0, Math.round((mt.meta - antes)/restam));
  const pct = metaDia ? Math.min(100, vendHoje/metaDia*100) : 100, bateu = vendHoje >= metaDia;
  const chave = `din96-bateu-${loja}-${hoje}`;
  if(bateu && metaDia){ try{ if(!localStorage.getItem(chave)){ localStorage.setItem(chave,'1'); setTimeout(()=>{ try{ chuvaConfete(); toast('🎉 A Loja '+S.boot.lojas[loja].nome+' bateu a meta do dia!'); }catch(e){} }, 900); } }catch(e){} }
  return `<div class="din96-card din96-term ${bateu?'bateu':''}"><h4>🌡️ Loja ${esc(S.boot.lojas[loja].nome)} hoje</h4>
    <div class="din96-tm"><div class="tubo"><i style="height:0%" data-alvo="${pct}"></i></div><span class="bulbo"></span>
      <div class="din96-tm-tx"><b class="num">${brl(Math.round(vendHoje))}</b><small>de ${brl(metaDia)} · meta do dia</small>
      <span class="din96-sel">${metaDia ? (bateu ? '🎉 Meta do dia batida!' : `Faltam <b>${brl(metaDia - vendHoje)}</b>`) : '🎉 Meta do mês já garantida!'}</span></div></div></div>`;
}

/* 4) Missões de hoje */
function din96Missoes(){
  const c = typeof cpD==='function' ? cpD() : null, L = [];
  const a = typeof avD==='function' ? avD() : null;
  if(a && a.valor_dia){ const h = c.hoje||0; L.push({ok:h>=a.valor_dia, t: h>=a.valor_dia ? 'Bolinha da árvore garantida' : `Vender ${brl(a.valor_dia)} hoje`, s: h>=a.valor_dia ? `${brl(h)} vendidos 🎄` : `faltam ${brl(a.valor_dia-h)}`, ir:'pdv'}); }
  const g = typeof guD==='function' ? guD() : null;
  if(g && g.atual) L.push({ok:!g.atual.pend_hoje, t: g.atual.pend_hoje ? `Fazer ${g.atual.pend_hoje} pós-venda${g.atual.pend_hoje===1?'':'s'}` : 'Pós-venda em dia', s: g.atual.pend_hoje ? 'zere a lista e ganhe a bolinha' : 'bolinha da guirlanda ✔', ir:'inicio'});
  try{
    const d = S.sess.dados, hoje = hojeISO(), loja = lojaAtual();
    if(din96Pode('checklist') && typeof itensChecklist==='function'){ const it = itensChecklist(d.checklist?.itens||[], loja, hoje); if(it.length){ const ok = it.filter(i=>(d.checklist?.feitos||[]).some(f=>f.item_id===i.id && f.loja===loja)).length; L.push({ok:ok===it.length, t:`Checklist da loja ${ok}/${it.length}`, s: ok===it.length ? 'tudo feito 🎉' : 'toque para marcar', ir:'checklist'}); } }
  }catch(e){}
  if(!L.length) return '';
  const feitos = L.filter(x=>x.ok).length, pct = feitos/L.length*100;
  return `<div class="din96-card din96-mis ${feitos===L.length?'tudo':''}"><h4>🎯 Missões de hoje <span>${feitos}/${L.length}</span></h4>
    <div class="din96-barra"><i style="width:0%" data-alvo="${pct}"></i></div>
    ${L.map((x,i)=>`<button class="din96-mi ${x.ok?'ok':''}" style="--i:${i}" onclick="${x.ir==='inicio'?"typeof pv66Abrir==='function'&&pv66Abrir()":din96Ir(x.ir)}"><span class="ck">${x.ok?'✔':''}</span><span><b>${x.t}</b><small>${x.s}</small></span></button>`).join('')}</div>`;
}

/* 5) Guirlanda da semana */
function din96Guirlanda(){
  const g = typeof guD==='function' ? guD() : null; if(!g || !g.atual) return '';
  const w = g.atual, r = (g.raspar||[]).length, DIA = ['Seg','Ter','Qua','Qui','Sex','Sáb'];
  const bol = (w.dias||[]).map((x,i)=>`<div class="b ${x.st}" style="--i:${i}"><span>${x.st==='ok'?'🎀':x.st==='perdeu'?'✗':x.st==='hoje'?'⏳':x.st==='folga'?'—':''}</span><small>${DIA[i]||''}</small></div>`).join('');
  const ir = din96Pode('campanha') ? `onclick="S.portalTab='campanha';CP.sub='guirlanda';render()"` : '';
  return `<div class="din96-card din96-gu" ${ir}><h4>🎀 Guirlanda da semana <span>${w.ok}/${w.por}</span></h4>
    <div class="din96-bols">${bol}</div>
    ${r ? `<div class="din96-rasp">🎟️ <b>Raspadinha liberada!</b>${ir?' toque para raspar':''}</div>` : `<small class="din96-gu-s">${w.pend_hoje ? `Hoje: falta${w.pend_hoje===1?'':'m'} ${w.pend_hoje} pós-venda${w.pend_hoje===1?'':'s'}` : 'Pós-venda em dia hoje 👏'} · ${w.por} bolinhas = raspadinha</small>`}</div>`;
}

/* 6) Aniversário da equipe + recado do dia */
function din96Festa(){
  const d = S.sess?.dados, hoje = hojeISO(); if(!d) return '';
  const evs = (d.calendario?.eventos||[]).filter(e=>e.tipo!=='aviso' && /anivers/i.test(e.titulo||'') && e.data<=hoje && (e.data_fim||e.data)>=hoje);
  const sn = t => semAcento(String(t||'')).toLowerCase();
  const aniv = evs.map(e=>{ const t = sn(e.titulo); const c = din96Eq().find(x=>{ const pn = sn(primeiroNome(x.nome)); return pn.length>2 && new RegExp('\\b'+pn+'\\b').test(t); }); return {e, c}; });
  const rec = typeof avisosAtivos==='function' ? avisosAtivos(d.calendario, hoje, 3)[0] : null;
  if(!aniv.length && !rec) return '';
  const eu = S.sess.eid;
  const an = aniv.map(({e,c})=>`<div class="din96-aniv">${c?avatar(c,'',58).replace('lob-av','lob-av av'):'<span class="din96-bolo">🎂</span>'}<div><b>${c && c.id===eu ? 'Feliz aniversário, '+esc(primeiroNome(c.nome))+'! 🎉' : c ? 'Hoje é aniversário da '+esc(primeiroNome(c.nome))+'! 🎂' : esc(e.titulo)}</b><small>${c && c.id!==eu ? 'Manda um parabéns pra ela 💛' : 'A Las Vegas inteira deseja um dia lindo pra você 💛'}</small></div></div>`).join('');
  const rc = rec ? `<div class="din96-rec" onclick="${din96Ir('mural')}"><span class="q">💌</span><div><small>Recado da administração · ${ddmm(rec.data)}</small><b>${esc(rec.titulo)}</b>${rec.obs?`<p>${esc(String(rec.obs).slice(0,160))}${String(rec.obs).length>160?'…':''}</p>`:''}</div></div>` : '';
  if(aniv.some(x=>x.c && x.c.id===eu)){ const k = 'din96-aniv-'+hoje; try{ if(!localStorage.getItem(k)){ localStorage.setItem(k,'1'); setTimeout(()=>{ try{ chuvaConfete(); }catch(e){} }, 700); } }catch(e){} }
  return `<div class="din96-card din96-festa ${aniv.length?'tem-aniv':''}"><h4>${aniv.length?'🎉 Hoje tem festa':'💌 Recado do dia'}</h4>${an}${rc}</div>`;
}

function din96HTML(){
  const pedaco = f => { try{ return f() || ''; }catch(e){ console.warn('v96b', e); return ''; } };
  const cards = [din96Contagem, din96Termometro, din96Missoes, din96Guirlanda, din96Festa].map(pedaco).filter(Boolean);
  const mural = pedaco(din96Conquistas);
  if(!cards.length && !mural) return '';
  return `<div class="din96">${mural}${cards.length?`<div class="din96-grade">${cards.join('')}</div>`:''}</div>`;
}
function din96Animar(raiz){
  if(!raiz) return;
  requestAnimationFrame(()=>requestAnimationFrame(()=>{ raiz.querySelectorAll('[data-alvo]').forEach(el=>{ const v = el.dataset.alvo+'%'; if(el.closest('.tubo')) el.style.height = v; else el.style.width = v; }); }));
  if(!DIN96.relogio) DIN96.relogio = setInterval(din96Tique, 1000);
}

const _renderV96 = render;
render = function(){
  if(cr96Aqui()) cr96GuardarPos();
  const r = _renderV96.apply(this, arguments);
  Promise.resolve().then(()=>{ try{ cr96Montar(); }catch(e){ console.warn('v96', e); } });   /* depois de todos os retoques do Início (v49 etc.) */
  return r;
};

document.head.insertAdjacentHTML('beforeend', `<style id="cr96-css">
.cr96{margin:0 0 16px}
.cr96 .ar-bloco{animation:none}
.cr96 h3 .cr96-vivo{display:inline-flex;align-items:center;gap:6px;font-size:11.5px;font-weight:700;color:var(--creme3);margin-left:4px}
.cr96-frase{margin:-4px 0 12px;font-size:13.5px;color:var(--creme2)}
.cr96 .lane.cr96-eu .trilha{box-shadow:0 0 0 2px color-mix(in srgb,var(--cor) 70%,transparent),0 0 16px color-mix(in srgb,var(--cor) 35%,transparent)}
.cr96 .cr96-voce{display:inline;color:var(--ouro-escuro,var(--dourado));font-size:12px}
@media (min-width:1200px){ .ini49 .din96-grade{grid-template-columns:repeat(4,minmax(0,1fr))} .ini49 .din96-card:nth-child(4n+1):last-child{grid-column:1/-1} .ini49 .din96-card:nth-child(4n+2):last-child{grid-column:span 3} }
@media (max-width:640px){ .cr96 .ar-bloco{padding:14px} .cr96 .corrida{gap:10px} .cr96 .trilha{height:40px} .cr96 .corredora .av{width:36px;height:36px} }

.cr96-tudo{display:flex;flex-direction:column;gap:14px;margin:0 0 16px}
.cr96-tudo .cr96{margin:0}
.din96{display:contents}
.din96-mural{order:-1}
.din96-mural{display:flex;align-items:center;gap:10px;background:#1C1416;color:#fff;border-radius:16px;padding:8px 6px 8px 14px;overflow:hidden}
.din96-mt{flex:none;display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:800;color:#F5B524;text-transform:uppercase;letter-spacing:.04em}
.din96-trilho{flex:1;min-width:0;overflow:hidden;mask-image:linear-gradient(90deg,transparent,#000 4%,#000 96%,transparent)}
.din96-corre{display:inline-flex;gap:28px;white-space:nowrap;animation:din96Rola linear infinite;padding-left:8px}
.din96-mural:hover .din96-corre{animation-play-state:paused}
.din96-ci{display:inline-flex;align-items:center;gap:6px;font-size:13.5px}
.din96-ci b{color:#fff}.din96-ci small{opacity:.6;font-size:11.5px}
.din96-ci .av{width:26px;height:26px;font-size:10px;border:2px solid #F5B524}
@keyframes din96Rola{from{transform:translateX(0)}to{transform:translateX(-50%)}}
.din96.rep .din96-card,.din96.rep .din96-mi,.din96.rep .din96-bols .b{animation-name:none}
.din96-grade{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px}
.din96-card{background:#fff;border:1px solid var(--linha2,var(--linha));border-radius:20px;padding:14px 16px;min-width:0;animation:din96Sobe .5s var(--mola,ease) both;position:relative;overflow:hidden}
.din96-card:nth-child(2){animation-delay:.06s}.din96-card:nth-child(3){animation-delay:.12s}.din96-card:nth-child(4){animation-delay:.18s}.din96-card:nth-child(5){animation-delay:.24s}
@keyframes din96Sobe{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.din96-card h4{margin:0 0 10px;font-size:14.5px;font-weight:800;display:flex;align-items:center;gap:6px}
.din96-card h4 span{margin-left:auto;font-size:12.5px;background:var(--veludo2,#F7F4F5);border-radius:99px;padding:2px 9px}
.din96-cd{background:linear-gradient(135deg,#B30A17,#E3101F 55%,#F5B524);color:#fff;border:none}
.din96-cd h4{color:#fff}
.din96-rel{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.din96-rel div{background:rgba(0,0,0,.22);border-radius:12px;padding:6px 2px;text-align:center}
.din96-rel b{display:block;font-size:26px;font-weight:900;font-variant-numeric:tabular-nums;line-height:1.1}
.din96-rel b.vira{animation:din96Vira .35s ease}
@keyframes din96Vira{from{transform:translateY(-35%);opacity:.2}to{transform:none;opacity:1}}
.din96-rel small{font-size:10.5px;opacity:.85;text-transform:uppercase;letter-spacing:.05em}
.din96-cd-mais{display:flex;flex-direction:column;gap:3px;margin-top:9px;font-size:12px;opacity:.92}
.din96-tm{display:grid;grid-template-columns:26px 1fr;grid-template-rows:auto;gap:12px;align-items:end;position:relative}
.din96-tm .tubo{grid-row:1;width:18px;height:96px;margin:0 auto 14px;border-radius:9px;background:var(--veludo2,#F2ECEE);position:relative;overflow:hidden;border:2px solid #fff;box-shadow:0 0 0 1px var(--linha2,#eee)}
.din96-tm .tubo i{position:absolute;left:0;right:0;bottom:0;background:linear-gradient(0deg,#E3101F,#F5B524);transition:height 1.6s cubic-bezier(.2,.8,.2,1);border-radius:9px}
.din96-tm .bulbo{position:absolute;left:1px;bottom:0;width:24px;height:24px;border-radius:50%;background:#E3101F;box-shadow:0 0 0 3px #fff,0 0 0 4px var(--linha2,#eee)}
.din96-term.bateu .tubo i{background:linear-gradient(0deg,#1f9d5c,#3DDC97)}.din96-term.bateu .bulbo{background:#1f9d5c;animation:din96Pulsa 1.4s infinite}
.din96-tm-tx b{display:block;font-size:24px;font-weight:900}.din96-tm-tx small{display:block;color:var(--creme3);font-size:12px}
.din96-sel{display:inline-block;margin-top:8px;font-size:13px;background:#FFF3D6;border-radius:99px;padding:4px 10px}
.din96-sel b{display:inline;font-size:inherit;font-weight:900}
.din96-term.bateu .din96-sel{background:#E6F4EC;color:#145A3A;font-weight:800}
.din96-barra{height:9px;border-radius:9px;background:var(--veludo2,#F2ECEE);overflow:hidden;margin-bottom:8px}
.din96-barra i{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#E3101F,#F5B524);transition:width 1.4s cubic-bezier(.2,.8,.2,1)}
.din96-mis.tudo .din96-barra i{background:linear-gradient(90deg,#1f9d5c,#3DDC97)}
.din96-mi{display:flex;gap:10px;align-items:center;width:100%;text-align:left;background:none;border:0;border-radius:12px;padding:6px;font:inherit;cursor:pointer;animation:din96Sobe .4s calc(var(--i)*80ms + .2s) both;transition:background .15s}
.din96-mi:hover{background:var(--veludo2,#F7F4F5)}.din96-mi:active{transform:scale(.98)}
.din96-mi .ck{flex:none;width:24px;height:24px;border-radius:50%;border:2px solid var(--linha2,#ddd);display:grid;place-items:center;font-size:13px;font-weight:900;color:#fff}
.din96-mi.ok .ck{background:#1f9d5c;border-color:#1f9d5c;animation:din96Carimbo .45s cubic-bezier(.2,1.6,.4,1) both}
.din96-mi b{display:block;font-size:13.5px}.din96-mi small{color:var(--creme3);font-size:12px}
.din96-mi.ok b{text-decoration:line-through;text-decoration-color:rgba(31,157,92,.5)}
@keyframes din96Carimbo{from{transform:scale(0)}to{transform:scale(1)}}
.din96-gu{background:radial-gradient(ellipse at 50% 0%,#4a0d24,#1C1416 75%);color:#fff;border:none;cursor:pointer}
.din96-gu h4{color:#fff}.din96-gu h4 span{background:rgba(255,255,255,.14)}
.din96-bols{display:grid;grid-template-columns:repeat(6,1fr);gap:5px}
.din96-bols .b{text-align:center;animation:din96Sobe .4s calc(var(--i)*70ms + .15s) both}
.din96-bols .b span{display:grid;place-items:center;width:34px;height:34px;margin:0 auto 3px;border-radius:50%;background:rgba(255,255,255,.1);font-size:16px}
.din96-bols .b.ok span{background:radial-gradient(circle at 35% 30%,#ff6b77,#E3101F);box-shadow:0 0 14px rgba(245,181,36,.55);animation:din96Brilha 2.4s calc(var(--i)*.3s) infinite}
.din96-bols .b.hoje span{outline:2px dashed #F5B524}.din96-bols .b.perdeu span{opacity:.5}
.din96-bols .b small{font-size:10.5px;opacity:.75}
@keyframes din96Brilha{0%,100%{filter:brightness(1)}50%{filter:brightness(1.35)}}
.din96-gu-s{display:block;margin-top:8px;opacity:.8;font-size:12px}
.din96-rasp{margin-top:10px;background:#F5B524;color:#1C1416;border-radius:12px;padding:8px 10px;font-size:13px;animation:din96Pulsa 1.2s infinite}
@keyframes din96Pulsa{0%,100%{transform:scale(1)}50%{transform:scale(1.04)}}
.din96-festa.tem-aniv{background:linear-gradient(135deg,#FFF3D6,#fff 60%)}
.din96-aniv{display:flex;gap:12px;align-items:center;margin-bottom:8px}
.din96-aniv .av{width:58px;height:58px;font-size:18px;border:3px solid #F5B524;animation:din96Pulsa 1.8s infinite}
.din96-bolo{font-size:40px}
.din96-aniv b{display:block;font-size:15px}.din96-aniv small{color:var(--creme3)}
.din96-rec{display:flex;gap:10px;align-items:flex-start;cursor:pointer;border-radius:12px;padding:6px;margin:0 -6px}
.din96-rec:hover{background:var(--veludo2,#F7F4F5)}
.din96-rec .q{font-size:26px;animation:din96Balanca 2.4s infinite}
.din96-rec small{display:block;color:var(--creme3);font-size:11.5px}.din96-rec b{display:block;font-size:14px}
.din96-rec p{margin:3px 0 0;font-size:13px;color:var(--creme2);white-space:pre-line}
@keyframes din96Balanca{0%,100%{transform:rotate(0)}20%{transform:rotate(-10deg)}40%{transform:rotate(8deg)}60%{transform:rotate(0)}}
@media (max-width:640px){ .cr96 h3 small,.cr96 h3 .cr96-vivo{display:none} .din96-grade{grid-template-columns:1fr} .din96-rel b{font-size:22px} .din96-mt{display:none} }
@media (prefers-reduced-motion:reduce){ .din96 *, .din96{animation:none!important;transition:none!important} .din96-trilho{overflow-x:auto} }
</style>`);
