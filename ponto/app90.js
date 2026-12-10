/* ═══════════ v90b: Etiquetas na NIIMBOT por Bluetooth (10/12/2026) ═══════════
   Pedido da Madu (foto da NIIMBOT preta, "Connection with Bluetooth by APP"): imprimir as etiquetas por ela.
   • Tela Imprimir etiquetas › barra de baixo: "Impressora: Etiquetas (cabo) · NIIMBOT (Bluetooth)".
     Cada impressora guarda o seu tamanho de etiqueta (NIIMBOT começa em 40 × 30 mm).
   • Com NIIMBOT escolhida: "🔵 Conectar NIIMBOT" (o Chrome mostra a lista do Bluetooth) e o botão Imprimir manda direto
     para ela — cada etiqueta vira imagem 203/300 dpi em preto e branco, igual à prévia, com o código de barras.
   • Funciona no Chrome do Android e do computador com Bluetooth. iPhone não deixa o site usar Bluetooth:
     lá aparece "Salvar imagens" para abrir no app NIIMBOT.
   • Biblioteca: niimbluelib 0.50.0 (MIT, github.com/MultiMote/niimbluelib) empacotada em niimbot.js — só carrega
     quando a NIIMBOT é usada. Sem servidor. Para voltar: tirar a linha do app90 no app9.js. */
(function(){
const NB = { client:null, nome:'', carga:null, ocupada:false };
const cfg = () => ET67.cfg;
cfg().imp = cfg().imp === 'niimbot' ? 'niimbot' : 'cabo';
cfg().tam = Object.assign({ cabo:[cfg().w, cfg().h], niimbot:[40,30] }, cfg().tam || {});
cfg().nbDens = Math.max(1, Math.min(5, parseInt(cfg().nbDens) || 3));
const temBT = () => !!(navigator.bluetooth && navigator.bluetooth.requestDevice);
const nbOn = () => cfg().imp === 'niimbot';

const st = document.createElement('style'); st.textContent = `
.nb90{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px;margin:8px 0 2px;font-size:12.5px;font-weight:700}
.nb90 .et67-seg button{font-size:12px}
.nb90-con{border:0;border-radius:11px;padding:8px 13px;font:inherit;font-weight:800;font-size:13px;cursor:pointer;background:#1C64F2;color:#fff;display:inline-flex;gap:6px;align-items:center;transition:transform .12s}
.nb90-con:active{transform:scale(.95)}.nb90-con.ok{background:#0E9F6E}.nb90-con.cl{background:transparent;color:inherit;border:1.5px solid var(--linha,#ccc)}
.nb90-al{width:100%;text-align:center;font-size:12px;font-weight:700;color:#B3261E;margin-top:2px}
.nb90-dens{display:flex;gap:6px;align-items:center;flex-wrap:wrap}`;
document.head.appendChild(st);

function trocarImp(nova){
  const c = cfg(); if(c.imp === nova) return;
  c.tam[c.imp] = [c.w, c.h]; c.imp = nova; [c.w, c.h] = c.tam[nova] || (nova === 'niimbot' ? [40,30] : [40,40]);
  if(nova === 'niimbot') carregar().catch(()=>{});
  et67Salvar(); et67Pintar();
}
function carregar(){
  if(window.niimbluelib) return Promise.resolve(window.niimbluelib);
  if(NB.carga) return NB.carga;
  NB.carga = new Promise((ok, erro)=>{ const s = document.createElement('script'); s.src = 'niimbot.js?v=90'; s.onload = ()=>ok(window.niimbluelib); s.onerror = ()=>{ NB.carga = null; erro(new Error('Não consegui carregar o programa da NIIMBOT — confira a internet')); }; document.head.appendChild(s); });
  return NB.carga;
}
const conectada = () => { try{ return !!(NB.client && NB.client.isConnected()); }catch(e){ return false; } };
async function conectar(){
  if(!temBT()){ toast('Este aparelho não deixa o site usar Bluetooth (iPhone). Use "Salvar imagens" e imprima pelo app NIIMBOT.', true); return false; }
  const L = await carregar();
  if(conectada()) return true;
  const cl = new L.NiimbotBluetoothClient();
  cl.on('disconnect', ()=>{ if(NB.client === cl){ NB.client = null; et67Pintar(); } });
  try{
    const r = await cl.connect();
    NB.client = cl; NB.nome = (r && r.deviceName) || 'NIIMBOT';
    const m = cl.getModelMetadata();
    if(!cl.getPrintTaskType()) toast('Conectei, mas não reconheci o modelo desta NIIMBOT — vou tentar imprimir mesmo assim', true);
    else toast(`NIIMBOT conectada ✔ ${m ? '('+m.model.replace('_',' ')+')' : ''}`);
    et67Pintar(); return true;
  }catch(e){
    const msg = String(e && (e.message || e));
    if(/cancel|chosen|selected/i.test(msg)) toast('Nenhuma impressora escolhida. Ligue a NIIMBOT (segure o botão) e toque em Conectar de novo.', true);
    else if(/gesture|activation/i.test(msg)) toast('Toque em "🔵 Conectar NIIMBOT" e depois em Imprimir', true);
    else toast('Não consegui conectar: ' + msg, true);
    return false;
  }
}

/* etiqueta (o mesmo HTML da prévia) → imagem preto e branco na resolução da NIIMBOT */
async function desenhar(html, dpi, maxPx){
  const c = cfg(), esc96 = dpi/96;
  let W = Math.round(c.w/25.4*dpi), H = Math.round(c.h/25.4*dpi), k = 1;
  if(maxPx && W > maxPx){ k = maxPx/W; W = maxPx; H = Math.round(H*k); }
  const box = document.createElement('div');
  box.innerHTML = `<style>${ET67_CSS_ETQ()}</style><div style="transform:scale(${(esc96*k).toFixed(4)});transform-origin:0 0;width:${c.w}mm;height:${c.h}mm">${html}</div>`;
  const xhtml = new XMLSerializer().serializeToString(box);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><foreignObject x="0" y="0" width="${W}" height="${H}">${xhtml}</foreignObject></svg>`;
  const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  await img.decode();
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.drawImage(img, 0, 0, W, H);
  const d = g.getImageData(0, 0, W, H), p = d.data;
  for(let i = 0; i < p.length; i += 4){ const v = (p[i]*.3 + p[i+1]*.59 + p[i+2]*.11) < 150 ? 0 : 255; p[i] = p[i+1] = p[i+2] = v; p[i+3] = 255; }
  g.putImageData(d, 0, 0);
  return cv;
}
function agrupar(etqs){ const r = []; etqs.forEach(h=>{ const u = r[r.length-1]; if(u && u.h === h) u.q++; else r.push({h, q:1}); }); return r; }

async function imprimirNB(etqs){
  if(NB.ocupada){ toast('A NIIMBOT ainda está imprimindo…', true); return; }
  if(!conectada() && !(await conectar())) return;
  const L = window.niimbluelib, cl = NB.client, m = cl.getModelMetadata() || {}, dpi = m.dpi || 203;
  const tarefa = cl.getPrintTaskType() || 'B1';
  let cab = 0; try{ cab = cl.getPrinterInfo().printheadWidth || 0; }catch(e){}
  const grupos = agrupar(etqs), total = etqs.length;
  NB.ocupada = true; et67Pintar();
  const pt = cl.protocol.newPrintTask(tarefa, { totalPages: total, density: cfg().nbDens, labelType: L.LabelType.WithGaps });
  let feitas = 0;
  try{
    await pt.printInit();
    for(const g of grupos){
      const cv = await desenhar(g.h, dpi, cab);
      const img = L.ImageEncoder.encodeCanvas(cv, L.PageColorType.SingleColor, m.printDirection || 'top');
      await pt.printPage(img, g.q);
      await pt.waitForPageFinished();
      feitas += g.q; if(total > 1) toast(`NIIMBOT: ${feitas} de ${total} etiqueta${total>1?'s':''}…`);
    }
    await pt.waitForFinished();
    toast(`✔ ${total} etiqueta${total>1?'s':''} na NIIMBOT`);
  }catch(e){
    toast('A NIIMBOT parou: ' + String(e && (e.message || e)) + ' — confira a tampa, o papel e a bateria', true);
  }finally{
    try{ await pt.printEnd(); }catch(e){}
    NB.ocupada = false; et67Pintar();
  }
}

/* iPhone / sem Bluetooth: imagens para abrir no app NIIMBOT */
async function salvarImagens(){
  const F = et67Fila(); if(!F.length){ toast('A lista está vazia', true); return; }
  try{
    const arqs = [];
    for(const x of F){ const p = et67P(x.id); if(!p) continue;
      const cv = await desenhar(et67Etiqueta(p, ET67.modelo), 203, 0);
      const b = await new Promise(ok=>cv.toBlob(ok, 'image/png'));
      const nome = String(p.nome||'etiqueta').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^\w ]+/g,'').trim().slice(0,40).replace(/ +/g,'-') || 'etiqueta';
      arqs.push(new File([b], `${nome}${x.qtd>1?'-'+x.qtd+'x':''}.png`, {type:'image/png'})); }
    if(navigator.canShare && navigator.canShare({files:arqs})){ await navigator.share({files:arqs, title:'Etiquetas Las Vegas'}); return; }
    arqs.forEach((f, i)=>setTimeout(()=>{ const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); }, i*350));
    toast(`${arqs.length} imagem${arqs.length>1?'ns':''} salva${arqs.length>1?'s':''} — abra no app NIIMBOT › Imagem`);
  }catch(e){ if(!/abort/i.test(String(e))) toast('Não consegui gerar as imagens: ' + (e.message||e), true); }
}

/* ───────── encaixes no app67 ───────── */
const mandarAntigo = et67Mandar;
et67Mandar = function(etqs, titulo){ if(!nbOn()) return mandarAntigo(etqs, titulo); imprimirNB(etqs); };

const barraAntiga = et67BarraHtml;
et67BarraHtml = function(){
  const c = cfg(), seg = `<div class="et67-seg"><button class="${!nbOn()?'on':''}" data-a="nbimp" data-id="cabo">Etiquetas (cabo)</button><button class="${nbOn()?'on':''}" data-a="nbimp" data-id="niimbot">NIIMBOT (Bluetooth)</button></div>`;
  let extra = '';
  if(nbOn()){
    if(!temBT()) extra = `<button class="nb90-con cl" data-a="nbimg">📲 Salvar imagens (app NIIMBOT)</button><div class="nb90-al">Este aparelho não imprime por Bluetooth pelo site (iPhone). Salve as imagens e imprima pelo app NIIMBOT — ou use um Android/computador com Chrome.</div>`;
    else if(NB.ocupada) extra = `<button class="nb90-con" disabled>🖨️ Imprimindo…</button>`;
    else if(conectada()) extra = `<button class="nb90-con ok" data-a="nbsair" title="Desconectar">✔ ${esc(NB.nome)} conectada</button>`;
    else extra = `<button class="nb90-con" data-a="nbcon">🔵 Conectar NIIMBOT</button>`;
  }
  return barraAntiga() + `<div class="nb90"><span>Impressora:</span>${seg}${extra}</div>`;
};
const ajAntigo = et67AjHtml;
et67AjHtml = function(){
  const h = ajAntigo(); if(!h || !nbOn()) return h;
  const c = cfg();
  return h.replace('<h4>Tamanho da etiqueta do rolo</h4>', `<h4>NIIMBOT — escuridão da impressão</h4><div class="ln nb90-dens">${[1,2,3,4,5].map(n=>`<button class="et67-set ${c.nbDens===n?'on':''}" data-a="nbdens" data-id="${n}" style="${c.nbDens===n?'background:#1C1416;color:#fff':''}">${n}</button>`).join('')}<span class="suave">clara ← → bem preta (padrão 3)</span></div>
    <h4>Tamanho da etiqueta da NIIMBOT (está escrito na caixa do rolo)</h4>`)
    .replace(/<h4>Na janela de impressão[\s\S]*?<\/ol>/, `<h4>NIIMBOT</h4><ol><li>Ligue a NIIMBOT (segure o botão) e deixe o Bluetooth do aparelho ligado.</li><li>Toque em <b>🔵 Conectar NIIMBOT</b> e escolha ela na lista (o nome começa com B1, B21… ).</li><li>Feche o app NIIMBOT do celular — só um pode falar com ela por vez.</li><li>Imprima a etiqueta de teste: a moldura tem que sair inteira. Saiu fraco? Aumente a escuridão.</li></ol>`);
};

document.addEventListener('click', e=>{
  const b = e.target.closest('#et67 [data-a^="nb"]'); if(!b) return;
  e.stopPropagation(); e.preventDefault();
  const a = b.dataset.a;
  if(a === 'nbimp') trocarImp(b.dataset.id);
  else if(a === 'nbcon') conectar();
  else if(a === 'nbsair'){ if(confirm('Desconectar a NIIMBOT?')){ try{ NB.client.disconnect(); }catch(x){} NB.client = null; et67Pintar(); } }
  else if(a === 'nbimg') salvarImagens();
  else if(a === 'nbdens'){ cfg().nbDens = Number(b.dataset.id); et67Salvar(); et67Pintar(); }
}, true);
if(nbOn()) carregar().catch(()=>{});
window.NB90 = { NB, desenhar, agrupar, carregar, trocarImp };
})();
