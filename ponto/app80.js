/* ═══════════ Portal Equipe Las Vegas · v80 — Contagem: quantidade DEPOIS de bipar ═══════════
   Pedido da Madu (07/12/2026): "na parte de contagem, não aparece a opção de colocar a quantidade de produtos depois que bipa".
   • O produto que acabou de ser bipado ganha o quadro "Quantas peças?" com − [número] +.
     Digitar o número e apertar Enter (ou tocar fora) troca a quantidade daquela leitura (ex.: bipou 1, eram 12 → 12).
   • Atalho para o leitor de código no computador: bipa o produto, digita o número no campo de bipar e aperta Enter.
     (Só quando o número não é código de nenhum produto.)
   • Se o leitor bipar sem querer dentro do quadro de quantidade (6+ dígitos), vale como bipe de produto, não como quantidade.
   • Enquanto a leitura não foi enviada, a quantidade é trocada nela mesma; se já foi, vai uma leitura de ajuste (+/− a diferença).
   • "Desfazer" continua desfazendo a quantidade inteira da leitura.
   Sem servidor novo (usa a mesma ação "contar"). Para tirar: remover a linha do app80 no app9.js. */
(function(){
  if(typeof estContar !== 'function') return;
  const MAX = 9999;
  window.CNT80 = {rasc:null};                          // rascunho do número enquanto digita (a tela recarrega sozinha a cada envio)
  const alvo = () => { if(!CNT) return -1; const k = CNT.ult.findIndex(u=>!u.desfeita && !u.zero); return k>=0 && k<3 ? k : -1; };
  const focarBipe = () => setTimeout(()=>{ const el = document.getElementById('cnt-q'); if(el) el.focus(); }, 30);

  window.cnt80Qtd = function(v){
    const k = alvo(), u = k>=0 && CNT.ult[k]; if(!u) return;
    CNT80.rasc = null;
    const n = Math.round(Number(String(v).replace(',', '.').trim()));
    if(!(n>=1) || n>MAX){ estBip(false); toast('Digite uma quantidade de 1 a '+MAX, true); render(); focarBipe(); return; }
    const dif = n - u.delta;
    if(dif){
      const f = !CNT.enviando && CNT.fila.find(l=>l.uid===u.uid);
      if(f) f.delta = n;                                                     // ainda não foi: troca na própria leitura
      else CNT.fila.push({uid:estUid(), produto_id:u.produto_id, delta:dif});   // já foi (ou está indo): leitura de ajuste
      u.delta = n; LS.set(cntChaveFila(CNT.id), CNT.fila);
      clearTimeout(window._cntT); window._cntT = setTimeout(()=>cntSync(), 2500);
      estBip(true);
    }
    render(); focarBipe();
  };
  window.cnt80Passo = function(d){ const k = alvo(), u = k>=0 && CNT.ult[k]; if(!u) return; const n = u.delta + d; if(n<1) return; cnt80Qtd(n); };
  window.cnt80Tecla = function(ev, el){
    if(ev.key==='Escape'){ CNT80.rasc = null; render(); focarBipe(); return; }
    if(ev.key!=='Enter') return; ev.preventDefault();
    const v = String(el.value||'').trim();
    if(!v){ CNT80.rasc = null; render(); focarBipe(); return; }              // Enter sem número: fica como está
    if(/^\d{1,4}([.,]\d+)?$/.test(v)) return cnt80Qtd(v);
    CNT80.rasc = null; CNT.q = v;                                              // o leitor bipou aqui dentro: é o próximo produto, não quantidade
    return cntEnter({key:'Enter', preventDefault(){}});
  };
  window.cnt80Mudou = function(el){ if(CNT80.pintando || !el.isConnected) return; const v = String(el.value||'').trim(); if(!/^\d{1,4}$/.test(v)) return; const k = alvo(), u = k>=0 && CNT.ult[k]; if(u && +v !== u.delta) cnt80Qtd(v); };

  /* v80b — bipou: o cursor vai direto para a quantidade (número selecionado: digitar substitui o 1). Desfazer não puxa. */
  const _ler = cntLer;
  cntLer = function cntLer(pid, delta){
    const r = _ler(pid, delta);
    if(!(delta < 0) && !document.getElementById('cam-v') && !document.querySelector('.cam-mira')) setTimeout(()=>{ const el = document.getElementById('cnt80-n'); if(el){ CNT80.rasc = null; el.focus(); el.select(); } }, 60);
    return r;
  };

  /* atalho no campo de bipar: número curto + Enter = quantidade do último produto */
  const _enter = cntEnter;
  cntEnter = function cntEnter(ev){
    if(ev.key==='Enter' && CNT){ const q = String(CNT.q||'').trim();
      if(/^\d{1,4}$/.test(q) && alvo()>=0 && !estAcharCodigo(q)){ ev.preventDefault(); CNT.q = ''; return cnt80Qtd(q); } }
    return _enter(ev);
  };

  const _contar = estContar;
  estContar = function estContar(){
    let h = _contar(); if(!CNT) return h;
    h = h.replace(/<span class="apagado">\(use 12 para uma caixa fechada com 12\)<\/span>/,
      '<span class="apagado">(já conta antes de bipar)</span>');
    h = h.replace('<div class="est-res" id="cnt-res">',
      `<div class="cnt80-dica"><i class="ti ti-hand-finger"></i><span>Bipou? O cursor já vai para a <b>quantidade</b>: digite o número e aperte <b>Enter</b>. Era só 1? É só bipar o próximo.</span></div><div class="est-res" id="cnt-res">`);
    const k = alvo(); if(k<0) return h;
    const u = CNT.ult[k], ini = h.indexOf('<div class="cnt-ult">'); if(ini<0) return h;
    let pos = ini;
    for(let i=0; i<=k; i++){ pos = h.indexOf('<div class="nm">', pos+1); if(pos<0) return h; }
    const fim = h.indexOf('</small></div>', pos); if(fim<0) return h;
    const val = CNT80.rasc && CNT80.rasc.uid===u.uid ? CNT80.rasc.v : String(u.delta);
    const quadro = `<div class="cnt80-qtd"><span class="cnt80-rot">Quantas peças?</span>
      <button type="button" class="cnt80-b" aria-label="Menos uma" onclick="cnt80Passo(-1)" ${u.delta<=1?'disabled':''}>−</button>
      <input id="cnt80-n" class="cnt80-n" inputmode="numeric" autocomplete="off" enterkeyhint="done" aria-label="Quantidade de peças" value="${esc(val)}"
        onfocus="if(!CNT80.semSel)this.select()" oninput="CNT80.rasc={uid:'${u.uid}',v:this.value}" onkeydown="cnt80Tecla(event,this)" onchange="cnt80Mudou(this)">
      <button type="button" class="cnt80-b" aria-label="Mais uma" onclick="cnt80Passo(1)">+</button></div>`;
    return h.slice(0, fim+14) + quadro + h.slice(fim+14);
  };

  /* a tela recarrega sozinha (envio a cada 2,5 s / colegas a cada 20 s): quem está digitando a quantidade não perde o campo */
  const _render80 = render;
  render = function(){
    const a = document.activeElement, foco = !!(a && a.id==='cnt80-n');
    let r; CNT80.pintando = true; try{ r = _render80.apply(this, arguments); } finally { CNT80.pintando = false; }
    if(foco){ const el = document.getElementById('cnt80-n');
      if(el && document.activeElement!==el){ CNT80.semSel = true; el.focus(); CNT80.semSel = false;
        if(CNT80.rasc){ const n = el.value.length; try{ el.setSelectionRange(n, n); }catch(e){} } else el.select(); } }
    return r;
  };

  const st = document.createElement('style');
  st.textContent = `.cnt-ult .nm small b{display:inline;font-size:inherit;white-space:normal}
.cnt-ult>div:has(.cnt80-qtd){flex-wrap:wrap;outline:2px solid rgba(245,181,36,.55);outline-offset:-2px}
.cnt80-qtd{display:flex;align-items:center;gap:6px;flex:none}
.cnt80-rot{font-size:12.5px;font-weight:800;opacity:.8;margin-right:2px;white-space:nowrap}
.cnt80-b{width:40px;height:40px;border-radius:12px;border:1.5px solid var(--linha,rgba(0,0,0,.15));background:#fff;color:inherit;font-size:22px;font-weight:900;line-height:1;cursor:pointer;display:grid;place-items:center;transition:transform .12s,border-color .15s,background .15s}
.cnt80-b:hover:not([disabled]){transform:translateY(-1px);border-color:var(--dourado,#F5B524);background:rgba(245,181,36,.1)}
.cnt80-b:active:not([disabled]){transform:scale(.9)} .cnt80-b[disabled]{opacity:.35;cursor:default}
.cnt80-n{width:72px;height:40px;border-radius:12px;border:2px solid var(--dourado,#F5B524);text-align:center;font:inherit;font-size:20px;font-weight:900;font-variant-numeric:tabular-nums;background:#fff;color:inherit}
.cnt80-n:focus{outline:none;box-shadow:0 0 0 4px rgba(245,181,36,.25)}
.cnt80-dica{display:flex;gap:8px;align-items:flex-start;margin-top:10px;font-size:13px;opacity:.85}
.cnt80-dica i{font-size:17px;color:var(--dourado,#F5B524);flex:none;animation:cnt80Toque 1.6s ease-in-out infinite}
@keyframes cnt80Toque{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
@media (prefers-reduced-motion: reduce){.cnt80-dica i{animation:none}}
@media(max-width:560px){.cnt80-qtd{flex:1 1 100%;justify-content:center;padding-top:4px}.cnt80-n{width:84px;height:44px}.cnt80-b{width:44px;height:44px}}`;
  document.head.appendChild(st);
})();
