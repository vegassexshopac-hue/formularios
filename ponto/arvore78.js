/* ═══════════ Portal Equipe Las Vegas · v78 — ÁRVORE DA META VIVA (07/12/2026) ═══════════
   Pedido da Madu: "quero essa árvore mais viva, com movimentos, motion graphic onde der, e nas bolinhas a foto de cada uma".
   • Neve caindo, estrela cadente, estrela do topo girando e brilhando, pisca-pisca correndo nos galhos, festão dourado
     brilhando, a árvore "respira", presentes no pé que pulam de vez em quando.
   • Cada bolinha balança no fio, com a FOTO da vendedora dentro (foto do cadastro, v39) e um aro na cor dela;
     sem foto, fica a inicial. Bolinha nova cai do alto, quica e solta brilho.
   • v78c: o balão mostra quanto ela vendeu no dia e acende só as bolinhas dela (as outras apagam), com "N bolinhas · faltam X para a surpresa".
   • v78b: tocar na bolinha abre um balão em cima dela com a foto, o nome e o DIA ("terça-feira, 02/12"); some em 5 s ou no toque.
   • Legenda com a fotinho de cada uma; o número de bolinhas conta na primeira vez que abre.
   • Quem pediu menos movimento no aparelho (prefers-reduced-motion) vê tudo parado.
   Só substitui avArvore() do arvore.js (carregado logo depois dele no rapido.js). Para voltar: tirar a linha do arvore78.js no rapido.js. */
(function(){
  const css = `
.av-noite{isolation:isolate}
.av-neve{position:absolute;inset:0;pointer-events:none;z-index:0;overflow:hidden}
.av-neve i{position:absolute;top:-12px;border-radius:50%;background:#fff;opacity:.85;animation:avNeve linear infinite}
@keyframes avNeve{0%{transform:translate3d(0,-10px,0)}50%{transform:translate3d(14px,52vh,0)}100%{transform:translate3d(-6px,640px,0)}}
.av-cadente{position:absolute;top:8%;left:-20%;width:90px;height:2px;border-radius:2px;background:linear-gradient(90deg,transparent,#fff);opacity:0;z-index:0;transform:rotate(14deg);animation:avCadente 9s ease-in 2s infinite}
@keyframes avCadente{0%,86%{opacity:0;transform:translate(0,0) rotate(14deg)}88%{opacity:1}100%{opacity:0;transform:translate(560px,140px) rotate(14deg)}}
.av-noite svg{position:relative;z-index:1}
.av-arv{transform-box:fill-box;transform-origin:50% 100%;animation:avRespira 5s ease-in-out infinite}
@keyframes avRespira{50%{transform:scale(1.012) rotate(.25deg)}}
.av-luzinha{animation:avChase 1.6s steps(1) infinite}
@keyframes avChase{0%,49%{opacity:1}50%,100%{opacity:.18}}
.av-luzinha.g{filter:drop-shadow(0 0 3px currentColor)}
.av-festao{stroke-dasharray:3 5;animation:avFestao 2.2s linear infinite}
@keyframes avFestao{to{stroke-dashoffset:-32}}
.av-raios{transform-box:fill-box;transform-origin:center;animation:avGira 14s linear infinite}
@keyframes avGira{to{transform:rotate(360deg)}}
.av-estrela{transform-box:fill-box;transform-origin:center;animation:avEstrela 2.4s ease-in-out infinite}
@keyframes avEstrela{50%{transform:scale(1.14);filter:drop-shadow(0 0 7px #FFE08A)}}
.av-halo{transform-box:fill-box;transform-origin:center;animation:avHalo 2.4s ease-in-out infinite}
@keyframes avHalo{50%{transform:scale(1.35);opacity:.55}}
.av-brilho{transform-box:fill-box;transform-origin:center;animation:avBrilho 3.2s ease-in-out infinite;opacity:0}
@keyframes avBrilho{0%,70%,100%{opacity:0;transform:scale(.3)}80%{opacity:1;transform:scale(1)}}
.av-b2{cursor:pointer;animation:avBalanca2 var(--d,3s) ease-in-out var(--atraso,0s) infinite}
@keyframes avBalanca2{0%,100%{transform:rotate(-7deg)}50%{transform:rotate(7deg)}}
.av-b2 .av-cai{animation:avCai 1.1s cubic-bezier(.25,1.5,.45,1) both}
@keyframes avCai{0%{transform:translateY(-140px);opacity:0}30%{opacity:1}100%{transform:none}}
.av-b2:hover .av-bola2,.av-b2:focus .av-bola2{filter:brightness(1.12) drop-shadow(0 0 6px #FFE08A)}
.av-estouro{transform-box:fill-box;transform-origin:center;animation:avEstouro 1.2s ease-out .8s both;fill:none;stroke:#FFE08A;stroke-width:2.5}
@keyframes avEstouro{0%{transform:scale(.4);opacity:1}100%{transform:scale(2.6);opacity:0}}
.av-presente{transform-box:fill-box;transform-origin:50% 100%;animation:avPula 4s ease-in-out infinite}
@keyframes avPula{0%,84%,100%{transform:none}88%{transform:translateY(-7px) scaleY(1.04)}92%{transform:translateY(0) scaleY(.94)}96%{transform:translateY(-2px)}}
.av-cont b{display:inline-block}
.av-cont b.av-conta{animation:avConta .9s cubic-bezier(.2,1.6,.4,1)}
@keyframes avConta{0%{transform:scale(.4);opacity:0}100%{transform:none;opacity:1}}
.av-leg span{padding:3px 9px 3px 3px;border-radius:99px;background:rgba(255,255,255,.08);animation:cpSobe .45s var(--mola) both}
.av-leg .lob-av{flex:none}
.av-balao{position:absolute;z-index:3;transform:translate(-50%,calc(-100% - 14px));min-width:190px;max-width:260px;padding:10px 12px;border-radius:16px;background:#fff;color:#1C1416;box-shadow:0 14px 30px -10px rgba(0,0,0,.6);display:flex;gap:10px;align-items:center;animation:avBalao .35s cubic-bezier(.2,1.5,.4,1) both;pointer-events:auto}
.av-balao:after{content:'';position:absolute;left:50%;bottom:-7px;width:14px;height:14px;background:#fff;transform:translateX(-50%) rotate(45deg);border-radius:3px}
.av-balao.baixo{transform:translate(-50%,24px)}.av-balao.baixo:after{bottom:auto;top:-7px}
.av-balao .lob-av{flex:none}.av-balao b{display:block;font-size:15px}.av-balao small{display:block;font-size:12.5px;color:#6b5b5e;line-height:1.3}.av-balao .av-bdia{display:block;white-space:nowrap;font-weight:800;color:#E3101F;font-size:14.5px;line-height:1.25;padding:0;border:0;background:none;box-shadow:none}
.av-b2:focus{outline:none}
@keyframes avBalao{from{opacity:0;scale:.6}to{opacity:1;scale:1}}
.av-b2.sel .av-bola2{filter:drop-shadow(0 0 8px #FFE08A) brightness(1.15)}
.av-b2{transition:opacity .35s}.av-foco .av-b2:not(.mesma){opacity:.2}
.av-foco .av-b2.mesma .av-bola2{filter:drop-shadow(0 0 9px #FFE08A) brightness(1.18)}
.av-balao .av-bval{display:block;white-space:nowrap;font-weight:900;font-size:16px;color:#1C1416;margin-top:2px}
.av-balao .av-bcont{display:block;margin-top:6px;padding-top:6px;border-top:1px dashed #e6dcdc;font-size:12.5px;color:#6b5b5e}
@media(prefers-reduced-motion:reduce){.av-neve,.av-cadente{display:none}.av-arv,.av-luzinha,.av-festao,.av-raios,.av-estrela,.av-halo,.av-brilho,.av-b2,.av-b2 .av-cai,.av-estouro,.av-presente,.av-cont b.av-conta,.av-leg span{animation:none!important}.av-luzinha{opacity:1}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
})();

const AV78_LUZES = ['#E3101F', '#F5B524', '#FFFFFF', '#FF6FA8', '#7FB7FF', '#5BD49B'];
const av78Foto = p => { try{ const f = typeof fotoDe39 === 'function' ? fotoDe39({ id:p.id, nome:p.nome }) : ''; return f ? (typeof fotoUrl39 === 'function' ? fotoUrl39(f, 120) : f) : ''; }catch(e){ return ''; } };
const av78Rnd = n => { const x = Math.sin(n * 91.7 + 13.3) * 43758.5453; return x - Math.floor(x); };
/* quanto a vendedora vendeu no dia (soma das lojas, aba Vendas do mês que já vem com o portal) */
function av78Vendido(pid, dia){
  try{ const vs = (S.sess?.dados?.metas?.vendas) || (S.adm?.dados?.vendas) || [];
    return Math.round(vs.filter(v=>v.colaboradora_id===pid && String(v.data)===dia).reduce((t,v)=>t+(Number(v.valor)||0),0)*100)/100; }catch(e){ return 0; }
}
function av78Limpar(caixa){
  if(!caixa) return; clearTimeout(AVM.balao);
  caixa.querySelectorAll('.av-balao').forEach(e=>e.remove());
  caixa.querySelectorAll('.av-b2.sel,.av-b2.mesma').forEach(e=>e.classList.remove('sel','mesma'));
  caixa.querySelector('svg')?.classList.remove('av-foco');
}
const AV78_SEM = ['domingo','segunda-feira','terça-feira','quarta-feira','quinta-feira','sexta-feira','sábado'];
/* tocar na bolinha: balão em cima dela com a foto, o nome e o dia (dia da semana + data) */
function av78Toque(g, ev){
  try{
    ev && ev.stopPropagation();
    const caixa = g.closest('.av-noite'); if(!caixa) return;
    const velho = caixa.querySelector('.av-balao'), eraEssa = velho && velho.dataset.id === g.dataset.id;
    av78Limpar(caixa);
    if(eraEssa) return;
    const d = g.dataset.dia, dt = new Date(d + 'T12:00:00'), sem = AV78_SEM[dt.getDay()];
    const r = g.querySelector('.av-bola2').getBoundingClientRect(), rc = caixa.getBoundingClientRect();
    const x = Math.min(rc.width - 95, Math.max(95, r.left + r.width/2 - rc.left)), topo = r.top - rc.top, baixo = topo < 110;
    const b = document.createElement('div'); b.className = 'av-balao' + (baixo ? ' baixo' : ''); b.dataset.id = g.dataset.id;
    b.style.left = x + 'px'; b.style.top = (baixo ? r.bottom - rc.top : topo) + 'px';
    const pid = g.dataset.pid, nome = g.dataset.nome, val = av78Vendido(pid, d);
    const mesmas = [...caixa.querySelectorAll('.av-b2')].filter(x=>x.dataset.pid === pid), n = mesmas.length, por = AVM.por || 4, falta = por - (n % por);
    const svg = caixa.querySelector('svg'); svg && svg.classList.add('av-foco'); mesmas.forEach(x=>x.classList.add('mesma'));
    b.innerHTML = (typeof avatar === 'function' ? avatar({id:pid, nome, cor:g.dataset.cor}, '', 42) : '') +
      `<div><b>${esc(nome)}</b><span class="av-bdia">${sem.charAt(0).toUpperCase()+sem.slice(1)}, ${cpDia(d)}</span>${val ? `<span class="av-bval">vendeu ${brl2(val)}</span>` : '<small>Bateu o valor do dia 🎄</small>'}<span class="av-bcont">🎄 ${n} bolinha${n===1?'':'s'} no mês · faltam ${falta} para a próxima surpresa</span></div>`;
    b.onclick = () => av78Limpar(caixa);
    caixa.appendChild(b); g.classList.add('sel');
    clearTimeout(AVM.balao); AVM.balao = setTimeout(()=>av78Limpar(caixa), 7000);
  }catch(e){}
}

avArvore = function(a){
  const eqp = (a.equipe||[]).map((p,i)=>({...p, cor:avCor(p,i), foto:av78Foto(p)}));
  const bolas = []; eqp.forEach(p=>(p.dias||[]).forEach(d=>bolas.push({d, p, id:p.id+'|'+d})));
  bolas.sort((x,y)=>x.d.localeCompare(y.d) || String(x.p.id).localeCompare(String(y.p.id)));
  const primeira = AVM.vistos === null; AVM.vistos = AVM.vistos || new Set(); AVM.por = a.por || 4;
  const camada = (t,b,w) => `<polygon points="200,${t} ${200+w},${b} ${200-w},${b}" fill="url(#av-pinho)" stroke="#1f6b47" stroke-width="2" stroke-linejoin="round"/>`;
  // pisca-pisca: um fio em curva em cada andar, com luzinhas que acendem em sequência
  const fios = [[64,150,58,18],[140,262,96,24],[236,372,140,30]];
  let luzes = '', festao = '', k = 0;
  fios.forEach(([y0,y1,w,cai],f)=>{
    const ya = y0 + (y1-y0)*.55, x0 = 200 - w*.92, x1 = 200 + w*.92, cy = ya + cai;
    festao += `<path d="M${x0},${ya} Q200,${cy} ${x1},${ya}" fill="none" stroke="#C9A227" stroke-width="2.2" stroke-linecap="round" class="av-festao" opacity=".9"/>`;
    const n = 7 + f*2;
    for(let i=0;i<=n;i++){ const t = i/n, x = (1-t)*(1-t)*x0 + 2*(1-t)*t*200 + t*t*x1, y = (1-t)*(1-t)*ya + 2*(1-t)*t*cy + t*t*ya;
      const cor = AV78_LUZES[k % AV78_LUZES.length]; k++;
      luzes += `<circle class="av-luzinha g" style="color:${cor};animation-delay:${((i+f)%4)*.4}s" cx="${x.toFixed(1)}" cy="${(y+3).toFixed(1)}" r="2.8" fill="${cor}"/>`; }
  });
  let s = `<defs><linearGradient id="av-pinho" x1="0" x2="1"><stop offset="0" stop-color="#0b3322"/><stop offset=".55" stop-color="#16603e"/><stop offset="1" stop-color="#0d3d28"/></linearGradient>
    <radialGradient id="av-luz"><stop offset="0" stop-color="#F5B524" stop-opacity=".8"/><stop offset="1" stop-color="#F5B524" stop-opacity="0"/></radialGradient>
    <radialGradient id="av-brilho-bola" cx=".35" cy=".3" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".35" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></radialGradient></defs>
    <ellipse cx="200" cy="432" rx="160" ry="12" fill="rgba(0,0,0,.45)"/>
    <g class="av-arv"><rect x="182" y="384" width="36" height="44" rx="4" fill="#4a2a1a"/><rect x="182" y="384" width="12" height="44" fill="#5e3622"/>
    ${camada(44,172,82)}${camada(112,284,128)}${camada(204,396,178)}${festao}${luzes}`;
  s += AV_VAGAS.map((v,i)=>`<circle class="av-brilho" style="animation-delay:${(av78Rnd(i)*3.2).toFixed(2)}s" cx="${v.x.toFixed(1)}" cy="${v.y}" r="2.2" fill="#FFE08A"/>`).join('');
  bolas.slice(0, AV_VAGAS.length).forEach((b,i)=>{
    const v = AV_VAGAS[i], x = +v.x.toFixed(1), y = v.y, novo = !primeira && !AVM.vistos.has(b.id), R = bolas.length <= 30 ? 15 : 12.5, topo = y - R - 7;
    const nome = esc(b.p.nome), dia = cpDia(b.d), clip = 'avc' + i;
    const miolo = b.p.foto
      ? `<clipPath id="${clip}"><circle cx="${x}" cy="${y}" r="${R-2.4}"/></clipPath><circle cx="${x}" cy="${y}" r="${R-2.4}" fill="${b.p.cor}"/><image href="${esc(b.p.foto)}" x="${x-R}" y="${y-R}" width="${2*R}" height="${2*R}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${clip})"/>`
      : `<circle cx="${x}" cy="${y}" r="${R-2.4}" fill="${b.p.cor}"/><text x="${x}" y="${y+4.5}" text-anchor="middle" font-size="12" font-weight="900" fill="${avTinta(b.p.cor)}">${esc(String(b.p.nome||'?').charAt(0))}</text>`;
    s += `<g class="av-b2" tabindex="0" role="button" aria-label="${nome} · ${dia}" style="transform-origin:${x}px ${topo}px;--d:${(2.6+av78Rnd(i+7)*1.4).toFixed(2)}s;--atraso:-${(av78Rnd(i+3)*3).toFixed(2)}s"
        data-id="${esc(b.id)}" data-pid="${esc(b.p.id)}" data-nome="${nome}" data-cor="${esc(b.p.cor)}" data-dia="${esc(b.d)}" onclick="av78Toque(this,event)" onkeydown="if(event.key==='Enter')av78Toque(this,event)"><title>${nome} · ${dia}</title>
      <g class="${novo?'av-cai':''}"><line x1="${x}" y1="${topo}" x2="${x}" y2="${y-R+1}" stroke="#C9A227" stroke-width="1.2"/><rect x="${x-3.5}" y="${y-R-4}" width="7" height="5" rx="1.2" fill="#C9A227"/>
      <g class="av-bola2"><circle cx="${x}" cy="${y}" r="${R}" fill="${b.p.cor}" stroke="rgba(0,0,0,.35)"/>${miolo}<circle cx="${x}" cy="${y}" r="${R-2.4}" fill="url(#av-brilho-bola)" pointer-events="none"/></g>
      ${novo?`<circle class="av-estouro" cx="${x}" cy="${y}" r="${R}"/>`:''}</g></g>`;
  });
  s += `</g>`;
  // presentes no pé da árvore
  const presente = (x, w, h, cor, fita, atraso) => `<g class="av-presente" style="animation-delay:${atraso}s"><rect x="${x}" y="${428-h}" width="${w}" height="${h}" rx="3" fill="${cor}"/><rect x="${x+w/2-3}" y="${428-h}" width="6" height="${h}" fill="${fita}"/><rect x="${x}" y="${428-h+h*.32}" width="${w}" height="5" fill="${fita}"/><path d="M${x+w/2},${428-h} q-9,-9 -12,-1 q3,5 12,1 q9,-9 12,-1 q-3,5 -12,1" fill="none" stroke="${fita}" stroke-width="2.4"/></g>`;
  s += presente(108, 34, 26, '#E3101F', '#F5B524', 0) + presente(256, 28, 22, '#F5B524', '#E3101F', 1.3) + presente(292, 24, 30, '#7B3FB5', '#FFE08A', 2.6);
  bolas.forEach(b=>AVM.vistos.add(b.id));
  const estrela = [...Array(10)].map((_,i)=>{ const t = -Math.PI/2 + i*Math.PI/5, r = i%2 ? 7.5 : 18; return (200+r*Math.cos(t)).toFixed(1)+','+(34+r*Math.sin(t)).toFixed(1); }).join(' ');
  const raios = [...Array(12)].map((_,i)=>{ const t = i*Math.PI/6, r1 = 22, r2 = i%2 ? 34 : 44; return `<line x1="${(200+r1*Math.cos(t)).toFixed(1)}" y1="${(34+r1*Math.sin(t)).toFixed(1)}" x2="${(200+r2*Math.cos(t)).toFixed(1)}" y2="${(34+r2*Math.sin(t)).toFixed(1)}" stroke="#FFE08A" stroke-width="${i%2?1.2:2}" stroke-linecap="round" opacity=".7"/>`; }).join('');
  s += `<circle class="av-halo" cx="200" cy="34" r="34" fill="url(#av-luz)"/><g class="av-raios">${raios}</g><polygon class="av-estrela" points="${estrela}" fill="#F5B524" stroke="#fff" stroke-width="1.5"/>`;
  let neve = ''; for(let i=0;i<26;i++){ const t = 2.5 + av78Rnd(i)*3.2; neve += `<i style="left:${(av78Rnd(i+40)*100).toFixed(1)}%;width:${t.toFixed(1)}px;height:${t.toFixed(1)}px;animation-duration:${(7+av78Rnd(i+80)*7).toFixed(1)}s;animation-delay:-${(av78Rnd(i+120)*12).toFixed(1)}s;opacity:${(.35+av78Rnd(i+9)*.55).toFixed(2)}"></i>`; }
  const leg = eqp.map((p,i)=>`<span style="animation-delay:${i*70}ms">${typeof avatar==='function' ? avatar({id:p.id, nome:p.nome, cor:p.cor}, '', 24) : `<i class="av-pt" style="background:${p.cor}"></i>`}${esc(p.nome)} · ${(p.dias||[]).length}</span>`).join('');
  return `<div class="av-noite"><div class="av-neve">${neve}</div><span class="av-cadente"></span>
    <svg viewBox="0 0 400 450" role="img" aria-label="Árvore de Natal da equipe com ${bolas.length} bolinhas">${s}</svg>
    <div class="av-cont"><span>Bolinhas na árvore da equipe</span><b class="${primeira?'av-conta':''}">${bolas.length}</b></div><div class="av-leg">${leg}</div></div>`;
};
