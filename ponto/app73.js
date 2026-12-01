/* ═══════════ Portal Equipe Las Vegas · v73 — trava no "encerrar o dia" ═══════════
   Problema (01/12/2026): na hora do almoço a tela de bater mostra dois botões parecidos
   ("Registrar saída para o almoço" e "Registrar saída e encerrar o dia"). Tocando no segundo, o dia
   fecha na hora, sem pergunta e sem volta: a colaboradora aparece como "Já saiu" e não consegue mais
   bater a volta do almoço nem a saída de verdade.
   Agora:
   • Encerrar o dia CEDO (faltando mais de 1 h da jornada, ou sem almoço batido e a loja ainda longe de
     fechar) abre uma pergunta. O botão grande é o que ela provavelmente queria (almoço / pausa);
     encerrar o dia exige um segundo toque. No fim do expediente normal nada muda.
   • O botão de baixo ganhou um nome que não se confunde com o do almoço.
   • Dia encerrado cedo: a tela mostra "Encerrou sem querer?" com um pedido pronto para a administração.
   Vale para o computador da loja e para o ponto pelo celular. Sem servidor (nada no Apps Script). */
(function(){
  const FOLGA73 = 60;        // min: faltando mais que isso da jornada, encerrar o dia pede confirmação
  const LOJA73 = 90;         // min: sem almoço batido e a loja fecha daqui a mais que isso → confirma
  const fmt73 = m => Math.floor(m/60)+'h'+pad(m%60);
  const agoraMin73 = () => { const d = agoraServidor(); return d.getHours()*60 + d.getMinutes(); };
  const jornada73 = () => Number(S.boot?.regras?.jornada_min) || 440;

  /* minutos trabalhados até agora (ou até a saída, se o dia já fechou) */
  function trab73(r){
    if(!r || !r.entrada) return null;
    const fim = r.saida ? toM(r.saida) : agoraMin73();
    let t = fim - toM(r.entrada);
    if(r.saida_almoco) t -= (r.volta_almoco ? toM(r.volta_almoco) : fim) - toM(r.saida_almoco);
    if(r.inicio_pausa) t -= (r.fim_pausa ? toM(r.fim_pausa) : fim) - toM(r.inicio_pausa);
    return Math.max(0, t);
  }
  function lojaFechaEm73(){
    const k = S.aparelho?.loja || S.sess?.dados?.colaboradora?.loja, l = S.boot?.lojas?.[k];
    return l && l.fecha ? toM(l.fecha) - agoraMin73() : null;
  }
  /* encerrar o dia agora seria cedo demais? */
  function cedo73(r){
    const t = trab73(r); if(t == null) return false;
    if(t < jornada73() - FOLGA73) return true;
    const f = lojaFechaEm73();
    return !r.saida_almoco && f != null && f > LOJA73;
  }

  const ALT73 = {
    saida_almoco: ['ti-tools-kitchen-2', 'É só o almoço', 'Registrar saída para o almoço'],
    inicio_pausa: ['ti-coffee', 'É só uma pausa', 'Registrar início da pausa'],
    fim_pausa:    ['ti-player-play', 'Estou voltando da pausa', 'Registrar fim da pausa']
  };
  let seguir73 = null;       // {orig, ctx}: a função original de bater, guardada enquanto a pergunta está aberta

  function perguntar73(orig, ctx){
    const r = registroHoje(), prox = proximoCampo(r), alt = ALT73[prox];
    const d = agoraServidor(), hh = pad(d.getHours())+':'+pad(d.getMinutes()), t = trab73(r);
    seguir73 = {orig, ctx};
    $('#modal').innerHTML = `<div class="veu" onclick="if(event.target===this)v73Fechar()"><div class="modal v73-m">
      <div class="modal-t"><h3 class="cresce">Encerrar o dia agora?</h3><button class="icone" onclick="v73Fechar()"><i class="ti ti-x"></i></button></div>
      <div class="modal-c">
        <div class="nota warn"><i class="ti ti-alert-triangle"></i><div>São <b class="num">${hh}</b>${t!=null?` e você trabalhou <b class="num">${fmt73(t)}</b> hoje`:''}. <b>Encerrar o dia é só para quando você vai embora.</b> Depois disso não dá para bater a volta do almoço nem a saída.</div></div>
        ${alt?`<button class="botao-ponto v73-alt" onclick="v73Ir('${prox}')"><i class="ti ${alt[0]}"></i> ${alt[1]}<small>${alt[2]} · ${hh}</small></button>`:''}
        <button class="btn largo v73-fim" onclick="v73Ir('saida')"><i class="ti ti-logout-2"></i> Estou indo embora: encerrar o dia</button>
        <button class="btn p fantasma largo" onclick="v73Fechar()">Voltar</button>
      </div></div></div>`;
  }
  window.v73Fechar = function(){ seguir73 = null; fecharModal(); };
  window.v73Ir = function(campo){
    const s = seguir73; seguir73 = null; fecharModal();
    if(s) return s.orig.call(s.ctx, campo);
  };

  function embrulhar73(orig){
    return function(campo){
      try{
        if(campo === 'saida' && !modalAberto() && cedo73(registroHoje())){ perguntar73(orig, this); return; }
      }catch(e){ try{ console.warn('v73: sem a pergunta de encerrar o dia', e); }catch(x){} }
      return orig.apply(this, arguments);
    };
  }
  if(typeof bater === 'function') bater = embrulhar73(bater);
  if(typeof pcBater === 'function') pcBater = embrulhar73(pcBater);

  /* tela de bater: nome do botão de baixo + ajuda quando o dia fechou cedo */
  const NOVO73 = '<i class="ti ti-logout-2"></i> Vou embora: encerrar o dia</button>';
  function ajuda73(){
    const r = registroHoje();
    if(!r.saida || !S.sess?.dados || (r.tipo && r.tipo !== 'normal')) return '';
    const t = trab73(r), f = lojaFechaEm73();
    if(t == null || t >= jornada73() - FOLGA73 || (f != null && f <= 0)) return '';
    const motivo = `Encerrei o dia sem querer às ${r.saida}. Não era a saída: era o almoço/pausa. Voltei às __:__ (preencher).`;
    return `<button class="nota warn v73-ajuda" onclick='novoPedido({tipo:"outro",motivo:${JSON.stringify(motivo).replace(/'/g,"&#39;")}})'><i class="ti ti-alert-triangle"></i><div><b>Encerrou sem querer?</b> O dia fechou às <b class="num">${esc(r.saida)}</b> com <b class="num">${fmt73(t)}</b> trabalhadas. Toque aqui para avisar a administração: ela reabre o seu dia.</div></button>`;
  }
  function arrumar73(h){
    try{
      h = h.replace(/<i class="ti ti-logout-2"><\/i> Registrar saída e encerrar o dia<\/button>/g, NOVO73);
      const a = ajuda73();
      if(a){ const k = 'Bom descanso! ✨</div></div>', i = h.indexOf(k); if(i >= 0) h = h.slice(0, i + k.length) + a + h.slice(i + k.length); }
    }catch(e){}
    return h;
  }
  if(typeof telaBater === 'function'){ const _t = telaBater; telaBater = function telaBater(){ return arrumar73(_t.apply(this, arguments)); }; }
  if(typeof telaPontoCel === 'function'){ const _c = telaPontoCel; telaPontoCel = function telaPontoCel(){ return arrumar73(_c.apply(this, arguments)); }; }

  document.head.insertAdjacentHTML('beforeend', `<style>
  .v73-m .modal-c{display:flex;flex-direction:column;gap:12px}
  .v73-alt{display:flex;flex-direction:column;align-items:center;gap:2px;line-height:1.2}
  .v73-alt>i{font-size:26px}
  .v73-alt small{display:block;font-size:13px;font-weight:600;opacity:.85}
  .v73-fim{border:1.5px solid var(--linha);color:var(--creme2)}
  .v73-ajuda{width:100%;margin-top:12px;text-align:left;cursor:pointer}
  </style>`);
})();
