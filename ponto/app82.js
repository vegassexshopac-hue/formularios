/* ═══════════ Portal Equipe Las Vegas · v82 — "Já contados" em Últimas leituras ═══════════
   Pedido da Madu (07/12/2026): "últimas leituras não aparece os já contados".
   Antes a aba só mostrava o que foi bipado NESTE aparelho desde que a tela abriu — recarregou ou entrou de novo, ficava vazia
   (mesmo com 70 peças gravadas).
   • Embaixo das últimas leituras: "Já contados nesta contagem (N)" com tudo o que tem leitura (de todas que estão contando),
     foto, nome, código e o total contado. Os bipados agora há pouco ficam em cima; o resto em ordem de nome.
   • Busca e "Mostrar mais".
   • ✏️ Corrigir: digita o total certo e Enter → vai uma leitura de ajuste com a diferença (0 = não tem nenhum).
   Mostra só o CONTADO (nunca o saldo do sistema) — a contagem continua às cegas. Sem servidor novo.
   Para tirar: remover a linha do app82 no app9.js. */
(function(){
  if(typeof estContar !== 'function') return;
  window.CF82 = {id:null, q:'', mais:0, edit:null, val:''};
  const PAG = 30;
  const garantir = () => { if(CNT && CF82.id !== CNT.id) Object.assign(CF82, {id:CNT.id, q:'', mais:0, edit:null, val:''}); };
  function mapa(){
    const m = {}; Object.keys(CNT.totais||{}).forEach(k=>{ m[k] = +CNT.totais[k]||0; });
    CNT.fila.forEach(l=>{ m[l.produto_id] = (m[l.produto_id]||0) + (+l.delta||0); });
    return m;
  }
  function lista(){
    const m = mapa(), rec = []; CNT.ult.forEach(u=>{ if(u.produto_id in m && !rec.includes(u.produto_id)) rec.push(u.produto_id); });
    const resto = Object.keys(m).filter(id=>!rec.includes(id)).map(id=>estProd(id)).filter(Boolean).sort((a,b)=>a.nome.localeCompare(b.nome)).map(p=>p.id);
    return [...rec, ...resto].map(id=>[estProd(id), Math.round(m[id]*1000)/1000]).filter(([p])=>p);
  }
  function linhasHtml(){
    garantir();
    const q = semAcento(CF82.q.trim()), ws = q ? q.split(/\s+/) : [];
    let L = lista(); if(ws.length) L = L.filter(([p])=>{ const t = semAcento(p.nome+' '+(p.codigo||'')+' '+(p.sku||'')); return ws.every(w=>t.includes(w)); });
    if(!L.length) return `<div class="cf82-vazio">${ws.length ? 'Nenhum produto contado com esse nome.' : 'Nada contado ainda.'}</div>`;
    const n = PAG + CF82.mais;
    return L.slice(0, n).map(([p, t])=>{
      const ed = CF82.edit===p.id;
      return `<div class="cf82-p ${ed?'ed':''}">${pIco(p,40)}<div class="cresce"><b>${esc(p.nome)}</b><small>${esc(p.codigo||p.sku||'sem código')}</small></div>${ed
        ? `<div class="cf82-ed"><span>Total certo:</span><input id="cf82-n" class="cnt80-n" inputmode="numeric" autocomplete="off" value="${esc(CF82.val)}" onfocus="this.select()" oninput="CF82.val=this.value" onkeydown="cf82Tecla(event)"><button class="btn ouro" onclick="cf82Salvar()">OK</button><button class="btn p" onclick="cf82Cancelar()">✕</button></div>`
        : `<span class="cf82-t ${t<=0?'zero':''}">${t<=0?'0 · não tem':estFmt(t)}</span><button class="cf82-b" title="Corrigir o total" onclick="cf82Editar('${p.id}')"><i class="ti ti-pencil"></i> Corrigir</button>`}</div>`;
    }).join('') + (L.length>n ? `<button class="btn p" style="width:100%;margin-top:6px" onclick="CF82.mais+=${PAG};cf82Pintar()">Mostrar mais (${L.length-n})</button>` : '');
  }
  window.cf82Pintar = function(){ const el = document.getElementById('cf82-lista'); if(el) el.innerHTML = linhasHtml(); };
  window.cf82Busca = function(v){ CF82.q = v; CF82.mais = 0; cf82Pintar(); };
  window.cf82Editar = function(pid){ const m = mapa(); CF82.edit = pid; CF82.val = String(Math.max(0, Math.round(m[pid]||0))); render(); setTimeout(()=>{ const el = document.getElementById('cf82-n'); if(el){ el.focus(); el.select(); } }, 30); };
  window.cf82Cancelar = function(){ CF82.edit = null; render(); setTimeout(()=>document.getElementById('cnt-q')?.focus(), 30); };
  window.cf82Tecla = function(ev){ if(ev.key==='Enter'){ ev.preventDefault(); cf82Salvar(); } else if(ev.key==='Escape') cf82Cancelar(); };
  window.cf82Salvar = function(){
    const pid = CF82.edit; if(!pid || !CNT) return;
    const n = Math.round(Number(String(CF82.val).replace(',', '.').trim()));
    if(!(n>=0) || n>9999 || String(CF82.val).trim()===''){ estBip(false); return toast('Digite o total de 0 a 9999', true); }
    const d = n - (mapa()[pid]||0);
    if(d){ CNT.fila.push({uid:estUid(), produto_id:pid, delta:d, zero:n===0}); LS.set(cntChaveFila(CNT.id), CNT.fila);
      clearTimeout(window._cntT); window._cntT = setTimeout(()=>cntSync(), 1500); estBip(true); }
    const p = estProd(pid); CF82.edit = null; render();
    toast(d ? `Corrigido: ${p?.nome||'produto'} agora tem ${n} contado(s)` : 'Total já estava certo');
    setTimeout(()=>document.getElementById('cnt-q')?.focus(), 30);
  };

  const _contar = estContar;
  estContar = function estContar(){
    let h = _contar();
    if(!CNT || (window.CF81 && CF81.aba==='falta') || window.CF84) return h;   // v84: a lista completa virou a aba "Já contados"
    garantir();
    const N = lista().length; if(!N) return h;
    h = h.replace(/<p class="suave" style="text-align:center;margin:14px 0 0">Comece a bipar[^<]*<\/p>/, '');
    const bloco = `<div class="cf82"><h4 class="cf82-tit"><i class="ti ti-checks"></i> Já contados nesta contagem <span class="cf82-n">${N}</span></h4>
      <p class="suave" style="font-size:12.5px;margin:0 0 8px">Tudo o que já tem leitura, de todas que estão contando. Contou errado? Toque em <b>Corrigir</b> e digite o total certo.</p>
      ${N>6?`<input class="inp cf82-q" id="cf82-q" placeholder="Procurar nos já contados…" autocomplete="off" value="${esc(CF82.q)}" oninput="cf82Busca(this.value)">`:''}
      <div id="cf82-lista">${linhasHtml()}</div></div>`;
    const fim = h.lastIndexOf('</div>'); return h.slice(0, fim) + bloco + h.slice(fim);
  };

  const st = document.createElement('style');
  st.textContent = `.cf82{margin-top:16px;padding-top:12px;border-top:1px dashed rgba(0,0,0,.12)}
.cf82-tit{margin:0 0 4px;font-size:15px;display:flex;align-items:center;gap:6px}
.cf82-n{display:inline-block;min-width:22px;padding:0 7px;border-radius:99px;background:var(--ok,#2BB673);color:#fff;font-size:12px;line-height:20px;text-align:center}
.cf82-q{width:100%;margin:0 0 8px;font-size:15px;padding:10px}
.cf82-p{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:12px;border:1px solid rgba(0,0,0,.06);margin-bottom:6px;background:#fff}
.cf82-p.ed{border-color:var(--dourado,#F5B524);flex-wrap:wrap}
.cf82-p .cresce{min-width:0} .cf82-p b{display:block;font-size:14px;line-height:1.25} .cf82-p small{opacity:.6;font-size:12px}
.cf82-t{font-size:18px;font-weight:900;font-variant-numeric:tabular-nums;min-width:40px;text-align:right;white-space:nowrap} .cf82-t.zero{font-size:12.5px;opacity:.7}
.cf82-b{flex:none;border:1.5px solid rgba(0,0,0,.12);background:#fff;border-radius:10px;font:inherit;font-weight:800;font-size:13px;padding:7px 10px;cursor:pointer;color:inherit;transition:transform .12s,border-color .15s}
.cf82-b:hover{transform:translateY(-1px);border-color:var(--dourado,#F5B524)} .cf82-b:active{transform:scale(.93)}
.cf82-ed{display:flex;align-items:center;gap:6px;flex-wrap:wrap} .cf82-ed span{font-size:12.5px;font-weight:800;opacity:.8}
.cf82-vazio{text-align:center;padding:14px;opacity:.7}
@media(max-width:560px){.cf82-ed{flex:1 1 100%;justify-content:flex-end}.cf82-b{padding:7px 8px}}`;
  document.head.appendChild(st);
})();
