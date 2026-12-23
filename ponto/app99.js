/* ═══════════ Portal Equipe Las Vegas · v99 — TRANSFERÊNCIA DE PRODUTOS ═══════════
   Pedido da Madu (23/12/2026): a transferência Bosque ↔ Centro era combinada pelo WhatsApp; tem de ser feita no sistema, clara,
   com o estoque das duas lojas certo e o registro de quem mandou, quem levou e quem recebeu.
   • Botão "Transferência de produtos" no menu, no "Mais" do celular e no Início (e Estoque › Transferir continua valendo).
   • Três abas: Enviar · Receber · Histórico.
       Enviar   → escolhe o sentido, bipa/procura os produtos (ou cola a lista) e envia: sai do estoque da origem na hora.
       Receber  → a outra loja confere peça por peça e confirma: entra no estoque do destino. O que faltar fica registrado.
       Histórico→ tudo o que foi e voltou, com linha do tempo.
   • Peças com defeito: saem do estoque de venda da origem e não entram no do destino; ficam na lista "Com defeito".
   • Caixa: fechamentos (de/até) e dinheiro. Quem recebe conta às cegas e digita o valor. Só registra: não mexe no caixa.
   • "Vai junto": o que não tem cadastro (sacolas, copos). Não mexe no estoque.
   Quem movimenta o estoque é o ESTOQUE.gs de sempre (transferir / receberTransf). O TRANSFER99.gs só guarda os campos novos
   (defeito, caixa, vai junto, quem levou, observação de quem recebeu); sem ele a tela funciona e esses campos não aparecem.
   Chave própria em Ajustes › O que a equipe vê ("Transferência de produtos"), separada de "Estoque e produtos". Começa ligada;
   desligada, some do menu, do Mais, do Início, do aviso de chegada e da aba dentro de Estoque. A administração continua vendo.
   Para desfazer: tirar a linha do app99 no app9.js. */
var TD99 = {itens:[], q:''};      // peças com defeito: {produto_id, qtd, motivo, ja}
const T99 = {aba:'', extras:[], din:null, abreDef:false, levou:'', de:'', q:'', col:null, rec:null, enviando:false, lendo:false};
const T99_VAI_JUNTO = ['Sacolas grandes','Sacolas pequenas','Copos descartáveis'];
const t99Srv = () => !!estD().transf99;
const t99On = () => typeof mod45On!=='function' || mod45On('transf');
const t99Lista = () => estD().transferencias || [];
const t99LojaDe = local => (estLocais().find(l=>l.id===local)||{}).loja || local;
const t99Nome = local => { const lj = t99LojaDe(local); return (S.boot.lojas[lj]||{}).nome || estLojaNome(local); };
const t99Transito = () => t99Lista().filter(t=>t.status==='em_transito');
const t99ParaMim = () => { const m = estMinhaLoja(); return t99Transito().filter(t=>!m || t99LojaDe(t.para)===m); };
const t99NDef = l => (l||[]).reduce((s,x)=>s+x.qtd,0);
const t99DinTit = d => [d.de?'fechamentos de caixa':'', d.valor?'dinheiro':''].filter(Boolean).join(' e ');
const t99Dias = d => !d.de ? '' : d.de===d.ate ? `do dia ${ddmm(d.de)}` : `dos dias ${ddmm(d.de)} a ${ddmm(d.ate)}`;
const t99Pl = (n, um, varios) => `${estFmt(n)} ${n===1?um:varios}`;
const t99Tam = t => [t.itens.length ? t99Pl(t.qtd_total,'peça','peças') : '', (t.extras||[]).length ? t99Pl(t.extras.length,'item sem cadastro','itens sem cadastro') : '', t99NDef(t.defeitos) ? t99NDef(t.defeitos)+' com defeito' : '', t.dinheiro ? t99DinTit(t.dinheiro) : ''].filter(Boolean).join(' + ') || '0 peças';
/* local em contagem: a equipe não vê o saldo (v74), então aqui também não se compara nada */
const t99Cego = local => !estAdmin() && (estD().cegos||[]).includes(local);
const t99Passou = i => !t99Cego(TRF.de) && TRF.itens.concat(TD99.itens.filter(d=>!d.ja)).filter(x=>x.produto_id===i.produto_id).reduce((s,x)=>s+x.qtd,0) > estQtdLocal(i.produto_id, TRF.de);

function t99Ir(aba){
  T99.aba = aba || '';
  if(estAdmin()){ S.adm.tab = 'estoque'; S.adm.estSub = 'transferir'; }
  else { S.tela = 'portal'; S.portalTab = 'transf'; S.protoAberto = null; }
  render();
}

/* ───────── a tela ───────── */
estTransferir = function estTransferir(){
  const L = estLocais(), mim = t99ParaMim(), aba = T99.aba || (mim.length && !TRF.itens.length ? 'receber' : 'enviar');
  if(!T99.de){ T99.de = 1; const meu = L.find(l=>l.loja===estMinhaLoja()); if(meu && !TRF.itens.length){ TRF.de = meu.id; TRF.para = (L.find(l=>l.id!==meu.id)||meu).id; } }
  if(!L.some(l=>l.id===TRF.de)) TRF.de = (L[0]||{}).id;
  if(!L.some(l=>l.id===TRF.para) || TRF.para===TRF.de) TRF.para = (L.find(l=>l.id!==TRF.de)||L[0]||{}).id;
  const bt = (k,ic,n,q) => `<button class="${aba===k?'on':''}" data-t99="${k}" onclick="T99.aba='${k}';render()"><i class="ti ${ic}"></i>${n}${q?`<span class="contador">${q}</span>`:''}</button>`;
  return `<div class="t99"><div class="t99-topo"><h2>Transferência de produtos</h2><p>Quem envia tira do estoque de uma loja. Quem recebe confere e coloca no estoque da outra.</p></div>
    <div class="t99-abas">${bt('enviar','ti-send','Enviar')}${bt('receber','ti-package-import','Receber',mim.length)}${bt('historico','ti-history','Histórico')}</div>
    ${({enviar:t99Enviar, receber:t99Receber, historico:t99Historico})[aba]()}</div>`;
};

function t99Enviar(){
  const L = estLocais(), pares = [];
  L.forEach(a=>L.filter(b=>b.loja!==a.loja).forEach(b=>pares.push([a.id,b.id])));
  const tot = TRF.itens.reduce((s,i)=>s+i.qtd,0), def = t99Srv() ? TD99.itens : [], passou = TRF.itens.concat(def.filter(x=>!x.ja)).filter((x,i,a)=>t99Passou(x) && a.findIndex(y=>y.produto_id===x.produto_id)===i), n = TRF.itens.length, ex = t99Srv() ? T99.extras : [], D = t99Srv() ? T99.din : null, din = D && (D.de || D.valor>0);
  const pode = (n || ex.length || def.length || din) && !(D && !din) && TRF.de!==TRF.para && !T99.enviando;
  const resumo = [n?t99Pl(tot,'peça','peças'):'', ex.length?t99Pl(ex.length,'item sem cadastro','itens sem cadastro'):'', def.length?t99NDef(def)+' com defeito':'', din?t99DinTit(D):''].filter(Boolean).join(' + ');
  return `<div class="cartao pad t99-passo"><h3><span>1</span>De onde sai e para onde vai</h3>
      <div class="t99-rotas">${pares.map(([a,b])=>`<button class="${TRF.de===a&&TRF.para===b?'on':''}" onclick="TRF.de='${a}';TRF.para='${b}';render()"><b>${esc(t99Nome(a))}</b><i class="ti ti-arrow-right"></i><b>${esc(t99Nome(b))}</b></button>`).join('')}</div></div>
    <div class="cartao pad t99-passo"><div class="linha entre quebra" style="gap:8px;margin-bottom:10px"><h3 style="margin:0"><span>2</span>Produtos</h3>
        <button class="btn p" id="t99-colar" onclick="t99ColarAbrir()"><i class="ti ti-clipboard-text"></i> Colar uma lista</button></div>
      ${estListaHtml(TRF, 'TRF', TRF.de)}
      ${passou.length?`<div class="nota warn" id="t99-passou" style="margin-top:10px"><i class="ti ti-alert-triangle"></i><div><b>${passou.length===1?'1 produto está':passou.length+' produtos estão'} acima do que o sistema tem no ${esc(t99Nome(TRF.de))}.</b> ${estAdmin()?'Você pode enviar assim, mas o saldo vai ficar negativo.':'Confira a quantidade. Se a peça está mesmo na sua mão, peça para a administração acertar o estoque antes de enviar.'}</div></div>`:''}</div>
    ${t99Srv()?`${t99DefHtml()}${t99DinHtml()}<div class="cartao pad t99-passo"><h3><span>5</span>Vai junto <small>o que não é produto do cadastro</small></h3>
      ${ex.length?`<div class="est-lst" style="margin:0 0 10px">${ex.map((x,k)=>`<div><i class="ti ti-box" style="font-size:20px"></i><div class="nm"><b>${esc(x.nome)}</b></div>
        <div class="est-step"><button aria-label="Menos" onclick="T99.extras[${k}].qtd=Math.max(1,T99.extras[${k}].qtd-1);render()">−</button><input class="inp num" inputmode="numeric" value="${x.qtd}" onchange="T99.extras[${k}].qtd=Math.max(1,estN(this.value)||1);render()"><button aria-label="Mais" onclick="T99.extras[${k}].qtd++;render()">+</button></div>
        <button class="icone" aria-label="Tirar" onclick="T99.extras.splice(${k},1);render()"><i class="ti ti-trash"></i></button></div>`).join('')}</div>`:''}
      <div class="t99-chips">${T99_VAI_JUNTO.filter(s=>!ex.some(x=>x.nome===s)).map(s=>`<button onclick="t99Extra('${s}')"><i class="ti ti-plus"></i>${s}</button>`).join('')}</div>
      <div class="linha" style="gap:8px;margin-top:10px"><input class="inp cresce" id="t99-ex" maxlength="80" placeholder="Outra coisa…" onkeydown="if(event.key==='Enter')t99Extra(this.value)"><button class="btn" onclick="t99Extra($('#t99-ex').value)">Adicionar</button></div></div>`:''}
    <div class="cartao pad t99-passo"><h3><span>${t99Srv()?6:3}</span>Enviar</h3>
      <div class="g2">${t99Srv()?`<div class="campo"><label>Quem vai levar?</label><input class="inp" id="t99-levou" maxlength="60" value="${esc(T99.levou)}" placeholder="Nome de quem leva" oninput="T99.levou=this.value"></div>`:''}
        <div class="campo"><label>Observação (se precisar)</label><input class="inp" maxlength="200" value="${esc(TRF.obs)}" oninput="TRF.obs=this.value"></div></div>
      <button class="btn pri largo" id="btn-trf" ${pode?'':'disabled'} onclick="estTransfEnviar()"><i class="ti ti-send"></i> ${T99.enviando?'Enviando…':resumo?`Enviar ${resumo} para ${esc(t99Nome(TRF.para))}`:'Escolha o que vai enviar'}</button>
      <p class="suave" style="font-size:13px;margin:10px 0 0">Ao enviar, as peças saem do estoque do ${esc(t99Nome(TRF.de))} e ficam em trânsito. Elas entram no estoque do ${esc(t99Nome(TRF.para))} quando alguém de lá confirmar o recebimento.</p></div>`;
}
function t99DefHtml(){
  const L = TD99.itens, abre = L.length || T99.abreDef;
  return `<div class="cartao pad t99-passo" id="t99-def"><div class="linha entre quebra" style="gap:8px;${abre?'margin-bottom:10px':''}"><h3 style="margin:0"><span>3</span>Peças com defeito</h3>${abre?'':`<button class="btn p" id="t99-def-ab" onclick="T99.abreDef=true;render();setTimeout(()=>$('#TD99-q')?.focus(),30)"><i class="ti ti-plus"></i> Adicionar</button>`}</div>
    ${abre?`<p class="suave" style="margin:0 0 10px;font-size:13.5px">Saem do estoque de venda e não entram no da outra loja. Coloque aqui só as com defeito.</p>${estListaHtml({itens:[], q:TD99.q}, 'TD99', TRF.de)}
    ${L.map((i,k)=>{ const p = estProd(i.produto_id); return `<div class="t99-df"><div class="linha" style="gap:10px"><i class="ti ti-alert-triangle"></i><b class="cresce">${esc(p?.nome||'?')}</b>
        <div class="est-step"><button aria-label="Menos" onclick="TD99.itens[${k}].qtd=Math.max(1,TD99.itens[${k}].qtd-1);render()">−</button><input class="inp num" inputmode="numeric" aria-label="Quantidade" value="${i.qtd}" onchange="TD99.itens[${k}].qtd=Math.max(1,estN(this.value)||1);render()"><button aria-label="Mais" onclick="TD99.itens[${k}].qtd++;render()">+</button></div>
        <button class="icone" aria-label="Tirar" onclick="TD99.itens.splice(${k},1);render()"><i class="ti ti-trash"></i></button></div>
      <input class="inp" maxlength="80" placeholder="Qual é o defeito?" value="${esc(i.motivo||'')}" oninput="TD99.itens[${k}].motivo=this.value">
      <label><input type="checkbox" ${i.ja?'checked':''} onchange="TD99.itens[${k}].ja=this.checked;render()"> Já tinha dado saída no estoque antes (não descontar de novo)</label></div>`; }).join('')}`:''}</div>`;
}
const t99Val = v => Math.round(Math.max(0, estN(/^\s*(R\$\s*)?\d{1,3}(\.\d{3})+\s*$/.test(v) ? String(v).replace(/\./g,'') : v))*100)/100;   // "1.500" é mil e quinhentos
function t99DinHtml(){
  const D = T99.din;
  return `<div class="cartao pad t99-passo" id="t99-din"><div class="linha entre quebra" style="gap:8px;${D?'margin-bottom:10px':''}"><h3 style="margin:0"><span>4</span>Fechamentos de caixa e dinheiro</h3>${D?`<button class="icone" aria-label="Tirar" onclick="T99.din=null;render()"><i class="ti ti-trash"></i></button>`:`<button class="btn p" id="t99-din-ab" onclick="T99.din={de:'',ate:'',valor:0,fim:'Depósito'};render()"><i class="ti ti-plus"></i> Adicionar</button>`}</div>
    ${D?`<div class="g2"><div class="campo"><label>Fechamentos do dia</label><input class="inp" type="date" id="t99-de" max="${hojeISO()}" value="${esc(D.de)}" onchange="T99.din.de=this.value;if(!T99.din.ate||T99.din.ate<this.value)T99.din.ate=this.value;render()"></div>
      <div class="campo"><label>até o dia</label><input class="inp" type="date" id="t99-ate" max="${hojeISO()}" value="${esc(D.ate)}" onchange="T99.din.ate=this.value;if(!T99.din.de||T99.din.de>this.value)T99.din.de=this.value;render()"></div>
      <div class="campo"><label>Dinheiro que vai junto (R$)</label><input class="inp num" id="t99-valor" inputmode="decimal" placeholder="0,00" value="${D.valor?D.valor.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2}):''}" onchange="T99.din.valor=t99Val(this.value);render()"></div>
      <div class="campo"><label>Para quê?</label><input class="inp" maxlength="60" value="${esc(D.fim)}" oninput="T99.din.fim=this.value"></div></div>
      <p class="suave" style="margin:0;font-size:13px">Quem receber vai contar o dinheiro e digitar o valor, sem ver o que você colocou. Isto registra a entrega, mas não lança a sangria nem muda o fechamento do caixa.</p>`:''}</div>`;
}
function t99Extra(nome){
  nome = String(nome||'').replace(/\s+/g,' ').trim().slice(0,80); if(!nome) return;
  const x = T99.extras.find(e=>semAcento(e.nome)===semAcento(nome)); if(x) x.qtd++; else T99.extras.push({nome, qtd:1});
  render();
}

function t99Cartao(t){
  const st = {em_transito:['warn','Em trânsito'], concluida:['ok','Concluída'], recebida:t.divergencias?.length?['bad','Recebida com diferença']:['ok','Recebida'], cancelada:['','Cancelada']}[t.status]||['',t.status];
  const quem = [`${quando(t.criada_em)}, enviada por ${esc(primeiroNome(t.por))}`, t.levado_por?`levada por ${esc(t.levado_por)}`:'', t.status==='recebida'?`recebida por ${esc(primeiroNome(t.recebida_por))}`:''].filter(Boolean).join(' · ');
  return `<button class="t99-card" onclick="estVerTransf('${t.id}')"><div class="cresce"><b>${esc(t99Nome(t.de))} <i class="ti ti-arrow-right"></i> ${esc(t99Nome(t.para))}</b><small>${quem}</small><small>${t99Tam(t)}</small></div><span class="selo ${st[0]}">${st[1]}</span><i class="ti ti-chevron-right apagado"></i></button>`;
}
function t99Receber(){
  const mim = t99ParaMim(), minha = estMinhaLoja(), saindo = minha ? t99Transito().filter(t=>!mim.includes(t)) : [];
  return `<div class="linha entre quebra" style="gap:8px;margin:0 0 10px"><h3 class="t99-h">Chegando ${minha?'para a loja '+esc(S.boot.lojas[minha]?.nome||''):'nas lojas'}</h3>
      <button class="btn p" id="t99-atu" onclick="t99Atualizar()" ${T99.lendo?'disabled':''}><i class="ti ti-refresh"></i> ${T99.lendo?'Atualizando…':'Atualizar'}</button></div>
    ${mim.map(t=>t99Cartao(t).replace('<i class="ti ti-chevron-right apagado"></i>','<span class="btn pri p">Conferir</span>')).join('') || `<div class="cartao pad suave">Nada para receber agora. Quando a outra loja enviar, aparece aqui e no Início.</div>`}
    ${saindo.length?`<h3 class="t99-h" style="margin-top:20px">Enviadas, esperando a outra loja conferir</h3>${saindo.map(t99Cartao).join('')}`:''}`;
}
async function t99Atualizar(){
  if(T99.lendo) return; T99.lendo = true; render();
  try{
    if(estAdmin()){ const a = S.adm, d = await api('admDados', a.cred); if(S.adm===a) a.dados = d; }
    else { const s = S.sess, d = await api('dados', {eid:s.eid, ...s.cred}); if(S.sess===s) s.dados = d; }
  }catch(e){ toast(erroRede(e)?'Sem conexão com a internet. Tente de novo.':e.message, true); }
  finally{ T99.lendo = false; render(); }
}
function t99HistLinhas(){
  const q = semAcento(T99.q.trim());
  const L = t99Lista().filter(t=>!q || semAcento([t.por,t.recebida_por,t.levado_por,t.obs,t.obs_receb,...t.itens.map(i=>i.produto),...(t.defeitos||[]).map(x=>x.produto+' com defeito'),t.dinheiro?t99DinTit(t.dinheiro):'',...(t.extras||[]).map(x=>x.nome)].join(' ')).includes(q));
  return L.map(t99Cartao).join('') || `<div class="cartao pad suave">${q?'Nenhuma transferência com esse nome.':'Nenhuma transferência ainda.'}</div>`;
}
function t99DefLista(){
  const L = estD().defeitos99||[]; if(!L.length) return '';
  return `<details class="cartao pad t99-dfl" ${T99.dfAberta?'open':''} ontoggle="T99.dfAberta=this.open"><summary><i class="ti ti-alert-triangle"></i> <b>Com defeito, fora da venda: ${t99Pl(t99NDef(L),'peça','peças')}</b></summary>
    ${L.map((x,k)=>`<div class="t99-dfi"><div class="cresce"><b>${estFmt(x.qtd)} × ${esc(x.produto)}</b><small>Na loja ${esc(t99Nome(x.local))} desde ${ddmm(String(x.em).slice(0,10))}${x.motivo?' · '+esc(x.motivo):''}</small></div>${estAdmin()?`<select class="inp" aria-label="O que foi feito" onchange="t99Baixa(${k},this)"><option value="">O que foi feito?</option>${Object.entries(estD().baixas99||{}).map(([c,n])=>`<option value="${c}">${esc(n)}</option>`).join('')}</select>`:''}</div>`).join('')}
    ${estAdmin()?'':'<p class="suave" style="margin:8px 0 0;font-size:13px">A administração decide o que fazer com cada uma.</p>'}</details>`;
}
async function t99Baixa(k, sel){
  const x = (estD().defeitos99||[])[k], como = sel.value; if(!x || !como) return;
  if(!confirm(`${estFmt(x.qtd)} × ${x.produto}\n\n${estD().baixas99[como]}?`)){ sel.value = ''; return; }
  sel.disabled = true;
  try{ estAposSalvar(await estApi('defeitoBaixa', {id:x.t, n:x.n, como})); render(); toast('Registrado ✔'); }
  catch(e){ toast(e.message, true); sel.disabled = false; sel.value = ''; }
}
function t99Historico(){
  return `${t99DefLista()}<input class="inp" style="margin-bottom:10px" placeholder="Procurar por produto ou pessoa…" value="${esc(T99.q)}" oninput="T99.q=this.value;$('#t99-hist').innerHTML=t99HistLinhas()">
    <div id="t99-hist">${t99HistLinhas()}</div><p class="suave" style="font-size:13px">Aparecem as transferências dos últimos ${estAdmin()?60:20} dias e todas as que estão em trânsito.</p>`;
}

/* ───────── enviar ───────── */
estTransfEnviar = async function estTransfEnviar(){
  if(T99.enviando) return;
  T99.enviando = true; TRF.uid = TRF.uid || ('t'+Date.now()+Math.floor(Math.random()*1e4)); render();
  try{
    const pac = {uid:TRF.uid, de:TRF.de, para:TRF.para, itens:TRF.itens, obs:TRF.obs};
    if(t99Srv()) Object.assign(pac, {extras:T99.extras, defeitos:TD99.itens, dinheiro:T99.din, levado_por:T99.levou.trim()});
    const d = await estApi('transferir', pac); estAposSalvar(d);
    TRF.itens = []; TRF.obs = ''; TRF.q = ''; TRF.uid = null; T99.extras = []; T99.levou = ''; T99.din = null; T99.abreDef = false; TD99.itens = []; TD99.q = ''; T99.enviando = false;
    render(); if(d.transfFeita) t99Avisar(d.transfFeita);
  }catch(e){ T99.enviando = false; render(); toast(erroRede(e)?'Sem conexão. Toque em Enviar de novo: não duplica.':e.message, true); }
};
function t99Texto(t){
  return [`*📦 TRANSFERÊNCIA: ${t99Nome(t.de).toUpperCase()} ➡ ${t99Nome(t.para).toUpperCase()}*`, `Enviada por ${t.por}, ${quando(t.criada_em)}`, t.levado_por?`Levada por ${t.levado_por}`:'', '',
    ...t.itens.map(i=>`- ${estFmt(i.qtd)} ${i.produto}`), ...(t.defeitos||[]).map(x=>`- ${estFmt(x.qtd)} ${x.produto} (com defeito)`), ...(t.extras||[]).map(x=>`- ${estFmt(x.qtd)} ${x.nome}`), t.dinheiro?.de?`- Fechamentos de caixa ${t99Dias(t.dinheiro)}`:'', t.dinheiro?.valor?'- Dinheiro (valor registrado no portal)':'', '', t.obs?`Obs.: ${t.obs}`:'', '_Quando chegar, confira no portal: Transferência de produtos › Receber._'].filter((x,i,a)=>x!=='' || (i && a[i-1]!=='')).join('\n');
}
function t99Avisar(t){
  T99.msg = t99Texto(t);
  $('#modal').innerHTML = `<div class="veu" onclick="if(event.target===this)fecharModal()"><div class="modal">
    <div class="modal-t"><h3 class="cresce">Enviada ✔</h3><button class="icone" aria-label="Fechar" onclick="fecharModal()"><i class="ti ti-x"></i></button></div>
    <div class="modal-c"><p style="margin:0 0 6px"><b>${t99Tam(t)}</b> a caminho da loja ${esc(t99Nome(t.para))}.</p>
      <p class="suave" style="margin:0 0 14px;font-size:14px">O aviso para conferir já aparece no portal de lá. Se quiser, avise também no grupo.</p>
      <div class="linha quebra" style="gap:8px"><button class="btn pri" onclick="fecharModal()">Pronto</button><button class="btn" onclick="opZap(T99.msg)"><i class="ti ti-brand-whatsapp"></i> Avisar no WhatsApp</button><button class="btn" onclick="opCopiar(T99.msg,'Lista copiada ✔')"><i class="ti ti-copy"></i> Copiar</button></div></div></div></div>`;
}

/* ───────── ver / conferir ───────── */
estVerTransf = function estVerTransf(id){
  const t = t99Lista().find(x=>x.id===id); if(!t) return;
  const aberta = t.status==='em_transito', ex = t.extras||[], df = t.defeitos||[], D = t.dinheiro, veDin = !aberta || estAdmin();
  T99.rec = {id, L:[...t.itens.map(i=>({pid:i.produto_id, nome:i.produto, env:i.qtd, q:i.qtd, ok:false})), ...df.map((x,n)=>({d:n, dpid:x.produto_id, motivo:x.motivo, nome:x.produto, env:x.qtd, q:x.qtd, ok:false})), ...ex.map((x,n)=>({n, nome:x.nome, env:x.qtd, q:x.qtd, ok:false}))], obs:'', fech:false, contou:''};
  const passo = (ic, tit, sub, feito) => `<li class="${feito?'ok':''}"><i class="ti ${ic}"></i><div><b>${tit}</b><small>${sub}</small></div></li>`;
  const linha = `<ol class="t99-linha">${passo('ti-send','Enviada por '+esc(t.por), quando(t.criada_em)+(t.obs&&t.status!=='cancelada'?' · '+esc(t.obs):''), true)}
    ${t.levado_por?passo('ti-truck','Levada por '+esc(t.levado_por),'do '+esc(t99Nome(t.de))+' para o '+esc(t99Nome(t.para)), true):''}
    ${t.status==='cancelada'?passo('ti-x','Cancelada por '+esc(t.recebida_por), quando(t.recebida_em)+' · '+esc(t.obs), true)
      : aberta?passo('ti-package','Falta receber','A loja '+esc(t99Nome(t.para))+' ainda não conferiu', false)
      : passo('ti-check','Recebida por '+esc(t.recebida_por), quando(t.recebida_em)+(t.obs_receb?' · '+esc(t.obs_receb):''), true)}</ol>`;
  const dif = (t.divergencias||[]);
  $('#modal').innerHTML = `<div class="veu" onclick="if(event.target===this)fecharModal()"><div class="modal largo">
    <div class="modal-t"><h3 class="cresce">${esc(t99Nome(t.de))} → ${esc(t99Nome(t.para))}</h3><button class="icone" aria-label="Fechar" onclick="fecharModal()"><i class="ti ti-x"></i></button></div>
    <div class="modal-c">${linha}
      ${aberta ? `<div class="linha entre quebra" style="gap:8px;margin:4px 0 8px"><b ${T99.rec.L.length?'':'hidden'}>Marque o que chegou <span class="suave" id="t99-n"></span></b><button class="btn p" id="t99-todos" onclick="T99.rec.L.forEach(x=>x.ok=true);t99RecPintar()">Marcar tudo</button></div>
        <div id="t99-rec"></div>
        ${D?`<div class="t99-cx"><b>Do caixa</b>${D.de?`<label><input type="checkbox" id="t99-fech" onchange="T99.rec.fech=this.checked"> Recebi os fechamentos ${t99Dias(D)}</label>`:''}
          ${D.valor?`<div class="campo" style="margin:8px 0 0"><label>Conte o dinheiro${D.fim?' ('+esc(D.fim.toLowerCase())+')':''} e digite quanto chegou (R$)</label><input class="inp num" id="t99-contou" inputmode="decimal" placeholder="0,00" oninput="T99.rec.contou=this.value"></div>${veDin?`<small>Enviado: ${brl2(D.valor)}</small>`:''}`:''}</div>`:''}
        <div class="campo" style="margin-top:12px${t99Srv()?'':';display:none'}"><label>Observação de quem recebe (se precisar)</label><input class="inp" maxlength="200" placeholder="ex.: veio uma peça com a caixa aberta" oninput="T99.rec.obs=this.value"></div>
        <div class="linha quebra" style="gap:8px;margin-top:12px"><button class="btn pri" id="btn-rcb" onclick="estReceberTransf()"><i class="ti ti-check"></i> Confirmar recebimento</button>
        ${estAdmin()?`<button class="btn" style="color:var(--bad)" onclick="estCancelarTransfUI('${t.id}')"><i class="ti ti-arrow-back-up"></i> Cancelar (volta para a origem)</button>`:''}</div>`
      : `${dif.length?`<div class="nota warn" style="margin-bottom:10px"><i class="ti ti-alert-triangle"></i><div><b>Chegou com diferença:</b> ${dif.map(x=>`${esc(x.produto)}${x.fech?' não chegaram':x.dinheiro?`: enviado ${brl2(x.enviado)}, contado ${brl2(x.recebido)}`:`${x.defeito?' com defeito':''} (foram ${estFmt(x.enviado)}, chegaram ${estFmt(x.recebido)})`}`).join('; ')}.${dif.some(x=>!x.extra)?` As peças que faltaram saíram do estoque do ${esc(t99Nome(t.de))} e não entraram no do ${esc(t99Nome(t.para))}. ${estAdmin()?'Se elas ficaram em uma das lojas, acerte em Estoque › Saldo por local.':'Se elas aparecerem, avise a administração.'}`:''}</div></div>`:''}
        <div class="tabela t99-tab"><table><thead><tr><th>Item</th><th>Enviado</th>${t.status==='recebida'?'<th>Chegou</th>':''}</tr></thead><tbody>
        ${t.itens.map(i=>{ const dv = dif.find(x=>x.produto===i.produto && !x.extra); return `<tr><td>${esc(i.produto)}</td><td class="n num">${estFmt(i.qtd)}</td>${t.status==='recebida'?`<td class="n num" style="${dv?'color:var(--bad);font-weight:800':''}">${estFmt(dv?dv.recebido:i.qtd)}</td>`:''}</tr>`; }).join('')}
        ${df.map(x=>`<tr><td>${esc(x.produto)} <span class="selo warn">com defeito</span>${x.motivo?`<br><small class="suave">${esc(x.motivo)}</small>`:''}${x.baixa?`<br><small class="suave">${esc((estD().baixas99||{})[x.baixa.como]||'')}, ${quando(x.baixa.em)}</small>`:''}</td><td class="n num">${estFmt(x.qtd)}</td>${t.status==='recebida'?`<td class="n num" style="${x.recebido!==x.qtd?'color:var(--bad);font-weight:800':''}">${estFmt(x.recebido)}</td>`:''}</tr>`).join('')}
        ${D?.de?`<tr><td>Fechamentos de caixa ${t99Dias(D)}</td><td class="n">Sim</td>${t.status==='recebida'?`<td class="n">${D.fech_ok?'Sim':'<b style="color:var(--bad)">Não</b>'}</td>`:''}</tr>`:''}
        ${D?.valor?`<tr><td>Dinheiro${D.fim?` <small class="suave">${esc(D.fim)}</small>`:''}</td><td class="n num">${brl2(D.valor)}</td>${t.status==='recebida'?`<td class="n num" style="${D.recebido!==D.valor?'color:var(--bad);font-weight:800':''}">${brl2(D.recebido)}</td>`:''}</tr>`:''}
        ${ex.map(x=>`<tr><td>${esc(x.nome)} <small class="suave">sem cadastro</small></td><td class="n num">${estFmt(x.qtd)}</td>${t.status==='recebida'?`<td class="n num" style="${x.recebido!=null&&x.recebido!==x.qtd?'color:var(--bad);font-weight:800':''}">${estFmt(x.recebido??x.qtd)}</td>`:''}</tr>`).join('')}</tbody></table></div>`}
    </div></div></div>`;
  if(aberta) t99RecPintar();
};
function t99RecPintar(){
  const R = T99.rec, el = $('#t99-rec'); if(!R || !el) return;
  el.innerHTML = R.L.map((x,k)=>{ const p = x.pid ? estProd(x.pid) : null; return `<div class="t99-it ${x.ok?'ok':''} ${x.q!==x.env?'dif':''}">
    <button class="t99-ck" role="checkbox" aria-checked="${x.ok}" aria-label="${esc(x.nome)}" onclick="T99.rec.L[${k}].ok=!T99.rec.L[${k}].ok;t99RecPintar()"><i class="ti ${x.ok?'ti-check':''}"></i></button>
    <div class="nm" onclick="T99.rec.L[${k}].ok=!T99.rec.L[${k}].ok;t99RecPintar()"><b>${esc(x.nome)}</b><small>${x.d!=null?`<b style="color:var(--warn)">com defeito</b>${x.motivo?': '+esc(x.motivo):''} · deixe separada da venda`:x.pid?esc(p?.codigo||p?.sku||''):'sem cadastro'}${x.q!==x.env?` · <b style="color:var(--bad)">faltou ${estFmt(Math.round((x.env-x.q)*1000)/1000)}</b>`:''}</small></div>
    <div class="est-step"><button aria-label="Menos" onclick="t99RecQ(${k},T99.rec.L[${k}].q-1)">−</button><input class="inp num" inputmode="numeric" aria-label="Quantas chegaram" value="${estFmt(x.q)}" onfocus="this.select()" onchange="t99RecQ(${k},estN(this.value))"><button aria-label="Mais" ${x.q>=x.env?'disabled':''} onclick="t99RecQ(${k},T99.rec.L[${k}].q+1)">+</button></div><small class="t99-de">de ${estFmt(x.env)}</small></div>`; }).join('');
  const n = R.L.filter(x=>x.ok).length; $('#t99-n').textContent = `${n} de ${R.L.length}`;
  $('#t99-todos').style.display = n===R.L.length ? 'none' : '';
}
function t99RecQ(k, q){
  const x = T99.rec.L[k]; if(q > x.env) toast(`Só foram enviadas ${estFmt(x.env)}. Se chegou a mais, escreva na observação e avise a administração.`, true);
  x.q = Math.max(0, Math.min(x.env, q)); x.ok = true; t99RecPintar();
}
estReceberTransf = async function estReceberTransf(){
  const R = T99.rec, t = t99Lista().find(x=>x.id===R.id); if(!t) return;
  const falta = R.L.filter(x=>!x.ok).length, minha = estMinhaLoja();
  if(minha && t99LojaDe(t.para)!==minha && !confirm(`Você está na loja ${S.boot.lojas[minha]?.nome||minha} e essa mercadoria vai para o ${t99Nome(t.para)}.\n\nEla já chegou lá e foi conferida?`)) return;
  if(falta && !confirm(`Falta marcar ${falta===1?'1 item':falta+' itens'}.\n\nConfirmar que chegou tudo mesmo assim?`)) return;
  const D = t.dinheiro, contou = t99Val(R.contou);
  if(D?.valor){
    if(!String(R.contou).trim()){ $('#t99-contou')?.focus(); return toast('Conte o dinheiro e digite o valor que chegou', true); }
    if(contou!==D.valor && !confirm(`O valor que você digitou (${brl2(contou)}) não bate com o que foi enviado. Conte de novo.\n\nJá recontou? OK registra a diferença. Cancelar volta para corrigir.`)) return;
  }
  if(D?.de && !R.fech && !confirm('Você não marcou os fechamentos de caixa.\n\nConfirmar que eles NÃO chegaram?')) return;
  const b = $('#btn-rcb'); b.disabled = true; b.textContent = 'Gravando…';
  try{
    const pac = {id:R.id, itens:R.L.filter(x=>x.pid).map(x=>({produto_id:x.pid, qtd:x.q}))};
    if(t99Srv()) Object.assign(pac, {extras:R.L.filter(x=>x.n!=null).map(x=>x.q), defeitos:R.L.filter(x=>x.d!=null).map(x=>x.q), dinheiro:D?.valor?contou:null, fechamentos:!!R.fech, obs_receb:R.obs.trim()});
    const d = await estApi('receberTransf', pac); estAposSalvar(d); fecharModal(); render();
    toast(d.transfFeita?.divergencias?.length ? 'Recebida ✔ A diferença ficou registrada' : t.itens.length ? `Recebida ✔ Estoque do ${t99Nome(t.para)} atualizado` : 'Recebida ✔');
  }catch(e){ toast(erroRede(e)?'Sem conexão com a internet. Tente de novo.':e.message, true); b.disabled = false; b.innerHTML = '<i class="ti ti-check"></i> Confirmar recebimento'; }
};

/* ───────── colar uma lista: o portal procura cada produto e a pessoa confere antes de entrar ───────── */
const T99_VAZIAS = new Set(['de','da','do','das','dos','com','para','pra','e','em','a','o','un','und','unid','unidade','unidades','diversos','diversas','variados','variadas','peca','pecas']);
const t99Pal = s => semAcento(s).split(/[^a-z0-9]+/).filter(w=>w.length>1 && !T99_VAZIAS.has(w)).map(w=>w.length>4 ? w.replace(/oes$/,'ao').replace(/ais$/,'al').replace(/eis$/,'el').replace(/s$/,'') : w);
function t99Igual(a, b){
  if(a===b) return 1;
  if(a.length>3 && b.length>3 && (a.startsWith(b) || b.startsWith(a))) return .85;
  if(a.length<5 || b.length<5 || Math.abs(a.length-b.length)>1) return 0;
  let i = 0, x = a.length, y = b.length; while(a[i]===b[i]) i++; while(x>i && y>i && a[x-1]===b[y-1]){ x--; y--; }
  return Math.max(x-i, y-i) <= 1 ? .8 : 0;                 // uma letra trocada, a mais ou a menos
}
function t99Procurar(nome, idx){
  const Q = [...new Set(t99Pal(nome))]; if(!Q.length) return [];
  /* palavra rara no cadastro ("suculenta") pesa mais que palavra comum ("gel") */
  const peso = Q.map(w=>Math.log(1 + idx.length/(1 + idx.filter(p=>p.w.some(x=>t99Igual(w,x))).length))), soma = peso.reduce((a,b)=>a+b,0);
  return idx.map(p=>{ let s = 0, m = 0; Q.forEach((w,i)=>{ const k = Math.max(0, ...p.w.map(x=>t99Igual(w,x))); if(k){ s += k*peso[i]; m++; } }); return {id:p.id, n:s/soma*.9 + m/Math.max(Q.length,p.w.length)*.1}; })
    .filter(x=>x.n>.3).sort((a,b)=>b.n-a.n).slice(0,5);
}
function t99Ler(txt){
  const idx = pdvD().produtos.filter(p=>p.ativo!==false).map(p=>({id:p.id, w:t99Pal(p.nome)})), linhas = [], r = {linhas, rota:null, din:null, obs:''};
  const local = s => { const a = semAcento(s); return estLocais().find(l=>a.includes(semAcento(t99Nome(l.id)))); };
  let o = null, d = null;
  String(txt||'').split(/\r?\n/).forEach(l0=>{
    const l = l0.replace(/[*_~\u200e\u200f\u2060-\u206f\ufe0f]/g,'').trim(); if(!l) return;
    const s = semAcento(l), marc = /^[-–—•·▪◦✅☑]/.test(l);
    const seta = l.split(/➡|→|➜|>|\bpara\b/i);
    if(!marc && !/^\d/.test(l) && seta.length===2 && local(seta[0]) && local(seta[1])){ o = local(seta[0]); d = local(seta[1]); return; }
    if(/origem\s*:/.test(s)){ o = local(l)||o; return; } if(/destino\s*:/.test(s)){ d = local(l)||d; return; }
    const semMarca = l.replace(/^[-–—•·▪◦✅☑\s]+/,'');
    if(/^(separad|conferid|enviad|levad)[oa]s?\b/i.test(semMarca)){ r.obs = [r.obs, semMarca].filter(Boolean).join(' · ').slice(0,200); return; }
    if(t99Srv() && (/r\$/i.test(l) || /\bfechamentos?\b|\bdinheiro\b/.test(s))){ r.din = t99LerDin(semMarca, r.din); return; }
    const def = /\bdefeito|\bdefeituos/.test(s);
    let t = semMarca.replace(/[\s(–-]*\b(com|c\/)?\s*defeito\w*\b\s*\)?/i,''), q = 1, m, num = true;
    if((m = t.match(/^(\d{1,4})\s*(?:x|un|und|unid|unidades?|p[cç]s?|pe[cç]as?)?[\s.:)-]+(?=\S)(.+)$/i))){ q = Number(m[1]); t = m[2]; }
    else if((m = t.match(/^(.+?)[\s:-]+(?:x\s*)?(\d{1,3})\s*(?:x|un|und|unid|unidades?|p[cç]s?|pe[cç]as?)?$/i)) && marc){ q = Number(m[2]); t = m[1]; }
    else num = false;
    if(!num && !marc) return;                              // conversa, título, assinatura
    t = t.replace(/[\s.;,]+$/,''); if(!t || !q) return;
    const c = t99Procurar(t, idx), certo = c[0] && c[0].n>=.8 && (!c[1] || c[0].n-c[1].n>=.08);
    linhas.push({txt:t, q, cand:c.map(x=>x.id), picks:certo?[{id:c[0].id, q}]:[], certo, busca:'', junto:!c.length && !num && !def && t99Srv(), def, fora:def && !t99Srv()});
  });
  if(o && d && o.id!==d.id) r.rota = [o.id, d.id];
  return r;
}
function t99LerDin(l, antes){                               // "Fechamentos de caixa dos dias 17 a 22 – R$ 640,00 para depósito."
  const D = antes || {de:'', ate:'', valor:0, fim:'Depósito'}, hoje = hojeISO(), v = l.match(/r\$\s*(\d[\d.]*(?:,\d{1,2})?)/i);
  if(v) D.valor = Math.round((D.valor + t99Val(v[1].replace(/\.$/,'')))*100)/100;
  if(/fechamento/i.test(l)){
    const m = l.replace(/r\$.*$/i,'').match(/(\d{1,2})(?:\/(\d{1,2}))?(?:\s*(?:a|at[eé]|e|-|–)\s*(\d{1,2})(?:\/(\d{1,2}))?)?/);
    const dia = (d, mes) => { let a = +hoje.slice(0,4), k = mes ? +mes : +hoje.slice(5,7); const iso = () => `${a}-${String(k).padStart(2,'0')}-${String(d).padStart(2,'0')}`; if(iso()>hoje){ if(mes) a--; else if(--k<1){ k = 12; a--; } } const x = iso(); return +d>=1 && +d<=31 && k<=12 && isoD(dt(x))===x ? x : ''; };
    D.ate = m ? dia(m[3]||m[1], m[4]||m[2]) : hoje; D.de = m ? dia(m[1], m[2]||m[4]) : hoje; if(!D.de || D.de>D.ate) D.de = D.ate;
  }
  return D;
}
function t99ColarAbrir(){
  T99.col = null;
  $('#modal').innerHTML = `<div class="veu"><div class="modal largo"><div class="modal-t"><h3 class="cresce">Colar uma lista</h3><button class="icone" aria-label="Fechar" onclick="fecharModal()"><i class="ti ti-x"></i></button></div>
    <div class="modal-c" id="t99-col"><p class="suave" style="margin:0 0 10px;font-size:14px">Cole a lista com a quantidade na frente, um produto por linha. O portal procura cada um no cadastro e você confere antes de enviar.</p>
      <textarea class="inp" id="t99-txt" rows="10" placeholder="- 05 Gel deslizante&#10;- 02 Dados do prazer"></textarea>
      <button class="btn pri largo" style="margin-top:10px" onclick="t99ColarLer()"><i class="ti ti-search"></i> Procurar os produtos</button></div></div></div>`;
  setTimeout(()=>$('#t99-txt')?.focus(), 50);
}
function t99ColarLer(){
  const r = t99Ler($('#t99-txt').value);
  if(!r.linhas.length && !r.din) return toast('Não achei nenhum item. Coloque a quantidade na frente de cada produto.', true);
  T99.col = r; t99ColarPintar(); const c = document.querySelector('#modal .modal'); if(c) c.scrollTop = 0;
}
const t99Falta = x => !x.fora && !x.junto && !x.picks.length;
function t99ColarPintar(){
  const C = T99.col, el = $('#t99-col'); if(!C || !el) return;
  const falta = C.linhas.filter(t99Falta).length, vai = C.linhas.filter(x=>!x.fora && (x.junto || x.picks.length)).length + (C.din?1:0), de = C.rota ? C.rota[0] : TRF.de;
  const tem = id => t99Cego(de) ? '' : ` · tem ${estFmt(estQtdLocal(id,de))}`;
  el.innerHTML = `<div class="nota ${falta?'warn':'ok'}" id="t99-res"><i class="ti ${falta?'ti-hand-click':'ti-check'}"></i><div>${falta?`<b>Falta escolher ${falta===1?'1 item':falta+' itens'}.</b> Toque no produto certo.`:'<b>Tudo escolhido.</b> Confira e adicione.'}${C.rota?` Sentido da lista: ${esc(t99Nome(C.rota[0]))} → ${esc(t99Nome(C.rota[1]))}.`:''}</div></div>
    ${C.linhas.map((x,k)=>{ const soma = x.picks.reduce((s,p)=>s+p.q,0), ids = [...new Set([...x.picks.map(p=>p.id), ...(x.certo && !x.abre ? [] : x.busca.trim().length>1 ? estBuscarNome(x.busca,6).map(p=>p.id) : x.cand)])];
      return `<div class="t99-l ${x.fora?'fora':t99Falta(x)?'pend':'ok'}" data-k="${k}"><div class="linha" style="gap:8px"><b class="cresce">${estFmt(x.q)} × ${esc(x.txt)}${x.def?' <span class="selo warn">com defeito</span>':''}</b>${x.fora?`<button class="btn p" onclick="t99L(${k}).fora=false;t99ColarPintar()">Voltar</button>`:`<button class="icone" aria-label="Não enviar este item" title="Não enviar este item" onclick="t99L(${k}).fora=true;t99ColarPintar()"><i class="ti ti-x"></i></button>`}</div>
        ${x.fora?`<small class="suave">Não vai nesta transferência${x.def&&!t99Srv()?': peça com defeito ainda não dá para registrar aqui':''}</small>`:x.junto?`<small>Vai junto, sem cadastro. <button class="t99-lk" onclick="t99L(${k}).junto=false;t99ColarPintar()">É um produto</button></small>`:`
        <div class="t99-ops">${ids.map(id=>{ const p = estProd(id), pk = x.picks.find(y=>y.id===id); if(!p) return ''; return `<div class="${pk?'on':''}"><button class="t99-op" onclick="t99Pega(${k},'${id}')"><i class="ti ${pk?'ti-circle-check-filled':'ti-circle'}"></i><span>${esc(p.nome)}<small>${esc(p.codigo||p.sku||'')}${tem(id)}</small></span></button>${pk&&x.picks.length>1?`<input class="inp num" inputmode="numeric" aria-label="Quantidade" value="${estFmt(pk.q)}" onchange="t99L(${k}).picks.find(y=>y.id==='${id}').q=Math.max(1,estN(this.value)||1);t99ColarPintar()">`:''}</div>`; }).join('')}</div>
        ${x.picks.length>1 && soma!==x.q?`<small style="color:var(--warn);font-weight:700">Somando ${estFmt(soma)}, e a lista diz ${estFmt(x.q)}.</small>`:''}
        ${x.certo && !x.abre?`<button class="t99-lk" onclick="t99L(${k}).abre=true;t99ColarPintar()">Não é esse, ou tem mais de um</button>`
          :`<div class="linha quebra" style="gap:8px"><input class="inp cresce t99-b" id="t99-b${k}" value="${esc(x.busca)}" placeholder="Procurar outro nome…" oninput="t99Busca(${k},this)">${t99Srv()&&!x.def?`<button class="btn p" onclick="t99L(${k}).junto=true;t99L(${k}).picks=[];t99ColarPintar()">Não tem cadastro</button>`:''}</div>`}`}</div>`; }).join('')}
    ${C.din?`<div class="t99-l ok"><b>Do caixa: ${t99DinTit(C.din)}</b><br><small>${[t99Dias(C.din), C.din.valor?brl2(C.din.valor):''].filter(Boolean).join(' · ')}. Dá para corrigir na próxima tela.</small></div>`:''}${C.obs?`<div class="t99-l ok"><b>Observação</b><br><small>${esc(C.obs)}</small></div>`:''}
    <div class="t99-pe"><button class="btn pri largo" id="t99-por" ${falta||!vai?'disabled':''} onclick="t99ColarPor()">${falta?`Falta escolher ${falta}`:`Adicionar ${t99Pl(vai,'item','itens')}`}</button></div>`;
}
const t99L = k => T99.col.linhas[k];
function t99Pega(k, id){
  const x = t99L(k), i = x.picks.findIndex(p=>p.id===id);
  if(i>=0) x.picks.splice(i,1); else x.picks.push({id, q:Math.max(1, x.q - x.picks.reduce((s,p)=>s+p.q,0))});
  if(x.picks.length===1) x.picks[0].q = x.q;
  if(!x.picks.length) x.abre = true;
  t99ColarPintar();
}
function t99Busca(k, inp){ t99L(k).busca = inp.value; clearTimeout(T99.tb); T99.tb = setTimeout(()=>{ const foco = document.activeElement===inp, pos = inp.selectionStart; t99ColarPintar(); const n = $('#t99-b'+k); if(n && foco){ n.focus(); n.setSelectionRange(pos,pos); } }, 220); }
function t99ColarPor(){
  const C = T99.col; if(C.rota){ TRF.de = C.rota[0]; TRF.para = C.rota[1]; }
  C.linhas.filter(x=>!x.fora).forEach(x=>{
    if(x.junto){ const e = T99.extras.find(y=>semAcento(y.nome)===semAcento(x.txt)); if(e) e.qtd += x.q; else T99.extras.push({nome:x.txt.slice(0,80), qtd:x.q}); }
    else x.picks.forEach(p=>{ const L = x.def ? TD99.itens : TRF.itens, i = L.find(y=>y.produto_id===p.id); if(i) i.qtd += p.q; else L.push({produto_id:p.id, qtd:p.q}); });
  });
  if(C.din) T99.din = C.din; if(C.obs) TRF.obs = [TRF.obs, C.obs].filter(Boolean).join(' · ').slice(0,200);
  T99.col = null; T99.aba = 'enviar'; fecharModal(); render(); toast('Lista adicionada ✔ Confira e toque em Enviar');
}

/* ───────── aviso de chegada (Início e tela do ponto) abre direto em Receber ───────── */
opChegandoCard = function opChegandoCard(loja){
  if(!S.sess?.dados?.estoque || !t99On()) return '';
  const em = t99Transito().filter(t=>t99LojaDe(t.para)===loja); if(!em.length) return '';
  return `<div class="op-card op-alerta"><h3>📦 Chegou mercadoria para conferir</h3><div class="sub">${em.map(t=>`${t99Tam(t)} da loja ${esc(t99Nome(t.de))}, enviada por ${esc(primeiroNome(t.por))}`).join('<br>')}</div>
    <button class="btn p" style="margin-top:8px" onclick="t99Ir('receber')"><i class="ti ti-package-import"></i> Conferir agora</button></div>`;
};
/* administração: chegou com diferença ontem ou hoje */
const _opAlertasV99 = opAlertas;
opAlertas = function opAlertas(){
  const A = _opAlertasV99.apply(this, arguments);
  if(typeof ger98On==='function' && ger98On()) return A;
  const L = t99Lista().filter(t=>t.status==='recebida' && t.divergencias?.length && String(t.recebida_em).slice(0,10) >= addDays(hojeISO(),-1));
  if(L.length) A.push({c:'warn', i:'ti-truck', t:L.length===1?'1 transferência chegou com diferença':`${L.length} transferências chegaram com diferença`, s:L.map(t=>`${t99Nome(t.de)} → ${t99Nome(t.para)}, recebida por ${primeiroNome(t.recebida_por)}`).join(' · '), go:()=>{ T99.aba = 'historico'; S.adm.tab = 'estoque'; S.adm.estSub = 'transferir'; }});
  return A;
};

/* ───────── botão no menu, no "Mais" e no Início ───────── */
(function(){ const g = GRUPOS_PORTAL.find(x=>x.k.includes('estoque')); if(g && !g.k.includes('transf')) g.k.splice(g.k.indexOf('estoque')+1, 0, 'transf'); NOMES12.portal.transf = 'Transferência de produtos'; })();
const _telaPortalV99 = telaPortal;
telaPortal = function telaPortal(){
  if(!t99On()){ if(S.portalTab==='transf') S.portalTab = 'inicio'; return _telaPortalV99.apply(this, arguments); }
  const aqui = S.portalTab==='transf', marca = '<!--t99-->'; let h;
  if(aqui){
    const orig = portalAtalhos; S.portalTab = 'atalhos'; portalAtalhos = () => marca;
    try{ h = _telaPortalV99.apply(this, arguments); } finally { portalAtalhos = orig; S.portalTab = 'transf'; }
    const i = h.indexOf(marca); if(i>=0) h = h.slice(0,i) + estTransferir() + h.slice(i+marca.length);
    h = h.replace(`class="aba on" style="flex:0 0 auto" onclick="S.portalTab='atalhos'`, `class="aba " style="flex:0 0 auto" onclick="S.portalTab='atalhos'`);
  } else h = _telaPortalV99.apply(this, arguments);
  const n = S.sess?.dados ? t99ParaMim().length : 0;
  const btn = `<button class="aba ${aqui?'on':''}" style="flex:0 0 auto" onclick="S.portalTab='transf';T99.aba='';S.protoAberto=null;render()"><i class="ti ti-arrows-exchange"></i> Transferência de produtos ${n?`<span class="contador">${n}</span>`:''}</button>`;
  const a = h.indexOf(`onclick="S.portalTab='arena'`); if(a>0){ const ini = h.lastIndexOf('<button', a); h = h.slice(0,ini) + btn + h.slice(ini); }
  return h;
};
const _portalMaisV99 = portalMais;
portalMais = function portalMais(){
  const g = GRUPOS_PORTAL.find(x=>x.k.includes('transf')), i = g ? g.k.indexOf('transf') : -1;
  if(i>=0) g.k.splice(i, 1);                              // a lista antiga do "Mais" não conhece este item
  let h; try{ h = _portalMaisV99.apply(this, arguments); } finally { if(i>=0) g.k.splice(i, 0, 'transf'); }
  if(!t99On()) return h;
  const n = t99ParaMim().length, tile = `<button class="tile" style="--cor:var(--g-vendas)" onclick="t99Ir()"><i class="ti ti-arrows-exchange"></i><b>Transferência de produtos</b><small>${n?n+' para receber':'Entre Bosque e Centro'}</small>${n?`<span class="contador">${n}</span>`:''}</button>`;
  const a = h.indexOf('<div class="tiles">'); return a>=0 ? h.slice(0,a+19) + tile + h.slice(a+19) : tile + h;
};
const _portalInicioV99 = portalInicio;
portalInicio = function portalInicio(){
  const h = _portalInicioV99.apply(this, arguments), a = t99On() ? h.indexOf('<div class="atalhos">') : -1;
  return a<0 ? h : h.slice(0,a+21) + `<button onclick="t99Ir()"><i class="ti ti-arrows-exchange"></i>Transferência de produtos</button>` + h.slice(a+21);
};
const _portalEstoqueV99 = portalEstoque;
portalEstoque = function portalEstoque(){
  if(!t99On()){
    if(S.estAba==='transferir') S.estAba = '';
    return _portalEstoqueV99.apply(this, arguments).replace(/<button class="[^"]*" onclick="S\.estAba='transferir';render\(\)">[\s\S]*?<\/button>/, '');
  }
  return _portalEstoqueV99.apply(this, arguments).replace(/(ti-arrows-exchange"><\/i>)Transferir/, '$1Transferência');
};
const _estContadoresV99 = estContadores;
estContadores = function estContadores(){ const k = _estContadoresV99.apply(this, arguments); if(!estAdmin() && !t99On()) k.chegando = 0; return k; };
const _admEstoqueV99 = admEstoque;
admEstoque = function admEstoque(){ return _admEstoqueV99.apply(this, arguments).replace(/(ti-arrows-exchange"><\/i>)Transferências/, '$1Transferência de produtos'); };
const _admCentralV99 = admCentral34;
admCentral34 = function admCentral34(){
  const h = _admCentralV99.apply(this, arguments);
  return typeof ger98On==='function' && ger98On() ? h : h.replace('<div class="c34-ats">', m=>m + `<button class="c34-at" style="--cor:var(--g-dia)" onclick="t99Ir()"><i class="ti ti-arrows-exchange"></i><span>Transferência de produtos</span></button>`);
};
const _itensBuscaV99 = itensBusca;
itensBusca = function itensBusca(){
  const r = _itensBuscaV99.apply(this, arguments).filter(x=>x.t!=='Transferir mercadoria');
  if((S.adm && S.tela==='admin') ? !(typeof ger98On==='function' && ger98On()) : (S.sess && t99On())) r.unshift({t:'Transferência de produtos', s:'Enviar, receber e ver o histórico entre Bosque e Centro', i:'ti-arrows-exchange', go:()=>t99Ir()});
  return r;
};
if(typeof MOD45_LISTA!=='undefined' && !MOD45_LISTA.some(x=>x.k==='transf')){
  MOD45_LISTA.splice(MOD45_LISTA.findIndex(x=>x.k==='estoque')+1, 0, {g:'Vendas', k:'transf', n:'Transferência de produtos', s:'Enviar e receber entre Bosque e Centro', ic:'ti-arrows-exchange'});
  MOD45_ADAPTACAO.push('transf');                          // o botão "Fase de adaptação" também deixa ligada
}
if(typeof aj46Visivel==='function'){ const _v = aj46Visivel; aj46Visivel = function aj46Visivel(g){ return g.id==='transferencia' && !t99On() ? false : _v.apply(this, arguments); }; }
if(typeof AJ46_GUIA!=='undefined') AJ46_GUIA.push({id:'transferencia', t:'Transferir produtos entre as lojas', p:'transferir transferencia mandar levar enviar mercadoria produto bosque centro outra loja receber conferir chegou transito',
  s:['No menu, toque em "Transferência de produtos".','Em Enviar, escolha de onde sai e para onde vai, bipe ou procure os produtos e toque em Enviar. As peças saem do estoque da sua loja na hora.','Quando a mercadoria chegar, quem está na outra loja abre Receber, marca o que chegou e confirma. As peças entram no estoque de lá.','Faltou alguma peça? Diminua o número antes de confirmar: a diferença fica registrada.','Peça com defeito vai em "Peças com defeito", para não entrar na venda da outra loja. Fechamentos e dinheiro vão em "Fechamentos de caixa e dinheiro", e quem recebe conta o valor.','Em Histórico aparece quem enviou, quem levou e quem recebeu.'], ir:'fn:t99Ir()', v:''});

document.head.insertAdjacentHTML('beforeend', `<style>
.t99{max-width:820px}
.t99-topo{margin-bottom:14px}.t99-topo h2{margin:0;font-size:24px;letter-spacing:-.02em}.t99-topo p{margin:4px 0 0;color:var(--creme2);font-size:14.5px}
.t99-abas{display:flex;gap:6px;padding:5px;margin-bottom:14px;background:#fff;border:1px solid var(--linha);border-radius:16px}
.t99-abas button{all:unset;box-sizing:border-box;flex:1 1 0;display:flex;align-items:center;justify-content:center;gap:7px;min-height:46px;padding:0 8px;border-radius:12px;font-weight:800;font-size:14.5px;color:var(--creme2);cursor:pointer}
.t99-abas button:hover{background:var(--vermelho-claro);color:var(--vermelho)}.t99-abas button.on{background:var(--vermelho);color:#fff}.t99-abas button:focus-visible{outline:2px solid var(--vermelho);outline-offset:2px}
.t99-abas i.ti{font-size:19px}.t99-abas .contador{position:static;margin:0}.t99-abas .on .contador{background:#fff;color:var(--vermelho)}
.t99-passo{margin-bottom:12px}.t99-passo h3{display:flex;align-items:center;gap:9px;margin:0 0 12px;font-size:17px}.t99-passo h3 span{flex:0 0 26px;height:26px;border-radius:99px;background:var(--creme);color:#fff;display:inline-flex;align-items:center;justify-content:center;font-size:14px}.t99-passo h3 small{font-weight:600;font-size:13px;color:var(--creme3)}
.t99-h{margin:0;font-size:17px}
.t99-rotas{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px}
.t99-rotas button{display:flex;align-items:center;justify-content:center;gap:12px;min-height:58px;border-radius:16px;border:2px solid var(--linha2);background:#fff;color:var(--creme2);font:inherit;font-size:16.5px;cursor:pointer}
.t99-rotas button.on{border-color:var(--vermelho);background:var(--vermelho-claro);color:var(--vermelho)}.t99-rotas i{font-size:22px}
.t99-chips{display:flex;gap:7px;flex-wrap:wrap}.t99-chips button{display:inline-flex;align-items:center;gap:5px;min-height:40px;padding:0 13px;border-radius:99px;border:1px solid var(--linha2);background:#fff;color:var(--creme);font:inherit;font-size:14px;font-weight:600;cursor:pointer}
.t99-card{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:14px 16px;margin-bottom:8px;border-radius:16px;background:#fff;border:1px solid var(--linha);color:var(--creme);font:inherit;cursor:pointer}
.t99-card:hover{border-color:var(--vermelho)}.t99-card>div{min-width:0}.t99-card>div>b{font-size:16px}.t99-card small{display:block;margin-top:2px;color:var(--creme2);font-size:13px;line-height:1.35}.t99-card .selo{white-space:nowrap}
.t99-linha{list-style:none;margin:0 0 16px;padding:0}.t99-linha li{display:flex;gap:12px;position:relative;padding-bottom:14px}.t99-linha li:last-child{padding-bottom:0}
.t99-linha li:not(:last-child)::after{content:'';position:absolute;left:16px;top:34px;bottom:0;width:2px;background:var(--linha2)}
.t99-linha li>i{flex:0 0 34px;height:34px;border-radius:99px;display:flex;align-items:center;justify-content:center;font-size:18px;background:var(--warn-bg);color:var(--warn)}.t99-linha li.ok>i{background:var(--ok-bg);color:var(--ok)}
.t99-linha b,.t99-linha small{display:block}.t99-linha small{color:var(--creme2);font-size:13px}
.t99-it{display:flex;align-items:center;gap:10px;padding:8px 10px;margin-bottom:6px;border-radius:14px;background:var(--noite)}.t99-it.ok{background:var(--ok-bg)}.t99-it.dif{background:var(--bad-bg)}
.t99-it .nm{flex:1;min-width:0;cursor:pointer}.t99-it .nm b{display:block;font-size:14.5px;line-height:1.25}.t99-it .nm small{color:var(--creme2);font-size:12.5px}.t99-it .nm small b{display:inline;font-size:inherit}
.t99-ck{flex:0 0 34px;height:34px;border-radius:10px;border:2px solid var(--linha2);background:#fff;color:#fff;font-size:20px;display:flex;align-items:center;justify-content:center;cursor:pointer}.t99-it.ok .t99-ck{background:var(--ok);border-color:var(--ok)}.t99-it.ok.dif .t99-ck{background:var(--bad);border-color:var(--bad)}
.t99-it .est-step button{background:#fff}.t99-it .est-step button:disabled{opacity:.35}.t99-it .est-step input{width:52px;background:#fff}.t99-de{flex:0 0 auto;color:var(--creme2);font-size:12.5px}
.t99-l{padding:12px;margin-top:8px;border-radius:14px;border:1px solid var(--linha);border-left:4px solid var(--ok);background:#fff}.t99-l.pend{border-left-color:var(--warn);background:var(--warn-bg)}.t99-l.fora{border-left-color:var(--linha2);opacity:.6}
.t99-ops{display:grid;gap:5px;margin:8px 0}.t99-ops>div{display:flex;gap:8px;align-items:center}.t99-ops .inp{width:70px;text-align:center}
.t99-op{flex:1;min-width:0;display:flex;align-items:center;gap:9px;text-align:left;min-height:44px;padding:6px 10px;border-radius:11px;border:1px solid var(--linha2);background:#fff;color:var(--creme);font:inherit;font-size:14px;cursor:pointer}.t99-op small{display:block;color:var(--creme2);font-size:12.5px}.t99-op i{font-size:20px;color:var(--creme3)}
.t99-ops .on .t99-op{border-color:var(--ok);background:var(--ok-bg)}.t99-ops .on .t99-op i{color:var(--ok)}
.t99-lk{all:unset;cursor:pointer;font-size:13px;font-weight:700;color:var(--vermelho);text-decoration:underline;text-underline-offset:3px;padding:6px 0}.t99-lk:focus-visible{outline:2px solid var(--vermelho)}
.t99-df{display:grid;gap:8px;padding:12px;margin-top:8px;border-radius:14px;background:var(--warn-bg)}.t99-df>.linha>i{font-size:20px;color:var(--warn)}.t99-df label,.t99-cx label{display:flex;gap:9px;align-items:center;font-size:14px;min-height:36px;cursor:pointer}.t99-df .inp,.t99-df .est-step button{background:#fff}.t99-df input[type=checkbox],.t99-cx input[type=checkbox]{width:20px;height:20px;flex:0 0 20px;accent-color:var(--vermelho)}
.t99-cx{margin-top:12px;padding:12px;border-radius:14px;border:1px solid var(--linha2)}.t99-cx>b{display:block}
.t99-dfl{margin-bottom:12px}.t99-dfl summary{cursor:pointer}.t99-dfl summary i{color:var(--warn)}.t99-dfi{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:10px 0;border-top:1px solid var(--linha);margin-top:10px}.t99-dfi .cresce{min-width:200px}.t99-dfi b,.t99-dfi small{display:block}.t99-dfi small{color:var(--creme2)}.t99-dfi select{width:auto;max-width:100%}
.t99-pe{position:sticky;bottom:0;padding:12px 0 0;background:linear-gradient(transparent,#fff 30%)}
@media (max-width:640px){.t99-df>.linha{flex-wrap:wrap}.t99-df>.linha>b{flex:1 1 calc(100% - 40px)}.t99-df>.linha .est-step{flex:1}.t99-tab table{min-width:0;width:100%}.t99-tab th,.t99-tab td{white-space:normal;padding-left:8px;padding-right:8px}.t99 .est-lst>div{flex-wrap:wrap}.t99 .est-lst .nm{flex:1 1 calc(100% - 50px)}.t99 .est-lst .est-step{margin-left:30px;flex:1}.t99-abas button{font-size:13.5px;gap:5px}.t99-card{flex-wrap:wrap}.t99-card>div{flex:1 1 100%}.t99-card .ti-chevron-right{display:none}.t99-it{flex-wrap:wrap}.t99-it .nm{flex:1 1 calc(100% - 50px)}.t99-it .est-step{margin-left:44px}}
</style>`);
