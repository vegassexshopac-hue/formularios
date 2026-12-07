/* ═══════════ Portal Equipe Las Vegas · v79 — ponto pelo celular SEM QR Code (selfie + localização) ═══════════
   Pedido da Madu (07/12/2026): "quero poder bater pelo celular, sem precisar ler QR Code no computador".
   • Celular: botão "Bater o ponto" → 1) localização (GPS, automático) → 2) selfie → Registrar.
     O servidor (PONTOGPS.gs, ação 'baterGps') confere se ela está dentro da loja e bate como o computador daquela loja.
   • Computador da loja: o cartão do QR Code some (os nomes + PIN continuam como sempre).
   • Administração › Regras: liga/desliga, raio e "Gravar a localização da loja" (com o celular dentro da loja).
   • Sem o PONTOGPS.gs no servidor (boot sem pontoGps), nada muda: continua o QR Code da v30. */

const PG = { pos:null, quando:0, buscando:false, erro:'', perto:null, watch:null, tentou:false };

function pgLigado(){ return typeof pcLigado==='function' && pcLigado() && !!S.boot?.pontoGps; }
function pgLojas(){ return S.boot?.lojasGps || {}; }
function pgRaio(){ return Number(S.boot?.pontoGpsRaio) || 150; }
function pgDist(a, b, c, d){
  const R = 6371000, r = Math.PI/180, dLat = (c-a)*r, dLng = (d-b)*r;
  const x = Math.sin(dLat/2)**2 + Math.cos(a*r)*Math.cos(c*r)*Math.sin(dLng/2)**2;
  return 2*R*Math.atan2(Math.sqrt(x), Math.sqrt(1-x));
}
function pgMetros(m){ return m >= 1000 ? (Math.round(m/100)/10).toString().replace('.', ',')+' km' : Math.round(m)+' m'; }
function pgNomeLoja(k){ const l = S.boot?.lojas?.[k] || S.sess?.dados?.lojas?.[k]; return 'Loja ' + (l?.nome || (k ? k[0].toUpperCase()+k.slice(1) : '')); }
function pgCalcPerto(){
  if(!PG.pos) return PG.perto = null;
  let m = null; const L = pgLojas();
  for(const k in L){ const d = pgDist(PG.pos.lat, PG.pos.lng, L[k].lat, L[k].lng); if(!m || d < m.dist) m = {loja:k, dist:d}; }
  if(m) m.dentro = (m.dist - Math.min(PG.pos.acc, 100)) <= pgRaio();
  return PG.perto = m;
}
function pgPararGps(){ if(PG.watch!=null){ try{ navigator.geolocation.clearWatch(PG.watch); }catch(e){} PG.watch = null; } }

/* pega a melhor posição em até ~12 s (para cedo se a precisão ficar boa) */
function pgBuscarLocal(){
  return new Promise(ok=>{
    if(!navigator.geolocation){ PG.erro = 'Este celular não informa a localização. Bata no computador da loja.'; return ok(false); }
    pgPararGps(); PG.buscando = true; PG.erro = '';
    let melhor = null, fim = false;
    const acabar = () => {
      if(fim) return; fim = true; pgPararGps(); clearTimeout(t); PG.buscando = false;
      if(melhor){ PG.pos = melhor; PG.quando = Date.now(); pgCalcPerto(); ok(true); } else ok(false);
    };
    const t = setTimeout(acabar, 12000);
    try{
      PG.watch = navigator.geolocation.watchPosition(p=>{
        const c = {lat:p.coords.latitude, lng:p.coords.longitude, acc:p.coords.accuracy || 999};
        if(!melhor || c.acc < melhor.acc) melhor = c;
        if(c.acc <= 35) acabar();
      }, e=>{
        PG.erro = e && e.code===1
          ? 'A localização está bloqueada. Toque no cadeado ao lado do endereço (ou em Ajustes do celular) e permita a localização para o portal.'
          : 'Não consegui pegar a sua localização. Ative a localização do celular e tente de novo.';
        if(e && e.code===1){ melhor = null; acabar(); }
      }, {enableHighAccuracy:true, maximumAge:0, timeout:12000});
    }catch(e){ PG.erro = 'Não consegui pegar a sua localização.'; acabar(); }
  });
}
async function pgLocalizar(){
  if(PG.buscando) return;
  PC.lido = ''; pcPararCam();
  const p = pgBuscarLocal(); render(); await p;
  if(S.tela!=='pontocel') return;
  if(PG.perto?.dentro) PC.lido = 'GPS';
  render();
}

/* ───────── bater (selfie + localização) ───────── */
const _pcBaterV79 = pcBater;
pcBater = async function pcBater(campo){
  if(!pgLigado()) return _pcBaterV79.apply(this, arguments);
  const s = S.sess; if(PC.ocupado || !s?.dados) return;
  const foto = pcFoto();
  if(!foto){ toast('Tire a selfie: libere a câmera e olhe para ela 📸', true); return; }
  PC.ocupado = true;
  document.querySelectorAll('.pc-acoes button').forEach(b=>b.disabled = true);
  const b = $('#pc-btn'); if(b) b.innerHTML = '<span class="gira"></span> Registrando…';
  $('#pc-flash')?.classList.add('on');
  try{
    if(!PG.pos || Date.now()-PG.quando > 90000){ await pgBuscarLocal(); if(!PG.pos) throw new Error(PG.erro || 'Não consegui pegar a sua localização.'); }
    const j = await api('baterGps', {eid:s.eid, ...s.cred, campo, lat:PG.pos.lat, lng:PG.pos.lng, acc:Math.round(PG.pos.acc), foto});
    const i = s.dados.pontos.findIndex(p=>p.data===j.ponto.data);
    if(i>=0) s.dados.pontos[i] = j.ponto; else s.dados.pontos.push(j.ponto);
    S.ultimo = {campo, hora:j.hora, nome:s.dados.colaboradora.nome, offline:false, foto:true};
    if(!S.aparelho && j.lojaPonto) S.aparelho = {loja:j.lojaPonto, pc30:true};   // só para a tela de sucesso saber a loja
    PC.lido = ''; PG.pos = null; pcPararCam(); S.tela = 'sucesso';
  }catch(e){
    if(erroRede(e)) toast('Sem internet. Conecte o celular (Wi-Fi da loja ou dados) ou bata no computador da loja.', true);
    else {
      toast(e.message, true);
      if(/só vale dentro da loja|localização|sinal/i.test(e.message||'')){ PC.lido = ''; PG.pos = null; PG.perto = null; pcPararCam(); }
      if(/desligado/i.test(e.message||'') && S.boot) S.boot.pontoGps = false;
    }
  }
  PC.ocupado = false; render();
};

/* ───────── tela "Bater o ponto" no celular ───────── */
const _telaPontoCelV79 = telaPontoCel;
telaPontoCel = function telaPontoCel(){
  if(!pgLigado()) return _telaPontoCelV79.apply(this, arguments);
  const s = S.sess, nome = s.dados.colaboradora.nome;
  const r = registroHoje(), prox = proximoCampo(r);
  const bloqueado = r.tipo && r.tipo!=='normal';
  const podeSaida = prox && ['saida_almoco','inicio_pausa','fim_pausa'].includes(prox) && r.entrada;
  const d = agoraServidor(), hh = pad(d.getHours())+':'+pad(d.getMinutes());
  const okLocal = PC.lido==='GPS' && PG.perto?.dentro;
  const passo = n => `<span class="pc-passo ${(!okLocal && n===1) || (okLocal && n===2) ? 'on' : ''} ${okLocal && n===1 ? 'ok' : ''}"><i>${okLocal && n===1 ? '✓' : n}</i>${n===1?'Localização':'Selfie e registrar'}</span>`;
  let corpo;
  if(bloqueado) corpo = `<div class="nota info"><i class="ti ti-calendar-off"></i><div>Hoje está lançado como <b>${esc(TIPO_NOME[r.tipo])}</b>. Se estiver errado, avise a administração.</div></div>`;
  else if(!prox) corpo = `<div class="nota ok"><i class="ti ti-circle-check"></i><div>Dia encerrado. Você trabalhou <b class="num">${hm(trab(r))}</b> hoje. Bom descanso! ✨</div></div>`;
  else if(!okLocal){
    let st;
    if(PG.buscando) st = `<div class="pg-st"><span class="pg-radar"><i class="ti ti-map-pin"></i></span><b>Procurando a sua localização…</b><small>Leva poucos segundos</small></div>`;
    else if(PG.perto && !PG.perto.dentro) st = `<div class="pg-st longe"><span class="pg-ic"><i class="ti ti-map-pin-off"></i></span><b>Você está a ${pgMetros(PG.perto.dist)} da ${esc(pgNomeLoja(PG.perto.loja))}</b><small>O ponto pelo celular só vale dentro da loja.${PG.pos?.acc>60?' O sinal está fraco ('+pgMetros(PG.pos.acc)+'): chegue perto da porta e tente de novo.':''}</small></div>`;
    else if(PG.erro) st = `<div class="pg-st longe"><span class="pg-ic"><i class="ti ti-map-pin-off"></i></span><b>Sem localização</b><small>${esc(PG.erro)}</small></div>`;
    else st = `<div class="pg-st"><span class="pg-ic"><i class="ti ti-map-pin"></i></span><b>Confirme que você está na loja</b><small>O celular vai pedir para usar a sua localização: toque em <b>Permitir</b>.</small></div>`;
    corpo = `${st}
      <button class="pc-scan pg-btn" onclick="pgLocalizar()" ${PG.buscando?'disabled':''}><span class="pc-scan-ic"><i class="ti ti-${PG.buscando?'loader-2 pg-gira':'current-location'}"></i></span><b>${PG.buscando?'Localizando…':PG.perto||PG.erro?'Tentar de novo':'Usar minha localização'}</b><small>Só confere se você está na loja</small></button>`;
  }
  else corpo = `
    <div class="pg-ok"><i class="ti ti-map-pin-check"></i> Você está na <b>${esc(pgNomeLoja(PG.perto.loja))}</b></div>
    <div class="pc-selfie"><video id="pc-cam" muted playsinline></video><div class="pc-cam-sem" id="pc-cam-sem"><span class="gira"></span><small>ligando a câmera…</small></div><i class="pc-flash" id="pc-flash"></i></div>
    <p class="pc-dica">Olhe para a câmera: a selfie confirma que é você 😊</p>
    <div class="pc-acoes">
      <button class="botao-ponto" id="pc-btn" onclick="pcBater('${prox}')" ${PC.camOk?'':'disabled'}><i class="ti ${ICO[prox]}"></i> Registrar ${NOME[prox].toLowerCase()} · <span class="num">${hh}</span></button>
      ${podeSaida?`<button class="btn largo" onclick="pcBater('saida')"><i class="ti ti-logout-2"></i> Registrar saída e encerrar o dia</button>`:''}
    </div>`;
  return `<div class="wrap pc-wrap">${letreiro()}
    ${btnVoltar('Voltar ao portal')}
    <div class="cartao pad pc-tela">
      <div class="pc-topo"><div><div class="apagado" style="font-size:13.5px;font-weight:600;text-transform:capitalize">${esc(dataLonga(hojeISO()))}</div>
        <div class="ola">Oi, ${esc(primeiroNome(nome))}!</div></div><div class="relogio"><b id="clk" class="num">${hh}</b></div></div>
      ${!bloqueado && prox ? `<div class="pc-passos">${passo(1)}${passo(2)}</div>` : ''}
      <div class="hoje-grade pc-grade">${CAMPOS.map(k=>`<div class="vaga ${r[k]?'feita':''} ${k===prox&&!bloqueado?'proxima':''}"><small>${CURTO[k]}</small><b class="num">${r[k]||'--:--'}</b></div>`).join('')}</div>
      <div class="pc-corpo">${corpo}</div>
      <p class="apagado pc-rod">A hora é a do servidor. O ponto pelo celular só vale dentro da loja: a localização é conferida na hora de registrar.</p>
    </div></div>`;
};

/* computador da loja: sem cartão do QR Code */
const _pcAtivoPCV79 = pcAtivoPC;
pcAtivoPC = function pcAtivoPC(){ return !pgLigado() && _pcAtivoPCV79.apply(this, arguments); };
const _pcCartaoPCV79 = pcCartaoPC;
pcCartaoPC = function pcCartaoPC(){ return pgLigado() ? '' : _pcCartaoPCV79.apply(this, arguments); };

/* textos: "QR Code da loja + selfie" → "selfie + localização" */
const _pcAtalhoInicioV79 = pcAtalhoInicio;
pcAtalhoInicio = function pcAtalhoInicio(){
  const h = _pcAtalhoInicioV79.apply(this, arguments);
  return pgLigado() ? h.replace('QR Code da loja + selfie', 'selfie + localização') : h;
};
const _htmlEntradaV79 = htmlEntrada;
htmlEntrada = function htmlEntrada(){
  let h = _htmlEntradaV79.apply(this, arguments);
  if(pgLigado()) h = h.replace('Com o QR Code da loja + selfie', 'Com selfie + localização');
  return h;
};

/* navegação: QR do link antigo não atrapalha; GPS para ao sair da tela */
const _renderV79 = render;
render = function render(){
  if(S.tela!=='pontocel' && (PG.tentou || PC.lido==='GPS')){ pgPararGps(); PG.tentou = false; PG.pos = null; PG.perto = null; PG.erro = ''; if(PC.lido==='GPS') PC.lido = ''; }
  if(S.tela==='pontocel' && pgLigado() && PC.lido && PC.lido!=='GPS') PC.lido = '';
  if(S.tela==='admin'){ if(typeof pcPatchRegras==='function') pcPatchRegras(); pgPatchRegras(); }
  const r = _renderV79.apply(this, arguments);
  if(S.tela==='pontocel' && pgLigado() && !PG.tentou){ PG.tentou = true; setTimeout(()=>{ if(S.tela==='pontocel' && !PC.lido) pgLocalizar(); }, 300); }   // ao abrir já busca a localização
  return r;
};

/* ───────── Administração › Regras ───────── */
function pgPatchRegras(){
  if(window._pgRegras || typeof admRegras!=='function' || !window._pcRegras) return; window._pgRegras = true;
  const base = admRegras;
  admRegras = function admRegras(){
    const h = base.apply(this, arguments), d = S.adm?.dados || {};
    if(!('pontoGps' in d)) return h;
    const i = h.indexOf('id="cf-pontocel"'); if(i < 0) return h;
    const f = h.indexOf('</label>', i); if(f < 0) return h;
    const L = d.lojasGps || {}, lojas = d.lojas || S.boot?.lojas || {};
    const linhas = Object.keys(lojas).map(k=>{ const g = L[k];
      return `<div class="pg-adm-loja"><span><b>${esc(lojas[k].nome||k)}</b><small>${g ? (g.origem==='gravada' ? 'Gravada pelo celular'+(g.em?' em '+esc(g.em):'') : 'Pino do Google Maps') + ` · <a href="https://www.google.com/maps?q=${g.lat},${g.lng}" target="_blank" rel="noopener">ver no mapa</a>` : 'Sem localização'}</small></span>
        <button class="btn p" onclick="pgGravarLoja('${k}')"><i class="ti ti-current-location"></i> Gravar daqui</button></div>`; }).join('');
    const add = `<label class="linha" style="font-weight:700;margin-left:26px"><input type="checkbox" id="cf-pontogps" ${d.pontoGps?'checked':''} ${d.pontoCelular?'':'disabled'} onchange="pgAdmLigar(this.checked)" style="width:18px;height:18px"> Sem QR Code: bater pelo celular com selfie + localização</label>
      ${d.pontoGps && d.pontoCelular ? `<div class="pg-adm">
        <div class="pg-adm-raio"><span>Vale até</span><input class="inp num" id="cf-pgraio" type="number" min="30" max="2000" step="10" value="${Number(d.pontoGpsRaio)||150}"><span>metros da loja</span><button class="btn p" onclick="pgAdmRaio()">Salvar</button></div>
        ${linhas}
        <small class="apagado">Para gravar a localização certinha, abra esta tela no celular <b>dentro da loja</b> e toque em "Gravar daqui".</small></div>` : ''}`;
    return h.slice(0, f+8) + add + h.slice(f+8);
  };
}
async function pgAdmLigar(v){
  try{
    S.adm.dados = await api('admPontoGps', {...S.adm.cred, valor: v ? 'SIM' : 'NÃO'});
    if(S.boot) S.boot.pontoGps = v;
    toast(v ? 'Pronto ✔ A equipe bate pelo celular com selfie + localização, sem QR Code' : 'Desligado: volta o QR Code da loja');
    render();
  }catch(e){ toast(e.message, true); const c = $('#cf-pontogps'); if(c) c.checked = !v; }
}
async function pgAdmRaio(){
  const v = Number($('#cf-pgraio')?.value);
  try{ S.adm.dados = await api('admPontoGps', {...S.adm.cred, raio:v}); if(S.boot) S.boot.pontoGpsRaio = v; toast('Raio salvo ✔'); render(); }
  catch(e){ toast(e.message, true); }
}
async function pgGravarLoja(k){
  const nome = (S.adm?.dados?.lojas || S.boot?.lojas || {})[k]?.nome || k;
  toast('📍 Pegando a localização…');
  const ok = await pgBuscarLocal();
  if(!ok || !PG.pos){ toast(PG.erro || 'Não consegui pegar a localização', true); return; }
  if(PG.pos.acc > 80){ toast('Sinal fraco ('+pgMetros(PG.pos.acc)+'). Ligue a localização precisa e tente perto da porta.', true); return; }
  if(!confirm('Gravar esta posição como a localização da Loja '+nome+'?\nPrecisão: '+Math.round(PG.pos.acc)+' m')) return;
  try{
    S.adm.dados = await api('admLojaGps', {...S.adm.cred, loja:k, lat:PG.pos.lat, lng:PG.pos.lng, acc:Math.round(PG.pos.acc)});
    if(S.boot) S.boot.lojasGps = S.adm.dados.lojasGps;
    toast('Localização da Loja '+nome+' gravada ✔'); render();
  }catch(e){ toast(e.message, true); }
  PG.pos = null;
}

/* ───────── visual ───────── */
document.head.insertAdjacentHTML('beforeend', `<style>
.pg-st{display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;padding:8px 6px 16px}
.pg-st b{font-size:17px;line-height:1.25}.pg-st small{font-size:13.5px;color:var(--creme2);max-width:380px}
.pg-ic,.pg-radar{width:64px;height:64px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:32px;background:var(--vermelho-claro,rgba(227,16,31,.1));color:var(--vermelho);margin-bottom:4px}
.pg-st.longe .pg-ic{background:#FFF4D6;color:#B7791F}
.pg-radar{position:relative;animation:pgPula 1.4s ease-in-out infinite}
.pg-radar::before,.pg-radar::after{content:'';position:absolute;inset:0;border-radius:50%;border:2px solid var(--vermelho);animation:pgOnda 1.8s ease-out infinite}
.pg-radar::after{animation-delay:.9s}
@keyframes pgOnda{from{transform:scale(1);opacity:.7}to{transform:scale(2.1);opacity:0}}
@keyframes pgPula{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
.pg-btn[disabled]{opacity:.75}
.pg-gira{animation:pgGiro 1s linear infinite;display:inline-block}@keyframes pgGiro{to{transform:rotate(360deg)}}
.pg-ok{display:flex;align-items:center;justify-content:center;gap:8px;margin:0 auto 14px;padding:9px 14px;border-radius:99px;background:var(--ok-bg,#E7F7EE);color:var(--ok,#178A4C);font-size:14px;width:max-content;max-width:100%;animation:pcSurge .45s ease both}
.pg-ok i{font-size:20px}
.pg-adm{margin:6px 0 10px 26px;padding:12px 14px;border-radius:16px;background:var(--noite);display:flex;flex-direction:column;gap:10px}
.pg-adm-raio{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:14px}.pg-adm-raio input{width:96px}
.pg-adm-loja{display:flex;align-items:center;justify-content:space-between;gap:10px}
.pg-adm-loja span{display:flex;flex-direction:column}.pg-adm-loja small{font-size:12.5px;color:var(--creme3)}
</style>`);
