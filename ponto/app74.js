/* ═══════════ Portal Equipe Las Vegas · v74 — Balanço seguro (etapas A e B) ═══════════
   Pedido da Madu (03/12/2026): fazer o balanço "da maneira mais segura, antifraude, rápido, prático, fácil".
   A · Fechamento sem armadilha
     • "Zerar os não contados" vem DESMARCADO; marcar mostra quantos produtos e peças vão a zero e pede confirmação.
     • Venda, saída, entrada ou transferência feita DEPOIS que o produto foi contado entra na conta ao fechar
       (contou 10, vendeu 2 → fica 8). A revisão mostra a coluna "Depois".
     • A revisão mostra tudo (Mostrar mais) e exporta a planilha completa.
   B · Contagem às cegas e só com PIN
     • Enquanto um local está em contagem, a equipe não vê o saldo dele (Tem na loja?, ficha do produto, saída, transferência).
     • A contagem saiu do link sem PIN: é só dentro do portal, com o PIN de cada uma.
   Servidor: ESTOQUE.gs v74 (estContagemDepois_, estLocaisEmContagem_). Com o servidor antigo o site continua funcionando
   (sem a coluna "Depois" e sem esconder o saldo). */
(function(){
  const PAG74 = 250;
  const cegos74 = () => (!estAdmin() && Array.isArray(estD().cegos)) ? estD().cegos : [];
  const cego74 = loc => !!loc && cegos74().includes(loc);
  const r3 = n => Math.round(n*1000)/1000;

  /* ───────── A · revisão e fechamento (administração) ───────── */
  admContagemRevisar = async function admContagemRevisar(id){
    try{ const r = await api('admEstoque', {...S.adm.cred, op:'contagem', id}); CNREV = {c:r.contagem, zerar:false, f:'dif', q:'', lim:PAG74}; admContagemModal(); }
    catch(e){ toast(e.message, true); }
  };
  function linhas74(){
    const c = CNREV.c, t = c.totais||{}, dep = c.depois||{}, sal = {};
    estD().saldos.filter(s=>s.loja===c.local).forEach(s=>{ sal[s.produto_id] = s.qtd; });
    const ids = new Set([...Object.keys(t), ...Object.keys(sal).filter(k=>sal[k]!==0)]);
    return [...ids].map(pid=>{ const p = estProd(pid), sis = sal[pid]??0, cont = t[pid], dp = cont!=null ? (dep[pid]||0) : 0;
      const fica = cont!=null ? Math.max(0, r3(Math.max(0,cont)+dp)) : (CNREV.zerar?0:sis);
      return {p, pid, sis, cont, dp, fica, d:r3(fica-sis)}; }).filter(x=>x.p);
  }
  admContagemModal = function admContagemModal(){
    const c = CNREV.c, t = c.totais||{}, linhas = linhas74();
    const naoCont = linhas.filter(x=>x.cont==null && x.sis>0), pecasNao = naoCont.reduce((s,x)=>s+x.sis,0);
    const temDep = linhas.some(x=>x.dp), nDep = linhas.filter(x=>x.dp).length;
    const q = cnNorm(CNREV.q);
    const vis = linhas.filter(x=> CNREV.f==='todos' || (CNREV.f==='cont' && x.cont!=null) || (CNREV.f==='dif' && x.d!==0) || (CNREV.f==='nao' && x.cont==null && x.sis>0) || (CNREV.f==='dep' && x.dp))
      .filter(x=>!q || cnNorm(x.p.nome+' '+(x.p.codigo||'')+' '+(x.p.sku||'')).includes(q))
      .sort((a,b)=>Math.abs(b.d)-Math.abs(a.d) || a.p.nome.localeCompare(b.p.nome));
    const pecas = Object.values(t).reduce((s,v)=>s+Math.max(0,v),0);
    const nCont = Object.keys(t).length, sobra = linhas.filter(x=>x.cont!=null && x.d>0).length, falta = linhas.filter(x=>x.cont!=null && x.d<0).length;
    const lim = CNREV.lim || PAG74;
    const cel = x => {
      if(typeof CNED!=='undefined' && CNED===x.pid) return `<input id="cned" type="number" min="0" inputmode="numeric" value="${x.cont??''}" onkeydown="if(event.key==='Enter')cnAjustar('${x.pid}');if(event.key==='Escape'){CNED=null;admContagemModal()}"> <button class="ed" onclick="cnAjustar('${x.pid}')" title="Salvar"><i class="ti ti-check"></i></button>`;
      return `${x.cont==null?'<span class="apagado">—</span>':estFmt(x.cont)} <button class="ed" onclick="CNED='${x.pid}';admContagemModal();setTimeout(()=>{const i=$('#cned');i&&i.focus();i&&i.select()},20)" title="Corrigir a quantidade"><i class="ti ti-pencil"></i></button>${x.cont!=null?`<button class="ed" onclick="cnAjustar('${x.pid}',true)" title="Tirar da contagem (como se ninguém tivesse contado)"><i class="ti ti-trash"></i></button>`:''}`;
    };
    const filtros = [['dif','Diferenças'],['cont','Contados'],['nao','Não contados'+(naoCont.length?' ('+naoCont.length+')':'')]].concat(temDep?[['dep','Mexeu depois ('+nDep+')']]:[]).concat([['todos','Todos']]);
    $('#modal').innerHTML = `<div class="veu" onclick="if(event.target===this)fecharModal()"><div class="modal largo">
      <div class="modal-t"><h3 class="cresce">${esc(c.nome)} <span class="cn-st aberta"><i></i>contando</span></h3><button class="icone" aria-label="Fechar" onclick="fecharModal()"><i class="ti ti-x"></i></button></div>
      <div class="modal-c">
        <div class="cn-kpis" style="margin-top:0"><span class="cn-kpi"><b>${nCont}</b>produtos contados</span><span class="cn-kpi"><b>${estFmt(pecas)}</b>peças</span><span class="cn-kpi pos"><b>${sobra}</b>com sobra</span><span class="cn-kpi neg"><b>${falta}</b>com falta</span><span class="cn-kpi"><b>${naoCont.length}</b>não contados</span><span class="cn-kpi"><b>${c.leituras}</b>leituras · ${Object.keys(c.pessoas||{}).length} pessoa(s)</span></div>
        ${Object.keys(c.pessoas||{}).length?`<div class="cn-pessoas" style="margin-bottom:8px">👥 ${Object.entries(c.pessoas).map(([n,k])=>`<span>${esc(n.replace(/ \((link|desfez|ajuste)\)$/,''))} · ${estFmt(k)} peças</span>`).join('')}</div>`:''}
        <div class="nota" style="margin:6px 0 10px;font-size:13px"><i class="ti ti-info-circle"></i><div>Contaram errado? Toque no <i class="ti ti-pencil"></i> para pôr o número certo ou no <i class="ti ti-trash"></i> para tirar o produto da contagem. Nada muda no estoque até você fechar.${temDep?` <b>${nDep} produto(s) foram vendidos ou mexidos depois de contados</b>: isso já entra na conta (coluna “Depois”).`:''}</div></div>
        ${naoCont.length?`<label class="linha cn74-zerar ${CNREV.zerar?'on':''}" style="gap:10px;align-items:flex-start;margin:4px 0 10px;cursor:pointer"><input type="checkbox" id="cn74-z" ${CNREV.zerar?'checked':''} onchange="CNREV.zerar=this.checked;admContagemModal()" style="margin-top:4px"><div><b>Zerar os ${naoCont.length} produtos (${estFmt(pecasNao)} peças) que o sistema tinha e ninguém contou</b> ${cnDica('Só marque se a loja INTEIRA foi contada: o que ninguém achou não está lá e fica 0. Se contaram só uma parte, deixe desmarcado e esses produtos ficam como estão.')}<br><span class="suave" style="font-size:13px">${CNREV.zerar?'⚠️ Marcado: esses produtos vão ficar com 0. Confira a lista em “Não contados” antes de fechar.':'Desmarcado: quem não foi contado fica como está. Marque só se a loja inteira foi contada.'}</span></div></label>`:''}
        <div class="est-q">${filtros.map(([k,n])=>`<button class="selo ${CNREV.f===k?'info':''}" style="cursor:pointer;border:0" onclick="CNREV.f='${k}';CNREV.lim=${PAG74};admContagemModal()">${n}</button>`).join('')}</div>
        <input class="inp cn-busca" id="cnr-q" placeholder="Buscar produto ou código…" value="${esc(CNREV.q||'')}" oninput="CNREV.q=this.value;clearTimeout(window._cnrT);window._cnrT=setTimeout(()=>{admContagemModal();const i=$('#cnr-q');i.focus();i.setSelectionRange(i.value.length,i.value.length)},250)">
        <div class="tabela cn-tab cn74-tab ${temDep?'cn74-d':''}"><table><thead><tr><th>Produto</th><th>Sistema ${cnDica('O que o portal acha que tem agora neste local.')}</th><th>Contado</th>${temDep?`<th>Depois ${cnDica('O que foi vendido, saiu ou entrou DEPOIS que o produto foi contado. Já entra na conta.')}</th>`:''}<th>Fica ${cnDica('O número que vai ficar no estoque quando você fechar.')}</th></tr></thead><tbody>
        ${vis.slice(0,lim).map(x=>`<tr><td>${emojiDe(x.p)} ${esc(x.p.nome)}</td><td class="n num">${estFmt(x.sis)}</td><td class="n num" style="white-space:nowrap">${cel(x)}</td>${temDep?`<td class="n num">${x.dp?`<span style="color:${x.dp>0?'var(--ok)':'var(--bad)'}">${x.dp>0?'+':''}${estFmt(x.dp)}</span>`:'<span class="apagado">—</span>'}</td>`:''}<td class="n num"><b>${estFmt(x.fica)}</b> ${x.d?`<small style="color:${x.d>0?'var(--ok)':'var(--bad)'}">${x.d>0?'+':''}${estFmt(x.d)}</small>`:''}</td></tr>`).join('') || `<tr><td colspan="${temDep?5:4}" class="suave">Nada aqui.</td></tr>`}</tbody></table></div>
        <div class="linha entre quebra" style="gap:8px;margin-top:8px"><span class="suave" style="font-size:12.5px">Mostrando ${Math.min(lim,vis.length)} de ${vis.length}</span>
          <span class="linha" style="gap:6px">${vis.length>lim?`<button class="btn p" id="cn74-mais" onclick="CNREV.lim=(CNREV.lim||${PAG74})+${PAG74};admContagemModal()"><i class="ti ti-chevrons-down"></i> Mostrar mais</button>`:''}
          <button class="btn p" id="cn74-exp" onclick="cn74Exportar()"><i class="ti ti-download"></i> Baixar planilha completa</button></span></div>
        <div class="linha quebra" style="gap:8px;margin-top:12px"><button class="btn pri" id="btn-cnf" onclick="admContagemFechar()"><i class="ti ti-lock-check"></i> Fechar e atualizar o estoque</button>
          <button class="btn" onclick="fecharModal()">Continuar depois</button>
          <button class="btn lixo" style="color:var(--bad)" onclick="cnApagar('${c.id}','aberta')"><i class="ti ti-trash"></i> Apagar contagem</button></div></div></div></div>`;
  };
  window.cn74Exportar = function(){
    const c = CNREV.c, L = linhas74().sort((a,b)=>a.p.nome.localeCompare(b.p.nome));
    const q = v => { let s = String(v??''); if(/^[=+\-@]/.test(s) && isNaN(Number(s))) s = "'"+s; return '"'+s.replace(/"/g,'""')+'"'; };
    const out = [['Produto','Código de barras','Categoria','Sistema','Contado','Depois da contagem','Fica','Diferença','Situação'].map(q).join(';')]
      .concat(L.map(x=>[x.p.nome, x.p.codigo||x.p.sku||'', x.p.categoria||'', x.sis, x.cont??'', x.dp||'', x.fica, x.d, x.cont==null?(CNREV.zerar?'não contado (zera)':'não contado (fica como está)'):x.d>0?'sobrou':x.d<0?'faltou':'certinho'].map(q).join(';')));
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿'+out.join('\n')],{type:'text/csv'}));
    a.download = 'contagem-'+String(c.nome||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^A-Za-z0-9]+/g,'-').replace(/^-|-$/g,'').toLowerCase()+'-'+hojeISO()+'.csv';
    document.body.appendChild(a); a.click(); setTimeout(()=>{ a.remove(); URL.revokeObjectURL(a.href); }, 2000); toast('Planilha baixada ✔ '+L.length+' produto(s)');
  };
  admContagemFechar = async function admContagemFechar(){
    const c = CNREV.c, L = linhas74(), cont = L.filter(x=>x.cont!=null), nao = L.filter(x=>x.cont==null && x.sis>0), dep = cont.filter(x=>x.dp);
    const pecasNao = nao.reduce((s,x)=>s+x.sis,0);
    if(!cont.length) return toast('Nada contado ainda', true);
    let msg = 'Fechar a contagem de '+estLojaNome(c.local)+'?\n\n• '+cont.length+' produto(s) contados: o estoque passa a ser o número contado'
      + (dep.length ? '\n• '+dep.length+' vendido(s)/mexido(s) depois de contados: já descontado' : '')
      + (nao.length ? (CNREV.zerar ? '\n• '+nao.length+' produto(s) NÃO contados vão ser ZERADOS ('+estFmt(pecasNao)+' peças)' : '\n• '+nao.length+' produto(s) não contados ficam como estão') : '');
    if(!confirm(msg)) return;
    if(CNREV.zerar && nao.length && !confirm('ATENÇÃO: '+nao.length+' produto(s) ('+estFmt(pecasNao)+' peças) vão ficar com estoque 0 porque ninguém contou.\n\nA loja INTEIRA foi contada?\n\nOK = sim, zerar · Cancelar = voltar')) return;
    const b = $('#btn-cnf'); if(b){ b.disabled = true; b.innerHTML = '<i class="ti ti-loader-2"></i> Atualizando… (pode levar até 1 minuto)'; }
    try{ S.adm.dados = await api('admEstoque', {...S.adm.cred, op:'contagemFechar', id:c.id, zerar:!!CNREV.zerar}); LS.del(cntChaveFila(c.id)); fecharModal(); render(); try{ chuvaConfete(); }catch(e){} toast('Contagem fechada ✔ Estoque atualizado'); }
    catch(e){ toast(e.message, true); if(b){ b.disabled = false; b.innerHTML = '<i class="ti ti-lock-check"></i> Fechar e atualizar o estoque'; } }
  };

  /* ───────── B · contagem às cegas (equipe) ───────── */
  const avisoCego = () => { const L = cegos74(); if(!L.length) return '';
    return `<div class="nota cn74-cego" style="margin:0 0 12px;font-size:13.5px"><i class="ti ti-eye-off"></i><div><b>${L.map(l=>esc(estLojaNome(l))).join(' e ')} em contagem.</b> Enquanto a contagem está aberta, o portal não mostra quantas peças o sistema tem ${L.length>1?'nesses locais':'nesse local'}. Conte o que está na prateleira.</div></div>`; };
  const _consulta = estConsulta;
  estConsulta = function estConsulta(){ const h = _consulta(); return cegos74().length ? h.replace('<div class="cartao pad">', '<div class="cartao pad">'+avisoCego()) : h; };
  const _lista = estListaHtml;
  estListaHtml = function estListaHtml(st, nome, loc){ return (cego74(loc) ? avisoCego() : '') + _lista(st, nome, cego74(loc) ? '' : loc); };
  const _listaRes = estListaResHtml;
  estListaResHtml = function estListaResHtml(nome, res, loc){ return _listaRes(nome, res, cego74(loc) ? '' : loc); };
  const _contar = estContar;
  estContar = function estContar(){ const h = _contar(); if(estAdmin() || !CNT) return h;
    return h.replace('<div class="cnt-topo">', `<div class="nota cn74-dica" style="margin:10px 0 0;font-size:13px"><i class="ti ti-eye-off"></i><div><b>Contagem às cegas:</b> conte o que você vê na prateleira, peça por peça. O portal não mostra quanto “deveria” ter, e está tudo bem dar diferença: é para isso que serve o balanço.</div></div><div class="cnt-topo">`); };

  /* ───────── B · link sem PIN: a contagem saiu de lá ───────── */
  if(typeof flAdmin === 'function'){
    const _fl = flAdmin;
    flAdmin = async function flAdmin(acao){
      if(acao==='contagem_ligar') return toast('A contagem agora é só dentro do portal, com o PIN de cada uma', true);
      await _fl(acao);
      const sw = document.querySelector('#modal .fl-sw-row');
      if(sw){ const prox = sw.nextElementSibling;
        sw.outerHTML = `<div class="nota cn74-link" style="margin-top:10px;font-size:13px"><i class="ti ti-lock"></i><div><b>📦 Contagem de estoque:</b> não é mais por este link. Cada uma conta dentro do portal, com o próprio PIN (Estoque › Contar). Este link continua valendo para fotos, nome, código, categoria e preço.</div></div>`;
        if(prox && /Vale na hora/.test(prox.textContent||'')) prox.remove(); }
    };
  }

  const st = document.createElement('style');
  st.textContent = `.cn74-zerar{border:1.5px solid rgba(0,0,0,.1);border-radius:14px;padding:10px 12px;transition:transform .15s}
.cn74-zerar:hover{transform:translateY(-1px)}.cn74-zerar.on{border-color:var(--bad,#d33);background:rgba(227,16,31,.06)}
.cn74-cego i,.cn74-dica i,.cn74-link i{font-size:18px}
.cnt-ult{grid-template-columns:minmax(0,1fr)}.cnt-ult>div{min-width:0}.cnt-ult>div>button{flex:none}
@media(max-width:560px){.cnt-ult>div{gap:6px;padding:10px 8px}.cnt-ult .q{min-width:40px;font-size:18px}.cnt-ult .nm b{white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;line-height:1.2}.cnt-ult>div>button{padding-left:8px;padding-right:8px}}
.cn74-tab td:first-child{white-space:normal!important;min-width:150px}.cn74-tab th,.cn74-tab td{padding-left:8px!important;padding-right:8px!important}
@media(max-width:700px){.cn-tab.cn74-d tr{grid-template-columns:repeat(4,1fr)}.cn74-tab td:first-child{min-width:0}}`;
  document.head.appendChild(st);
})();
