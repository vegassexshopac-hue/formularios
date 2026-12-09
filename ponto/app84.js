/* ═══════════ Portal Equipe Las Vegas · v84 — Aba "Já contados" completa e pesquisável ═══════════
   Pedido da Madu (09/12/2026): "quero mais completo, quero saber quais os que a gente já fez, algo mais pesquisável"
   (mandou a lista de produtos da Nuvemshop como referência).
   • Terceira aba na contagem: Últimas leituras | ✅ Já contados (N) | O que falta (N).
   • Barra de busca (nome, código ou categoria) + filtros: categoria, quem contou, situação (com peças · 0 · não tem · corrigidos)
     + ordenar (mais recente, mais antigo, nome, mais peças, menos peças) + "N produtos · X peças".
   • Tabela no computador / cartões no celular: foto, nome, código, categoria, contado, quem contou (quanto cada uma),
     última leitura (há X min) e ✏️ Corrigir (usa o mesmo corrigir da v82). Baixar planilha (CSV) do que está filtrado.
   • Quem/quando vêm do servidor novo (CONTAGEM84.gs, op contagemLista); sem ele mostra só o total.
   • Só o CONTADO — nunca o saldo do sistema (contagem às cegas).
   Substitui o bloco "Já contados" da v82 embaixo de Últimas leituras (lá fica só um atalho).
   Para tirar: remover a linha do app84 no app9.js. */
(function(){
  if(typeof estContar !== 'function' || !window.CF81) return;
  window.CF84 = {id:null, lista:null, carregando:false, velho:false, t:0, sig:'', q:'', cat:'', quem:'', sit:'', ord:'ordem', mais:0, loc:{}, vistos:{}, ir:null};
  const PAG = 50;
  const meuNome = () => S.adm ? 'Administração' : (S.sess?.dados?.colaboradora?.nome || 'Você');
  const pn = n => typeof primeiroNome==='function' ? primeiroNome(n||'') : String(n||'').split(' ')[0];
  const dois = n => String(n).padStart(2,'0');
  const agoraIso = () => { const d = new Date(); return `${d.getFullYear()}-${dois(d.getMonth()+1)}-${dois(d.getDate())} ${dois(d.getHours())}:${dois(d.getMinutes())}:${dois(d.getSeconds())}`; };
  const garantir = () => { if(CNT && CF84.id !== CNT.id) Object.assign(CF84, {id:CNT.id, lista:null, velho:false, t:0, sig:'', q:'', cat:'', quem:'', sit:'', ord:'ordem', mais:0, loc:{}, vistos:{}, ir:null}); };
  function rel(s){
    if(!s) return '—';
    const d = new Date(String(s).replace(' ', 'T')); if(isNaN(d)) return esc(s);
    const min = Math.round((Date.now() - d.getTime())/60000);
    if(min < 1) return 'agora'; if(min < 60) return `há ${min} min`;
    const hoje = new Date(); if(d.toDateString()===hoje.toDateString()) return `hoje ${dois(d.getHours())}:${dois(d.getMinutes())}`;
    return `${dois(d.getDate())}/${dois(d.getMonth()+1)} ${dois(d.getHours())}:${dois(d.getMinutes())}`;
  }

  window.cf84Carregar = async function(){
    garantir(); if(!CNT || CF84.carregando) return;
    CF84.carregando = true; const id = CNT.id;
    try{ const r = await estApi('contagemLista', {id});
      if(!CNT || CNT.id!==id) return;
      if(r && Array.isArray(r.lista)){ const m = {}; r.lista.forEach(x=>{ m[x.produto_id] = x; }); CF84.lista = m; CF84.velho = false; }
      else CF84.velho = true;
    }catch(e){ if(!erroRede(e)) CF84.velho = true; }
    finally{ CF84.carregando = false; CF84.t = Date.now(); if(CNT && CF81.aba==='contados' && document.getElementById('cnt-q')){ if(document.querySelector('#cf84-q:focus, #cf82-n:focus, #cnt80-n:focus, .cf84 select:focus')) cf84Pintar(); else render(); } }
  };

  /* junta: total (servidor + fila do aparelho) com quem/quando (lista do servidor + o que ainda está na fila) */
  function linhas(){
    const tot = {}; Object.keys(CNT.totais||{}).forEach(k=>{ tot[k] = +CNT.totais[k]||0; });
    const eu = meuNome(), pend = {};
    CNT.fila.forEach(l=>{ tot[l.produto_id] = (tot[l.produto_id]||0) + (+l.delta||0); pend[l.produto_id] = (pend[l.produto_id]||0) + (+l.delta||0);
      if(!CF84.vistos[l.uid]){ CF84.vistos[l.uid] = 1; CF84.loc[l.produto_id] = agoraIso(); } });
    return Object.keys(tot).map(pid=>{
      const p = estProd(pid) || {id:pid, nome:'Produto removido do catálogo ('+pid+')', categoria:''};
      const s = CF84.lista && CF84.lista[pid] || null, pessoas = Object.assign({}, s ? s.pessoas : {});
      if(pend[pid]) pessoas[eu] = Math.round(((pessoas[eu]||0) + pend[pid])*1000)/1000;
      let ultima = s ? s.ultima : '', ultimo = s ? s.ultimo_por : '', primeira = s && s.primeira || CF84.loc[pid] || '';
      if(CF84.loc[pid] && CF84.loc[pid] > (ultima||'')){ ultima = CF84.loc[pid]; ultimo = eu; }
      return {p, total: Math.round(tot[pid]*1000)/1000, pessoas, ultima, ultimo, primeira, leituras: (()=>{ const nf = CNT.fila.filter(l=>l.produto_id===pid).length; return s ? s.leituras + nf : (CF84.lista ? nf || null : null); })(), ajustes: s ? s.ajustes : 0, cat: String(p.categoria||'').trim() || 'Sem categoria'};
    });
  }
  function filtrar(L){
    const q = semAcento(CF84.q.trim()), ws = q ? q.split(/\s+/) : [];
    let R = L.filter(r=>{
      if(ws.length){ const t = semAcento(`${r.p.nome} ${r.p.codigo||''} ${r.p.sku||''} ${r.cat}`); if(!ws.every(w=>t.includes(w))) return false; }
      if(CF84.cat && r.cat!==CF84.cat) return false;
      if(CF84.quem && !(CF84.quem in r.pessoas)) return false;
      if(CF84.sit==='pecas' && !(r.total>0)) return false;
      if(CF84.sit==='zero' && r.total>0) return false;
      if(CF84.sit==='ajuste' && !(r.ajustes>0 || Object.values(r.pessoas).some(v=>v<0))) return false;
      return true; });
    const nome = (a,b)=>a.p.nome.localeCompare(b.p.nome);
    const o = {ordem:(a,b)=>String(a.primeira||'9').localeCompare(String(b.primeira||'9'))||nome(a,b), recente:(a,b)=>String(b.ultima).localeCompare(String(a.ultima))||nome(a,b), antigo:(a,b)=>String(a.ultima||'9').localeCompare(String(b.ultima||'9'))||nome(a,b),
               nome, mais:(a,b)=>b.total-a.total||nome(a,b), menos:(a,b)=>a.total-b.total||nome(a,b)}[CF84.ord] || nome;
    return R.sort(o);
  }
  const chipsPessoas = ps => { let k = Object.keys(ps).filter(n=>ps[n]!==0); if(!k.length) k = Object.keys(ps); return k.length ? k.sort((a,b)=>ps[b]-ps[a]).map(n=>`<span class="cf84-pes ${n===meuNome()?'eu':''}">${esc(pn(n))} <b>${estFmt(ps[n])}</b></span>`).join('') : '<span class="suave">—</span>'; };
  /* posição de cada produto na ordem do bipe (1º → último), contando todos (sem filtro) */
  function posicoes(L){ const o = {}; L.slice().sort((a,b)=>String(a.primeira||'9').localeCompare(String(b.primeira||'9'))||a.p.nome.localeCompare(b.p.nome)).forEach((r,i)=>{ o[r.p.id] = i+1; }); return o; }
  function ultimoBipado(L){ let u = null; L.forEach(r=>{ if(r.ultima && (!u || String(r.ultima) > String(u.ultima))) u = r; }); return u; }
  window.cf84IrUltimo = function(){
    const L = linhas(), u = ultimoBipado(L); if(!u) return;
    Object.assign(CF84, {q:'', cat:'', quem:'', sit:''});
    const R = filtrar(L), i = R.findIndex(r=>r.p.id===u.p.id); CF84.mais = Math.max(0, Math.ceil((i+1 - PAG)/PAG)*PAG);
    render(); setTimeout(()=>{ const el = document.getElementById('cf84-l-'+u.p.id); if(el){ el.scrollIntoView({behavior:'smooth', block:'center'}); el.classList.add('pisca'); setTimeout(()=>el.classList.remove('pisca'), 2400); } }, 60);
  };
  function corpo(){
    const L = linhas(), R = filtrar(L), n = PAG + CF84.mais, pecas = R.reduce((s,r)=>s+Math.max(0,r.total),0);
    const filtrado = R.length !== L.length, pos = posicoes(L), ult = ultimoBipado(L);
    let h = ult ? `<div class="cf84-parou"><span class="pin">📍</span><div class="cresce"><small>Você parou aqui · último bipado ${rel(ult.ultima)}${ult.ultimo?` por ${esc(pn(ult.ultimo))}`:''}</small><b>#${pos[ult.p.id]||''} ${esc(ult.p.nome)}</b></div><button class="cf84-b" onclick="cf84IrUltimo()"><i class="ti ti-arrow-down"></i> Ver na lista</button></div>` : '';
    h += `<div class="cf84-conta"><b>${R.length}</b> ${R.length===1?'produto':'produtos'} · <b>${estFmt(pecas)}</b> peças${filtrado?` <span class="suave">(de ${L.length})</span> <button class="cf84-limpa" onclick="cf84Limpar()">✕ limpar filtros</button>`:''}</div>`;
    if(!R.length) return h + `<div class="cf84-vazio">${L.length ? 'Nenhum produto contado com esses filtros.' : 'Nada contado ainda. Bipe o primeiro produto!'}</div>`;
    h += `<div class="cf84-tab"><div class="cf84-cab"><span>Produto</span><span>Contado</span><span>Quem contou</span><span>Última leitura</span><span></span></div>`;
    h += R.slice(0, n).map(r=>{ const ed = window.CF82 && CF82.edit===r.p.id;
      return `<div class="cf84-lin ${ed?'ed':''} ${ult && ult.p.id===r.p.id?'ult':''}" id="cf84-l-${esc(r.p.id)}">
        <div class="cf84-prod">${CF84.ord==='ordem' && pos[r.p.id] ? `<span class="cf84-pos">#${pos[r.p.id]}</span>` : ''}${pIco(r.p,44)}<div class="cresce"><b>${esc(r.p.nome)}</b><small>${esc(r.p.codigo||r.p.sku||'sem código')}</small><span class="cf84-cat">${esc(r.cat)}</span></div></div>
        <div class="cf84-tot" data-r="Contado">${r.total>0?`<b>${estFmt(r.total)}</b>`:'<span class="cf84-zero">0 · não tem</span>'}</div>
        <div class="cf84-quem" data-r="Quem contou">${chipsPessoas(r.pessoas)}</div>
        <div class="cf84-qdo" data-r="Última leitura">${rel(r.ultima)}${r.ultimo?`<small>por ${esc(pn(r.ultimo))}</small>`:''}${r.leituras?`<small>${r.leituras} leitura${r.leituras>1?'s':''}${r.ajustes?` · ${r.ajustes} correção${r.ajustes>1?'ões':''}`:''}</small>`:''}</div>
        <div class="cf84-ac">${ed
          ? `<div class="cf82-ed"><span>Total certo:</span><input id="cf82-n" class="cnt80-n" inputmode="numeric" autocomplete="off" value="${esc(CF82.val)}" onfocus="this.select()" oninput="CF82.val=this.value" onkeydown="cf82Tecla(event)"><button class="btn ouro" onclick="cf82Salvar()">OK</button><button class="btn p" onclick="cf82Cancelar()">✕</button></div>`
          : `<button class="cf84-b" onclick="cf82Editar('${r.p.id}')"><i class="ti ti-pencil"></i> Corrigir</button>`}</div>
      </div>`; }).join('') + `</div>`;
    if(R.length > n) h += `<button class="btn p" style="width:100%;margin-top:8px" onclick="CF84.mais+=${PAG};cf84Pintar()">Mostrar mais (${R.length-n})</button>`;
    return h;
  }
  function painel(){
    const L = linhas(), cats = [...new Set(L.map(r=>r.cat))].sort(), quem = [...new Set(L.flatMap(r=>Object.keys(r.pessoas)))].sort();
    const opt = (v, t, sel) => `<option value="${esc(v)}" ${v===sel?'selected':''}>${esc(t)}</option>`;
    const sit = [['', 'Todos'], ['pecas', 'Com peças'], ['zero', '0 · não tem'], ['ajuste', 'Corrigidos']];
    return `<div class="cf84">
      ${CF84.velho && estAdmin() ? `<div class="nota" style="font-size:12.5px;margin:0 0 10px"><i class="ti ti-info-circle"></i><div>Para ver <b>quem contou e quando</b>, falta o servidor novo (CONTAGEM84). Por enquanto mostra só o total.</div></div>` : ''}
      <div class="cf84-barra"><div class="cf84-busca"><i class="ti ti-search"></i><input id="cf84-q" placeholder="Buscar por nome, código ou categoria…" autocomplete="off" value="${esc(CF84.q)}" oninput="CF84.q=this.value;CF84.mais=0;cf84Pintar()"></div>
        <button class="cf84-b" onclick="cf84Baixar()" title="Baixar o que está na lista (planilha)"><i class="ti ti-download"></i> Baixar planilha</button></div>
      <div class="cf84-filtros">
        <label><span>Categoria</span><select onchange="CF84.cat=this.value;CF84.mais=0;cf84Pintar()">${opt('', 'Todas', CF84.cat)}${cats.map(c=>opt(c, c, CF84.cat)).join('')}</select></label>
        ${quem.length && !CF84.velho ? `<label><span>Quem contou</span><select onchange="CF84.quem=this.value;CF84.mais=0;cf84Pintar()">${opt('', 'Todas', CF84.quem)}${quem.map(n=>opt(n, n, CF84.quem)).join('')}</select></label>` : ''}
        <label><span>Ordenar</span><select onchange="CF84.ord=this.value;cf84Pintar()">${[['ordem','Ordem do bipe (1º → último)'],['recente','Último bipado primeiro'],['antigo','Bipado há mais tempo'],['nome','Nome A–Z'],['mais','Mais peças'],['menos','Menos peças']].map(([v,t])=>opt(v, t, CF84.ord)).join('')}</select></label>
        <div class="cf84-sit">${sit.map(([v,t])=>`<button class="${CF84.sit===v?'on':''}" onclick="CF84.sit='${v}';CF84.mais=0;render()">${t}</button>`).join('')}</div>
      </div>
      <div id="cf84-corpo">${corpo()}</div>
    </div>`;
  }
  window.cf84Pintar = function(){ const el = document.getElementById('cf84-corpo'); if(el) el.innerHTML = corpo(); };
  window.cf84Limpar = function(){ Object.assign(CF84, {q:'', cat:'', quem:'', sit:'', mais:0}); render(); };
  window.cf84Baixar = function(){
    const R = filtrar(linhas()), c = ['Produto','Código','Categoria','Contado','Quem contou','Leituras','Última leitura','Último a contar'];
    const csv = s => `"${String(s==null?'':s).replace(/"/g,'""')}"`;
    const linhasCsv = R.map(r=>[r.p.nome, r.p.codigo||r.p.sku||'', r.cat, String(r.total).replace('.', ','), Object.keys(r.pessoas).filter(n=>r.pessoas[n]!==0).map(n=>`${n}: ${r.pessoas[n]}`).join(' | '), r.leituras==null?'':r.leituras, r.ultima||'', r.ultimo||''].map(csv).join(';'));
    const blob = new Blob(['﻿' + [c.map(csv).join(';'), ...linhasCsv].join('\r\n')], {type:'text/csv;charset=utf-8'});
    const a = document.createElement('a'), nm = (estD().contagens||[]).find(x=>x.id===CNT.id)?.nome || 'contagem';
    a.href = URL.createObjectURL(blob); a.download = `Ja contados - ${nm.replace(/[^\p{L}\p{N} ._-]/gu, '')}.csv`; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    toast(`Planilha com ${R.length} produto(s) baixada`);
  };

  /* corrigir (v82) termina com render(): a lista volta atualizada */
  const _contar = estContar;
  estContar = function estContar(){
    if(!CNT) return _contar();
    garantir();
    const modo = CF81.aba, cont = modo==='contados', todas = CNT.ult;
    if(cont){ const k = CNT.ult.findIndex(u=>!u.desfeita && !u.zero); CNT.ult = k>=0 && k<3 ? todas.slice(0, k+1) : []; }
    let h; try{ h = _contar(); } finally { CNT.ult = todas; }
    const N = linhas().length, mF = h.match(/<b class="cf81-cont">(\d+)<\/b>/), nF = mF ? mF[1] : '';
    const abas = `<div class="cf81-abas cf84-abas">
      <button class="${modo!=='contados'&&modo!=='falta'?'on':''}" onclick="cf81Aba('ult')"><i class="ti ti-list"></i> Últimas leituras</button>
      <button class="${cont?'on':''}" onclick="cf84Abrir()"><i class="ti ti-checks"></i> Já contados${N?` <b class="cf84-cont">${N}</b>`:''}</button>
      <button class="${modo==='falta'?'on':''}" onclick="cf81Aba('falta')"><i class="ti ti-clipboard-list"></i> O que falta${nF?` <b class="cf81-cont">${nF}</b>`:''}</button></div>`;
    h = h.replace(/<div class="cf81-abas">[\s\S]*?<\/div>/, abas);
    if(cont){
      h = h.replace(/<p class="suave" style="text-align:center;margin:14px 0 0">Comece a bipar[^<]*<\/p>/, '');
      const fim = h.lastIndexOf('</div>'); h = h.slice(0, fim) + painel() + h.slice(fim);
      const sig = JSON.stringify(CNT.totais||{});
      if(!CF84.carregando && (sig!==CF84.sig || Date.now()-CF84.t > 20000)){ CF84.sig = sig; setTimeout(cf84Carregar, 0); }
    } else if(modo!=='falta' && N){
      const fim = h.lastIndexOf('</div>');
      const u = ultimoBipado(linhas()), semLocal = !todas.some(x=>!x.desfeita);
      if(semLocal && !CF84.lista && !CF84.carregando && !CF84.t) setTimeout(cf84Carregar, 0);
      const parou = semLocal && u ? `<button class="cf84-atalho parou" onclick="cf84Abrir();setTimeout(cf84IrUltimo,80)"><span class="pin">📍</span><span><small>Você parou aqui · ${rel(u.ultima)}${u.ultimo?` por ${esc(pn(u.ultimo))}`:''}</small><b>${esc(u.p.nome)}</b></span><i class="ti ti-chevron-right"></i></button>` : '';
      h = h.slice(0, fim) + parou + `<button class="cf84-atalho" onclick="cf84Abrir()"><i class="ti ti-checks"></i><span><b>${N} produto${N>1?'s':''} já contado${N>1?'s':''}</b> nesta contagem — na ordem do bipe, buscar, filtrar e corrigir</span><i class="ti ti-chevron-right"></i></button>` + h.slice(fim);
    }
    return h;
  };
  window.cf84Abrir = function(){ garantir(); CF81.aba = 'contados'; if(!CF84.t || Date.now()-CF84.t > 5000) cf84Carregar(); render(); };

  const st = document.createElement('style');
  st.textContent = `.cf84-abas button{font-size:13.5px}
.cf84-cont{display:inline-block;min-width:22px;padding:0 7px;border-radius:99px;background:var(--ok,#2BB673);color:#fff;font-size:12px;line-height:20px}
.cf84{margin-top:12px}
.cf84-barra{display:flex;gap:8px;align-items:center}
.cf84-busca{flex:1;display:flex;align-items:center;gap:8px;border:1.5px solid rgba(0,0,0,.14);border-radius:12px;padding:0 12px;background:#fff;transition:border-color .15s,box-shadow .15s}
.cf84-busca:focus-within{border-color:var(--dourado,#F5B524);box-shadow:0 0 0 4px rgba(245,181,36,.18)}
.cf84-busca i{opacity:.55;font-size:18px} .cf84-busca input{flex:1;border:0;outline:none;font:inherit;font-size:15px;padding:11px 0;background:transparent;color:inherit;min-width:0}
.cf84-b{flex:none;border:1.5px solid rgba(0,0,0,.12);background:#fff;border-radius:10px;font:inherit;font-weight:800;font-size:13px;padding:8px 11px;cursor:pointer;color:inherit;white-space:nowrap;transition:transform .12s,border-color .15s}
.cf84-b:hover{transform:translateY(-1px);border-color:var(--dourado,#F5B524)} .cf84-b:active{transform:scale(.94)}
.cf84-filtros{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:flex-end;margin:10px 0 6px}
.cf84-filtros label{display:flex;flex-direction:column;gap:3px;font-size:11.5px;font-weight:800;opacity:.9}
.cf84-filtros select{font:inherit;font-size:13.5px;padding:7px 10px;border-radius:10px;border:1.5px solid rgba(0,0,0,.12);background:#fff;color:inherit;max-width:220px;cursor:pointer}
.cf84-sit{display:flex;gap:4px;flex-wrap:wrap;padding:3px;border-radius:12px;background:rgba(0,0,0,.05)}
.cf84-sit button{border:0;background:transparent;font:inherit;font-size:12.5px;font-weight:800;padding:7px 10px;border-radius:9px;cursor:pointer;color:inherit;opacity:.65;transition:transform .12s,background .15s}
.cf84-sit button.on{background:#fff;opacity:1;box-shadow:0 2px 8px rgba(0,0,0,.08)} .cf84-sit button:active{transform:scale(.94)}
.cf84-conta{font-size:13.5px;margin:8px 2px} .cf84-limpa{border:0;background:transparent;font:inherit;font-size:12.5px;font-weight:800;color:var(--bad,#E3101F);cursor:pointer}
.cf84-tab{border:1px solid rgba(0,0,0,.08);border-radius:14px;overflow:hidden;background:#fff}
.cf84-cab,.cf84-lin{display:grid;grid-template-columns:minmax(0,2.6fr) 90px minmax(0,1.5fr) 140px 120px;gap:12px;align-items:center;padding:10px 14px}
.cf84-cab{font-size:12px;font-weight:800;opacity:.65;background:rgba(0,0,0,.03);border-bottom:1px solid rgba(0,0,0,.06)}
.cf84-lin{border-bottom:1px solid rgba(0,0,0,.05);transition:background .15s} .cf84-lin:last-child{border-bottom:0} .cf84-lin:hover{background:rgba(245,181,36,.05)}
.cf84-lin.ed{background:rgba(245,181,36,.08)}
.cf84-prod{display:flex;align-items:center;gap:10px;min-width:0} .cf84-prod .cresce{min-width:0}
.cf84-prod b{display:block;font-size:14px;line-height:1.25;color:var(--azul,#2b5fd9)} .cf84-prod small{display:block;opacity:.6;font-size:12px}
.cf84-cat{display:inline-block;margin-top:3px;font-size:11.5px;padding:1px 8px;border-radius:99px;border:1px solid rgba(0,0,0,.12);opacity:.85}
.cf84-tot b{font-size:20px;font-weight:900;font-variant-numeric:tabular-nums} .cf84-zero{font-size:12.5px;font-weight:800;opacity:.65}
.cf84-quem{display:flex;flex-wrap:wrap;gap:4px} .cf84-pes{font-size:12px;padding:2px 8px;border-radius:99px;background:rgba(127,183,255,.18);white-space:nowrap} .cf84-pes.eu{background:rgba(245,181,36,.22)}
.cf84-qdo{font-size:13px;font-weight:700} .cf84-qdo small{display:block;font-weight:500;opacity:.6;font-size:11.5px}
.cf84-ac{display:flex;justify-content:flex-end} .cf84-lin.ed .cf84-ac{grid-column:1/-1;justify-content:flex-end}
.cf84-parou{display:flex;align-items:center;gap:10px;margin:10px 0 2px;padding:10px 12px;border-radius:14px;border:1.5px solid var(--dourado,#F5B524);background:rgba(245,181,36,.1)}
.cf84-parou .pin,.cf84-atalho .pin{font-size:22px;animation:cf84Pin 1.8s ease-in-out infinite} .cf84-parou small,.cf84-atalho.parou small{display:block;font-size:12px;opacity:.75} .cf84-parou b{font-size:14.5px}
@keyframes cf84Pin{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
.cf84-atalho.parou{border-color:var(--dourado,#F5B524);background:rgba(245,181,36,.1)} .cf84-atalho.parou b{display:block}
.cf84-pos{flex:none;min-width:34px;font-size:12.5px;font-weight:900;opacity:.55;font-variant-numeric:tabular-nums}
.cf84-lin.ult{background:rgba(245,181,36,.1);box-shadow:inset 4px 0 0 var(--dourado,#F5B524)}
.cf84-lin.pisca{animation:cf84Pisca 1.2s ease-in-out 2}
@keyframes cf84Pisca{0%,100%{background:rgba(245,181,36,.1)}50%{background:rgba(245,181,36,.45)}}
@media (prefers-reduced-motion: reduce){.cf84-parou .pin,.cf84-atalho .pin,.cf84-lin.pisca{animation:none}}
.cf84-vazio{text-align:center;padding:22px;opacity:.7}
.cf84-atalho{display:flex;align-items:center;gap:10px;width:100%;margin-top:14px;padding:12px 14px;border-radius:14px;border:1.5px solid rgba(43,182,115,.45);background:rgba(91,212,155,.1);font:inherit;font-size:14px;color:inherit;cursor:pointer;text-align:left;transition:transform .12s}
.cf84-atalho:hover{transform:translateY(-1px)} .cf84-atalho:active{transform:scale(.98)} .cf84-atalho>i:first-child{font-size:20px;color:var(--ok,#2BB673)} .cf84-atalho>i:last-child{margin-left:auto}
@media(max-width:760px){
  .cf84-cab{display:none}
  .cf84-lin{grid-template-columns:1fr auto;gap:6px 10px;padding:10px 12px}
  .cf84-prod{grid-column:1/-1}
  .cf84-tot,.cf84-quem,.cf84-qdo{grid-column:1/2} .cf84-tot{display:flex;align-items:baseline;gap:6px} .cf84-tot:before,.cf84-quem:before{content:attr(data-r)':';font-size:11.5px;font-weight:800;opacity:.6;margin-right:4px}
  .cf84-ac{grid-column:2/3;grid-row:2/5;align-self:center}
  .cf84-barra{flex-wrap:wrap} .cf84-barra .cf84-b{flex:1}
  .cf84-filtros label{flex:1 1 45%} .cf84-filtros select{max-width:none;width:100%} .cf84-sit{flex:1 1 100%} .cf84-sit button{flex:1}
  .cf84-abas button{font-size:12px;padding:9px 2px}
}`;
  document.head.appendChild(st);
})();
