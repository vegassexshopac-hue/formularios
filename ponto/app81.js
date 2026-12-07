/* ═══════════ Portal Equipe Las Vegas · v81 — Contagem por setor: "O que falta" ═══════════
   Pedido da Madu (07/12/2026): lista do que falta contar, separada por categoria, para cada uma saber o que ainda não foi bipado.
   • Na tela de contar: abas "Últimas leituras" | "O que falta (N)". O campo de bipar e o quadro "Quantas peças?" continuam em cima.
   • "O que falta": progresso geral + um cartão por categoria (setor) com contados/total, quem está contando e ✅ concluído.
   • Dentro do setor: "Eu conto este setor" (dona), lista do que falta com "Contar" e "0 · não tem", busca, "Terminei este setor"
     (se ainda faltar algo, pergunta se marca o resto como 0), e os já contados para conferir.
   • A lista é do que o SISTEMA diz ter no local (só o nome — a quantidade continua escondida da equipe) + o que já foi contado.
     Sem o servidor novo (CONTAGEM81.gs) usa o catálogo todo, e não tem dona de setor.
   Para tirar: remover a linha do app81 no app9.js. */
(function(){
  if(typeof estContar !== 'function') return;
  window.CF81 = {id:null, esperados:null, setores:{}, carregando:false, velho:false, aba:'ult', cat:null, q:'', mais:0, t:0};
  const SEM = 'Sem categoria', PAG = 60;
  const meuNome = () => S.adm ? 'Administração' : (S.sess?.dados?.colaboradora?.nome || '');
  const nomeCurto = n => esc(typeof primeiroNome==='function' ? primeiroNome(n||'') : String(n||'').split(' ')[0]);
  const catDe = p => String(p?.categoria||'').trim() || SEM;
  const garantir = () => { if(CNT && CF81.id !== CNT.id) Object.assign(CF81, {id:CNT.id, esperados:null, setores:{}, velho:false, cat:null, q:'', mais:0, t:0}); };

  function contadoMapa(){
    const m = {}; Object.keys(CNT.totais||{}).forEach(k=>{ m[k] = (m[k]||0) + (+CNT.totais[k]||0); });
    CNT.fila.forEach(l=>{ m[l.produto_id] = (m[l.produto_id]||0) + (+l.delta||0); });
    return m;
  }
  /* produtos do setor: o que o sistema diz ter no local + o que já foi contado */
  function grupos(){
    const P = pdvD().produtos, por = {}; P.forEach(p=>{ por[p.id] = p; });
    const cont = contadoMapa(), ids = new Set(Object.keys(cont));
    if(CF81.esperados) CF81.esperados.forEach(id=>ids.add(id));
    else P.forEach(p=>{ if(p.ativo!==false) ids.add(p.id); });
    const G = {};
    ids.forEach(id=>{ const p = por[id]; if(!p) return; const c = catDe(p);
      const g = G[c] || (G[c] = {nome:c, total:0, feitos:0, falta:[], prontos:[]}); g.total++;
      if(id in cont){ g.feitos++; g.prontos.push([p, cont[id]]); } else g.falta.push(p); });
    Object.values(G).forEach(g=>{ g.falta.sort((a,b)=>a.nome.localeCompare(b.nome)); g.prontos.sort((a,b)=>a[0].nome.localeCompare(b[0].nome)); });
    return G;
  }

  window.cf81Carregar = async function(){
    garantir(); if(!CNT || CF81.carregando) return;
    CF81.carregando = true; const id = CNT.id;
    try{ const r = await estApi('contagemFalta', {id});
      if(!CNT || CNT.id!==id) return;
      if(r && r.falta){ CF81.esperados = r.falta.esperados||[]; CF81.setores = r.falta.setores||{}; CF81.velho = false; }
      else { CF81.velho = true; CF81.esperados = null; }
    }catch(e){ if(!erroRede(e)){ CF81.velho = true; CF81.esperados = null; } }
    finally{ CF81.carregando = false; CF81.t = Date.now(); if(CNT && document.getElementById('cnt-q')) render(); }
  };
  window.cf81Aba = function(a){ garantir(); CF81.aba = a; if(a==='falta' && (!CF81.t || Date.now()-CF81.t > 15000)) cf81Carregar(); render(); };
  window.cf81Cat = function(c){ CF81.cat = c; CF81.q = ''; CF81.mais = 0; render(); setTimeout(()=>document.querySelector('.cf81')?.scrollIntoView({behavior:'smooth', block:'start'}), 30); };
  window.cf81CatI = i => cf81Cat(CF81.lista[i]);
  window.cf81Meu = () => { const eu = meuNome(), c = Object.keys(CF81.setores).find(k=>CF81.setores[k].por===eu && !CF81.setores[k].fim); CF81.aba = 'falta'; if(c) cf81Cat(c); else render(); };
  window.cf81Contar = function(pid){ cntLer(pid); };
  window.cf81Zero = function(pid, quieto){
    const l = {uid:estUid(), produto_id:pid, delta:0, zero:true};
    CNT.fila.push(l); LS.set(cntChaveFila(CNT.id), CNT.fila);
    if(!quieto){ CNT.ult.unshift({...l}); CNT.ult = CNT.ult.slice(0,30); estBip(true); render(); toast('Marcado: não tem na prateleira (0)'); }
    clearTimeout(window._cntT); window._cntT = setTimeout(()=>cntSync(), 2500);
  };
  window.cf81Setor = async function(cat, acao){
    garantir(); if(!CNT) return;
    if(acao==='terminar'){
      const g = grupos()[cat], n = g ? g.falta.length : 0;
      if(n && !confirm(`Ainda faltam ${n} produto(s) em "${cat}".\n\nEles NÃO estão na prateleira? Toque OK para marcar como 0 (não tem) e concluir o setor.\n\nToque Cancelar para continuar contando.`)) return;
      if(n){ g.falta.forEach(p=>cf81Zero(p.id, true)); render(); }
    }
    if(CF81.velho){ if(acao==='terminar'){ CF81.cat = null; render(); return toast('Setor conferido ✔'); } return toast('Dona do setor precisa do servidor novo (administração)', true); }
    try{ const r = await estApi('contagemSetor', {id:CNT.id, categoria:cat, acao});
      if(r && r.setores) CF81.setores = r.setores;
      toast({pegar:'Setor é seu: conte tudo dele 🙋', soltar:'Setor liberado', terminar:'Setor concluído ✅', reabrir:'Setor reaberto'}[acao]);
      if(acao==='terminar') CF81.cat = null;
    }catch(e){ if(!erroRede(e)) toast(e.message, true); cf81Carregar(); }
    render();
  };
  window.cf81Busca = function(v){ CF81.q = v; CF81.mais = 0; const el = document.getElementById('cf81-lista'); if(el) el.innerHTML = listaHtml(); };

  /* desfazer o "0 · não tem": tira da fila se ainda não foi; se já foi, bipar o produto soma normalmente */
  const _desf = cntDesfazer;
  cntDesfazer = function cntDesfazer(k){ const u = CNT && CNT.ult[k];
    if(u && u.zero){ const i = CNT.fila.findIndex(l=>l.uid===u.uid);
      if(i>=0){ CNT.fila.splice(i,1); LS.set(cntChaveFila(CNT.id), CNT.fila); u.desfeita = true; render(); }
      else toast('Já foi enviado. Se achar o produto, é só bipar: soma normalmente.');
      return; }
    return _desf(k); };

  const prodLinha = (p, conta) => `<div class="cf81-p">${pIco(p,40)}<div class="cresce"><b>${esc(p.nome)}</b><small>${esc(p.codigo||p.sku||'sem código')}</small></div>${conta!=null
      ? `<span class="cf81-ok">✔ ${estFmt(conta)}</span>`
      : `<button class="cf81-b zero" onclick="cf81Zero('${p.id}')" title="Procurei e não tem nenhum">0 · não tem</button><button class="cf81-b conta" onclick="cf81Contar('${p.id}')"><i class="ti ti-plus"></i> Contar</button>`}</div>`;
  function listaHtml(){
    const G = grupos(), q = semAcento(CF81.q.trim()), ws = q ? q.split(/\s+/) : [];
    let falta = CF81.cat ? (G[CF81.cat]?.falta || []) : Object.values(G).flatMap(g=>g.falta);
    if(ws.length) falta = falta.filter(p=>{ const t = semAcento(p.nome+' '+(p.codigo||'')+' '+(p.sku||'')); return ws.every(w=>t.includes(w)); });
    const n = PAG + CF81.mais;
    if(!falta.length) return `<div class="cf81-vazio">${ws.length ? 'Nada que falta com esse nome.' : '🎉 Nada faltando aqui!'}</div>`;
    return falta.slice(0, n).map(p=>prodLinha(p)).join('') + (falta.length>n ? `<button class="btn p" style="width:100%;margin-top:6px" onclick="CF81.mais+=${PAG};cf81Busca(CF81.q)">Mostrar mais (${falta.length-n})</button>` : '');
  }
  const barra = (f, t) => `<div class="cf81-barra"><i style="width:${t ? Math.round(f/t*100) : 0}%"></i></div>`;
  function donaHtml(s){
    if(!s) return '<span class="cf81-dona livre">livre</span>';
    if(s.fim) return `<span class="cf81-dona fim">✅ concluído · ${nomeCurto(s.fim_por||s.por)}</span>`;
    return `<span class="cf81-dona ${s.por===meuNome()?'eu':''}">🙋 ${s.por===meuNome()?'você':nomeCurto(s.por)}</span>`;
  }
  function painel(){
    if(!CF81.t && !CF81.esperados && !CF81.velho) { if(!CF81.carregando) setTimeout(cf81Carregar, 0); return '<div class="cf81"><div class="cf81-vazio"><i class="ti ti-loader-2 cf81-gira"></i> Carregando o que falta…</div></div>'; }
    const G = grupos(), L = Object.values(G), tot = L.reduce((s,g)=>s+g.total,0), fei = L.reduce((s,g)=>s+g.feitos,0), eu = meuNome();
    const aviso = CF81.velho && estAdmin() ? `<div class="nota" style="font-size:12.5px;margin:0 0 10px"><i class="ti ti-info-circle"></i><div>Mostrando o <b>catálogo todo</b>. Com o servidor novo (CONTAGEM81) aparece só o que tem nesta loja, e cada uma pode pegar um setor.</div></div>` : '';
    if(CF81.cat){
      const g = G[CF81.cat] || {nome:CF81.cat, total:0, feitos:0, falta:[], prontos:[]}, s = CF81.setores[CF81.cat], meu = s && s.por===eu;
      const acoes = CF81.velho ? `<button class="btn ouro cf81-acao" onclick="cf81Setor(CF81.cat,'terminar')"><i class="ti ti-circle-check"></i> Terminei este setor</button>`
        : s?.fim ? `${meu||estAdmin()?`<button class="btn p cf81-acao" onclick="cf81Setor(CF81.cat,'reabrir')"><i class="ti ti-refresh"></i> Reabrir</button>`:''}`
        : !s ? `<button class="btn ouro cf81-acao" onclick="cf81Setor(CF81.cat,'pegar')"><i class="ti ti-hand-stop"></i> Eu conto este setor</button>`
        : meu ? `<button class="btn ouro cf81-acao" onclick="cf81Setor(CF81.cat,'terminar')"><i class="ti ti-circle-check"></i> Terminei este setor</button><button class="btn p cf81-acao" onclick="cf81Setor(CF81.cat,'soltar')">Soltar</button>`
        : `<span class="suave" style="font-size:13px">${nomeCurto(s.por)} está contando este setor — escolha outro para não contar em dobro.</span>${estAdmin()?`<button class="btn p cf81-acao" onclick="cf81Setor(CF81.cat,'soltar')">Liberar</button>`:''}`;
      return `<div class="cf81">${aviso}
        <button class="cf81-volta" onclick="cf81Cat(null)"><i class="ti ti-arrow-left"></i> Todos os setores</button>
        <div class="cf81-cab"><div class="cresce"><h3>${esc(g.nome)} ${donaHtml(s)}</h3><small>${g.feitos} de ${g.total} contados · <b>faltam ${g.falta.length}</b></small>${barra(g.feitos, g.total)}</div></div>
        <div class="cf81-acoes">${acoes}</div>
        <input class="inp cf81-q" id="cf81-q" placeholder="Procurar no que falta…" autocomplete="off" value="${esc(CF81.q)}" oninput="cf81Busca(this.value)">
        <div id="cf81-lista">${listaHtml()}</div>
        ${g.prontos.length ? `<details class="cf81-prontos"><summary>Já contados (${g.prontos.length})</summary>${g.prontos.map(([p,q])=>prodLinha(p,q)).join('')}</details>` : ''}
      </div>`;
    }
    const chave = g => { const s = CF81.setores[g.nome]; return s && s.por===eu && !s.fim ? 0 : (!g.falta.length || s?.fim) ? 2 : 1; };
    const ord = L.sort((a,b)=>chave(a)-chave(b) || a.nome.localeCompare(b.nome)); CF81.lista = ord.map(g=>g.nome);
    return `<div class="cf81">${aviso}
      <div class="cf81-geral"><div class="cresce"><b>${fei} de ${tot}</b> produtos contados <span class="suave">· faltam ${tot-fei}</span>${barra(fei, tot)}</div><span class="cf81-pct">${tot?Math.round(fei/tot*100):0}%</span></div>
      <p class="suave" style="font-size:12.5px;margin:6px 0 10px">Escolha um setor, toque em <b>Eu conto este setor</b> e conte só ele — assim ninguém conta o mesmo produto duas vezes.</p>
      <div class="cf81-cats">${ord.map(g=>{ const s = CF81.setores[g.nome], ok = !g.falta.length || s?.fim;
        return `<button class="cf81-cat ${ok?'ok':''} ${s?.por===eu&&!s?.fim?'meu':''}" onclick="cf81CatI(${CF81.lista.indexOf(g.nome)})"><div class="linha entre" style="gap:6px"><b>${esc(g.nome)}</b>${ok?'<span>✅</span>':`<span class="cf81-n">faltam ${g.falta.length}</span>`}</div>${barra(g.feitos, g.total)}<div class="linha entre" style="gap:6px"><small>${g.feitos}/${g.total}</small>${donaHtml(s)}</div></button>`; }).join('')}</div>
      <h4 class="cf81-sub">Procurar em tudo que falta</h4>
      <input class="inp cf81-q" id="cf81-q" placeholder="Nome ou código…" autocomplete="off" value="${esc(CF81.q)}" oninput="cf81Busca(this.value)">
      <div id="cf81-lista">${CF81.q.trim() ? listaHtml() : ''}</div>
    </div>`;
  }

  const _contar = estContar;
  estContar = function estContar(){
    if(!CNT) return _contar();
    garantir();
    if(!CF81.t && !CF81.carregando) setTimeout(cf81Carregar, 0);
    const falta = CF81.aba==='falta', todas = CNT.ult;
    let h;
    if(falta){ const k = CNT.ult.findIndex(u=>!u.desfeita && !u.zero); CNT.ult = k>=0 && k<3 ? todas.slice(0, k+1) : []; }
    try{ h = _contar(); } finally { CNT.ult = todas; }
    let nFalta = '';
    if(CF81.esperados || CF81.velho){ const L = Object.values(grupos()); nFalta = ` <b class="cf81-cont">${L.reduce((s,g)=>s+g.falta.length,0)}</b>`; }
    const eu = meuNome(), meu = Object.keys(CF81.setores).find(c=>CF81.setores[c].por===eu && !CF81.setores[c].fim);
    let pilula = '';
    if(meu){ const g = grupos()[meu]; pilula = `<button class="cf81-meu" onclick="cf81Meu()">🙋 Seu setor: <b>${esc(meu)}</b>${g?` · faltam ${g.falta.length}`:''} <i class="ti ti-chevron-right"></i></button>`; }
    const abas = `${pilula}<div class="cf81-abas"><button class="${falta?'':'on'}" onclick="cf81Aba('ult')"><i class="ti ti-list"></i> Últimas leituras</button><button class="${falta?'on':''}" onclick="cf81Aba('falta')"><i class="ti ti-clipboard-list"></i> O que falta${nFalta}</button></div>`;
    h = h.replace('<div class="linha entre" style="margin-top:12px"><span class="cnt-sync">', abas + '<div class="linha entre" style="margin-top:12px"><span class="cnt-sync">');
    if(falta){
      h = h.replace(/<p class="suave" style="text-align:center;margin:14px 0 0">Comece a bipar[^<]*<\/p>/, '');
      const fim = h.lastIndexOf('</div>'); h = h.slice(0, fim) + painel() + h.slice(fim);
    }
    return h;
  };

  /* setores das colegas: atualiza a cada 30 s enquanto "O que falta" está aberto */
  setInterval(()=>{ if(CNT && CF81.aba==='falta' && document.getElementById('cnt-q') && !CF81.carregando && document.activeElement?.id!=='cf81-q') cf81Carregar(); }, 30000);

  const st = document.createElement('style');
  st.textContent = `.cf81-abas{display:flex;gap:6px;margin-top:14px;padding:4px;border-radius:14px;background:rgba(0,0,0,.05)}
.cf81-abas button{flex:1;border:0;background:transparent;font:inherit;font-weight:800;font-size:14px;padding:10px 8px;border-radius:11px;cursor:pointer;color:inherit;opacity:.65;transition:transform .12s,background .15s,opacity .15s}
.cf81-abas button.on{background:#fff;opacity:1;box-shadow:0 2px 10px rgba(0,0,0,.08)} .cf81-abas button:active{transform:scale(.96)}
.cf81-cont{display:inline-block;min-width:22px;padding:0 7px;border-radius:99px;background:var(--bad,#E3101F);color:#fff;font-size:12px;line-height:20px}
.cf81-meu{display:flex;align-items:center;gap:6px;width:100%;margin-top:12px;padding:10px 12px;border-radius:12px;border:1.5px solid var(--dourado,#F5B524);background:rgba(245,181,36,.1);font:inherit;font-size:14px;cursor:pointer;text-align:left;color:inherit;transition:transform .12s}
.cf81-meu:hover{transform:translateY(-1px)} .cf81-meu i{margin-left:auto}
.cf81{margin-top:12px}
.cf81-geral{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:14px;background:rgba(91,212,155,.1)}
.cf81-geral b{font-size:17px} .cf81-pct{font-size:24px;font-weight:900;font-variant-numeric:tabular-nums}
.cf81-barra{height:8px;border-radius:99px;background:rgba(0,0,0,.08);overflow:hidden;margin:6px 0 4px}
.cf81-barra i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,var(--ok,#2BB673),#5BD49B)}
.cf81-cats{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px}
.cf81-cat{text-align:left;padding:12px;border-radius:14px;border:1.5px solid var(--linha,rgba(0,0,0,.12));background:#fff;font:inherit;color:inherit;cursor:pointer;transition:transform .12s,border-color .15s,box-shadow .15s}
.cf81-cat:hover{transform:translateY(-2px);border-color:var(--dourado,#F5B524);box-shadow:0 6px 16px rgba(0,0,0,.07)} .cf81-cat:active{transform:scale(.97)}
.cf81-cat b{font-size:14px;line-height:1.2} .cf81-cat small{opacity:.7;font-size:12px}
.cf81-cat.meu{border-color:var(--dourado,#F5B524);background:rgba(245,181,36,.07)} .cf81-cat.ok{opacity:.7}
.cf81-n{font-size:12px;font-weight:800;color:var(--bad,#E3101F);white-space:nowrap}
.cf81-dona{font-size:11.5px;font-weight:800;padding:2px 8px;border-radius:99px;background:rgba(127,183,255,.18);white-space:nowrap}
.cf81-dona.livre{background:rgba(0,0,0,.05);font-weight:600;opacity:.7} .cf81-dona.eu{background:rgba(245,181,36,.22)} .cf81-dona.fim{background:rgba(91,212,155,.2)}
.cf81-volta{border:0;background:transparent;font:inherit;font-weight:800;font-size:14px;cursor:pointer;padding:6px 0;color:inherit;opacity:.8}
.cf81-cab h3{margin:2px 0;font-size:18px;display:flex;flex-wrap:wrap;gap:8px;align-items:center} .cf81-cab small{opacity:.75}
.cf81-acoes{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0}
.cf81-acao{transition:transform .12s} .cf81-acao:hover{transform:translateY(-1px)} .cf81-acao:active{transform:scale(.95)}
.cf81-q{width:100%;margin:4px 0 8px;font-size:15px;padding:10px}
.cf81-p{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:12px;border:1px solid rgba(0,0,0,.06);margin-bottom:6px;background:#fff}
.cf81-p .cresce{min-width:0} .cf81-p b{display:block;font-size:14px;line-height:1.25} .cf81-p small{opacity:.6;font-size:12px}
.cf81-b{flex:none;border-radius:10px;font:inherit;font-weight:800;font-size:13px;padding:8px 10px;cursor:pointer;transition:transform .12s,background .15s;white-space:nowrap}
.cf81-b:active{transform:scale(.92)} .cf81-b.zero{border:1.5px solid rgba(0,0,0,.12);background:#fff;color:inherit;opacity:.8}
.cf81-b.conta{border:1.5px solid var(--dourado,#F5B524);background:var(--dourado,#F5B524);color:#1a1206}
.cf81-b:hover{transform:translateY(-1px)}
.cf81-ok{font-weight:900;color:var(--ok,#2BB673);white-space:nowrap}
.cf81-vazio{text-align:center;padding:18px;opacity:.75}
.cf81-gira{display:inline-block;animation:cf81Gira 1s linear infinite} @keyframes cf81Gira{to{transform:rotate(360deg)}}
.cf81-sub{margin:16px 0 4px;font-size:14px}
.cf81-prontos{margin-top:12px} .cf81-prontos summary{cursor:pointer;font-weight:800;padding:8px 0}
@media(max-width:560px){.cf81-cats{grid-template-columns:1fr 1fr}.cf81-cat{padding:10px}.cf81-p{flex-wrap:wrap}.cf81-p .cresce{flex:1 1 calc(100% - 60px)}.cf81-b{flex:1}.cf81-abas button{font-size:13px;padding:9px 4px}}
@media(max-width:360px){.cf81-cats{grid-template-columns:1fr}}`;
  document.head.appendChild(st);
})();
