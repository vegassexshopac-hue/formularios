/* ════════════════════════════════════════════════════════════════════════════
   Portal Equipe Las Vegas — v87 (app87.js): O SITE PUXA DO PORTAL
   Administração › Ajustes › Nuvemshop (site) › cartão "O site puxa do portal":
   • Escolher o que o portal manda (estoque já ia; agora preço e promoção, nome/categoria/descrição/código,
     fotos da equipe, tirado do catálogo e produto novo publicado direto).
   • 1) Conferir o que vai mudar no site (não altera nada) → 2) Ligar. Depois: Enviar agora, erros, categorias.
   Servidor: ponto/servidor/CATALOGO87.gs (sem ele o cartão avisa).
   ════════════════════════════════════════════════════════════════════════════ */
(function(){ const st = document.createElement('style'); st.textContent = `
.nsc87{margin-top:12px;position:relative;overflow:hidden}
.nsc87 h2{margin:0 0 4px;font-size:18px;display:flex;align-items:center;gap:8px}
.nsc87 .sub{margin:0 0 12px;color:var(--creme2);font-size:13.5px}
.nsc87-campos{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:8px;margin:6px 0 12px}
.nsc87-c{display:flex;gap:10px;align-items:flex-start;padding:11px 12px;border-radius:13px;border:1px solid var(--linha);background:var(--noite2);cursor:pointer;transition:transform .15s,border-color .15s,box-shadow .15s}
.nsc87-c:hover{transform:translateY(-2px);border-color:var(--dourado2);box-shadow:0 8px 20px -14px rgba(0,0,0,.5)}
.nsc87-c input{margin-top:3px;width:18px;height:18px;accent-color:var(--vermelho);flex:0 0 auto}
.nsc87-c b{display:block;font-size:14px}.nsc87-c span{display:block;font-size:12.5px;color:var(--creme2);margin-top:1px}
.nsc87-c.fixo{cursor:default;opacity:.85}.nsc87-c.fixo:hover{transform:none}
.nsc87-passos{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:4px 0}
.nsc87-passos .btn{transition:transform .15s,box-shadow .15s}.nsc87-passos .btn:hover:not(:disabled){transform:translateY(-2px) scale(1.02);box-shadow:0 10px 22px -12px rgba(227,16,31,.55)}
.nsc87-n{display:inline-flex;width:22px;height:22px;border-radius:50%;background:rgba(255,255,255,.18);align-items:center;justify-content:center;font-size:12px;font-weight:900;margin-right:2px}
.nsc87-res{margin:12px 0 4px;padding:14px;border-radius:14px;background:linear-gradient(135deg,rgba(245,181,36,.08),rgba(61,220,151,.06));border:1px solid var(--linha);animation:nsc87Entra .35s ease-out}
@keyframes nsc87Entra{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.nsc87-big{font-size:26px;font-weight:900;line-height:1}.nsc87-big small{font-size:13px;font-weight:600;color:var(--creme2);margin-left:6px}
.nsc87-tipos{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 6px}
.nsc87-tipo{display:inline-flex;gap:6px;align-items:center;padding:6px 11px;border-radius:99px;border:1px solid var(--linha);background:rgba(255,255,255,.05);font-size:13px;cursor:pointer;transition:background .15s,transform .15s}
.nsc87-tipo:hover{transform:translateY(-1px);background:rgba(255,255,255,.1)}.nsc87-tipo.on{background:var(--vermelho);color:#fff;border-color:var(--vermelho)}
.nsc87-tipo b{font-size:14px}
.nsc87-ex{margin:6px 0 0;padding:0;list-style:none;font-size:13px;max-height:260px;overflow:auto}
.nsc87-ex li{padding:6px 2px;border-bottom:1px dashed var(--linha)}.nsc87-ex li b{display:block}.nsc87-ex li span{color:var(--creme2)}
.nsc87-on{display:flex;gap:14px;align-items:center;flex-wrap:wrap;padding:12px 14px;border-radius:14px;background:rgba(61,220,151,.08);border:1px solid rgba(61,220,151,.3);margin-bottom:10px}
.nsc87-on .lamp{width:46px;height:46px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:24px;background:rgba(61,220,151,.16);color:var(--ok);animation:nsPulso 2.2s infinite;flex:0 0 auto}
.nsc87-on.pend .lamp{background:rgba(245,181,36,.16);color:var(--dourado2)}
.nsc87-num{display:flex;gap:8px;flex-wrap:wrap;margin-top:4px}.nsc87-num span{font-size:12.5px;padding:4px 10px;border-radius:99px;background:rgba(255,255,255,.07);border:1px solid var(--linha)}
.nsc87-err{margin:8px 0 0;padding:0;list-style:none;font-size:12.5px}.nsc87-err li{padding:5px 0;border-bottom:1px dashed var(--linha)}.nsc87-err li b{color:var(--bad)}
@media(max-width:640px){.nsc87-on .lamp{display:none}.nsc87-on{padding:10px 12px}}
.nsc87-cats{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.nsc87-cats span{font-size:12.5px;padding:4px 10px;border-radius:99px;background:rgba(227,16,31,.1);border:1px solid rgba(227,16,31,.3)}
`; document.head.appendChild(st); })();

const NSC87 = { campos: null, verTipo: null, rodando: false };
const NSC87_TIPOS = { preco:['Preço','ti-currency-real'], promo:['Promoção do portal','ti-discount-2'], codigo:['Código / SKU','ti-barcode'], nome:['Nome','ti-forms'],
  cats:['Categoria','ti-category'], desc:['Descrição','ti-align-left'], foto:['Foto da equipe','ti-camera'], ativo:['Esconder / publicar','ti-eye-off'] };
const NSC87_CAMPOS = [
  ['preco', 'Preço e promoção', 'Mudou o preço no portal, muda no site. Promoção feita direto no site não é apagada.'],
  ['nome', 'Nome, categoria, descrição e código', 'O que a equipe arruma no cadastro vai para o site. Vitrines do site (Ofertas do Dia…) ficam.'],
  ['fotos', 'Fotos tiradas pela equipe', 'Foto nova do produto vai para o site (sem apagar as fotos que o site já tem).'],
  ['ativo', 'Tirou do catálogo → some do site', 'Produto desativado no portal fica escondido no site. Voltou ao catálogo, volta a aparecer.'],
  ['novos', 'Produto novo → cria no site publicado', 'Cadastrou no portal (produto novo ou entrada de mercadoria) e já aparece no site, com preço, estoque e foto.']
];
const nsc87pl = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
const nsc87D = () => { const N = nsD(); return N && N.catalogo; };

function nsc87Cartao(){
  const N = nsD(); if(!N || !N.conectado) return '';
  const C = N.catalogo;
  if(!C) return `<div class="cartao pad nsc87"><h2><i class="ti ti-arrows-exchange"></i> O site puxa do portal</h2><div class="nota warn"><i class="ti ti-plug-connected-x"></i><div>O servidor ainda não tem essa parte. No Apps Script, crie o arquivo <b>CATALOGO87</b> (o último da lista), cole <code>ponto/servidor/CATALOGO87.gs</code> e publique uma nova versão.</div></div></div>`;
  if(C.erro) return `<div class="cartao pad nsc87"><div class="nota bad"><i class="ti ti-alert-triangle"></i><div>Erro ao ler o envio para o site: ${esc(C.erro)}</div></div></div>`;
  const c = C.cfg || {};
  if(!NSC87.campos) NSC87.campos = {preco:c.preco!==false, nome:c.nome!==false, fotos:c.fotos!==false, ativo:c.ativo!==false, novos:c.novos!==false};
  const campos = `<div class="nsc87-campos">
    <label class="nsc87-c fixo"><input type="checkbox" checked disabled><div><b>Estoque</b><span>Já vai sozinho: venda, entrada, balanço → o site recebe o número novo.</span></div></label>
    ${NSC87_CAMPOS.map(([k,t,d])=>`<label class="nsc87-c"><input type="checkbox" ${NSC87.campos[k]?'checked':''} onchange="NSC87.campos.${k}=this.checked${c.ligado?';nsc87Mudou()':''}"><div><b>${t}</b><span>${d}</span></div></label>`).join('')}
  </div>`;
  const R = C.resumo;
  const resumo = !R ? '' : `<div class="nsc87-res">
    <div class="nsc87-big">${R.com_mudanca}<small>de ${R.ligados} produtos do site ${c.ligado?'estavam diferentes do portal':'vão mudar'} · conferido ${nsQuando(R.em)}</small></div>
    ${R.com_mudanca ? `<div class="nsc87-tipos">${Object.keys(R.tipos||{}).map(k=>`<span class="nsc87-tipo ${NSC87.verTipo===k?'on':''}" onclick="NSC87.verTipo=NSC87.verTipo==='${k}'?null:'${k}';render()"><i class="ti ${(NSC87_TIPOS[k]||[])[1]||'ti-point'}"></i> ${(NSC87_TIPOS[k]||[k])[0]} <b>${R.tipos[k]}</b></span>`).join('')}</div>
      ${NSC87.verTipo && R.exemplos && R.exemplos[NSC87.verTipo] ? `<ul class="nsc87-ex">${R.exemplos[NSC87.verTipo].map(e=>`<li><b>${esc(e.nome)}</b><span>${esc(e.txt)}</span></li>`).join('')}${R.tipos[NSC87.verTipo]>R.exemplos[NSC87.verTipo].length?`<li class="apagado">… e mais ${R.tipos[NSC87.verTipo]-R.exemplos[NSC87.verTipo].length}</li>`:''}</ul>` : `<div class="apagado" style="font-size:12.5px">Toque num item para ver exemplos.</div>`}`
      : `<div class="apagado" style="margin-top:6px">O site já está igual ao portal.</div>`}
    <div class="apagado" style="font-size:12.5px;margin-top:8px">Na primeira vez o portal <b>não mexe em promoção nem em descrição</b> e <b>não publica</b> o que está escondido no site.${R.fora_do_site?` · ${nsc87pl(R.fora_do_site,'produto do portal não está','produtos do portal não estão')} no site: continuam fora (só os novos, cadastrados depois de ligar, vão sozinhos).`:''}${R.sumiram?` · ${nsc87pl(R.sumiram,'ligado a produto que não existe','ligados a produtos que não existem')} mais no site.`:''}</div>
  </div>`;
  const faltam = (c.cats_faltam||[]).length ? `<div style="margin-top:10px"><b style="font-size:13.5px">Categorias do portal que não existem no site</b>
    <div class="nsc87-cats">${c.cats_faltam.map(n=>`<span>${esc(n)}</span>`).join('')}</div>
    <button class="btn p" onclick="nsc87CriarCats()"><i class="ti ti-folder-plus"></i> Criar no site</button> <span class="apagado" style="font-size:12px">ou corrija o nome no portal</span></div>` : '';
  if(!c.ligado){
    return `<div class="cartao pad nsc87"><h2><i class="ti ti-arrows-exchange"></i> O site puxa do portal</h2>
      <p class="sub">Ligando, quem manda é o portal: o que vocês mudarem aqui vai sozinho para a Nuvemshop. Escolha o que vai:</p>
      ${campos}
      <div class="nsc87-passos">
        <button class="btn" id="nsc87-conf" onclick="nsc87Conferir()"><span class="nsc87-n">1</span> Conferir o que vai mudar no site</button>
        <button class="btn pri" id="nsc87-ligar" ${R?'':'disabled title="Confira primeiro"'} onclick="nsc87Ligar()"><span class="nsc87-n">2</span> Ligar — o portal passa a mandar</button>
      </div>
      <div class="apagado" style="font-size:12.5px;margin-top:4px">Conferir só lê o site (não muda nada). Leva até 1 minuto.</div>
      ${resumo}${faltam}</div>`;
  }
  const pend = C.pendentes || 0, err = C.erros_agora || 0;
  return `<div class="cartao pad nsc87"><h2><i class="ti ti-arrows-exchange"></i> O site puxa do portal</h2>
    <div class="nsc87-on ${pend||C.novos_fila?'pend':''}"><div class="lamp"><i class="ti ${pend||C.novos_fila?'ti-refresh':'ti-circle-check'}"></i></div><div class="cresce">
      <b>${pend||C.novos_fila ? `Mandando para o site… ${pend+(C.novos_fila||0)} na fila` : 'Site igual ao portal ✔'}</b>
      <div class="nsc87-num"><span>ligado desde ${nsQuando(c.ligado_em)}</span>${c.ultimo?`<span>último envio ${nsQuando(c.ultimo)}</span>`:''}<span>${nsc87pl(c.enviados||0,'produto atualizado','produtos atualizados')}</span><span>${nsc87pl(c.criados||0,'criado','criados')} no site</span>${err?`<span style="color:var(--bad)">${nsc87pl(err,'com erro','com erro')}</span>`:''}${C.sumiram?`<span>${nsc87pl(C.sumiram,'não existe','não existem')} mais no site</span>`:''}</div>
    </div></div>
    <div class="nsc87-passos">
      <button class="btn pri" id="nsc87-enviar" onclick="nsc87Enviar()"><i class="ti ti-cloud-upload"></i> Enviar agora</button>
      <button class="btn p" onclick="nsc87Conferir()"><i class="ti ti-list-search"></i> Conferir de novo</button>
      ${err?`<button class="btn p" onclick="nsc87Op('catTentar',{},'Tentando de novo…')"><i class="ti ti-reload"></i> Tentar de novo os com erro</button>`:''}
      <button class="btn p fantasma" style="color:var(--bad)" onclick="if(confirm('Desligar? O site para de receber preço, nome, fotos e produtos novos do portal (o estoque continua).'))nsc87Op('catDesligar',{},'Desligado — o estoque continua indo')"><i class="ti ti-power"></i> Desligar</button>
    </div>
    <div class="ns-barra" id="nsc87-barra" style="display:none"><i></i></div>
    <p class="apagado" style="font-size:12.5px;margin:8px 0 4px">Vai sozinho a cada 5 minutos e cerca de 1 minuto depois de qualquer mudança de produto ou foto.</p>
    <details ${NSC87.camposAbertos?'open':''} ontoggle="NSC87.camposAbertos=this.open" style="margin-top:6px"><summary style="cursor:pointer;font-weight:700">O que o portal manda</summary>${campos}
      <button class="btn p" id="nsc87-salvar" style="display:${NSC87.mudou?'inline-flex':'none'}" onclick="nsc87Op('catCampos',{campos:NSC87.campos},'Salvo ✔')"><i class="ti ti-device-floppy"></i> Salvar</button></details>
    ${(C.lista_erros||[]).length?`<details style="margin-top:8px"><summary style="cursor:pointer;font-weight:700;color:var(--bad)">Produtos com erro (${C.lista_erros.length})</summary><ul class="nsc87-err">${C.lista_erros.map(e=>`<li><b>${esc(e.nome)}</b> — ${esc(e.erro)} <span class="apagado">(${e.tentativas||0}×)</span></li>`).join('')}</ul></details>`:''}
    ${(c.erros||[]).length?`<details style="margin-top:8px"><summary style="cursor:pointer;font-size:13px" class="apagado">Últimos avisos (${c.erros.length})</summary><ul class="nsc87-err">${c.erros.map(e=>`<li>${esc(e)}</li>`).join('')}</ul></details>`:''}
    ${faltam}${resumo?`<details style="margin-top:8px" ${NSC87.resAberto?'open':''} ontoggle="NSC87.resAberto=this.open"><summary style="cursor:pointer;font-size:13px" class="apagado">Última conferência (${nsQuando(R.em)})</summary>${resumo}</details>`:''}</div>`;
}
function nsc87Mudou(){ NSC87.mudou = true; const b = $('#nsc87-salvar'); if(b) b.style.display = 'inline-flex'; }
async function nsc87Op(op, dados, aguarde){
  document.querySelectorAll('#tela .btn').forEach(b=>b.disabled=true);
  if(aguarde) toast(aguarde);
  try{
    const d = await api('admNuvemshop', {...S.adm.cred, op, ...dados});
    S.adm.dados = d; NSF = null; NSC87.campos = null; NSC87.mudou = false; render();
    return d;
  }catch(e){ toast(e.message, true); render(); return null; }
}
async function nsc87Conferir(){
  const d = await nsc87Op('catConferir', {campos:NSC87.campos}, 'Lendo o site inteiro… (até 1 min)');
  if(!d) return; NSC87.resAberto = true;
  const r = d.ns_cat_resumo || (nsc87D()||{}).resumo; NSC87.verTipo = r && Object.keys(r.tipos||{})[0] || null; render();
  if(r) toast(r.com_mudanca ? `${r.com_mudanca} produtos do site vão mudar — confira abaixo` : 'O site já está igual ao portal ✔');
}
async function nsc87Ligar(){
  const C = nsc87D() || {}, R = C.resumo || {};
  if(!confirm(`Ligar agora?\n\nO portal passa a mandar no site.${R.com_mudanca?`\n${R.com_mudanca} produtos do site vão ser atualizados aos poucos (alguns minutos).`:''}\nProduto novo cadastrado a partir de agora já entra publicado no site.`)) return;
  const d = await nsc87Op('catLigar', {campos:NSC87.campos}, 'Ligando e mandando as primeiras mudanças…');
  if(d){ const e = d.ns_cat_envio || {}; toast(`Ligado ✔ ${e.enviados||0} já foram para o site${e.restam?` · o resto vai sozinho nos próximos minutos`:''}`); }
}
async function nsc87Enviar(){
  if(NSC87.rodando) return; NSC87.rodando = true;
  const barra = $('#nsc87-barra'); if(barra){ barra.style.display='block'; barra.firstElementChild.style.width='20%'; }
  document.querySelectorAll('#tela .btn').forEach(b=>b.disabled=true);
  toast('Mandando para o site…');
  let tot = 0, cri = 0, voltas = 0, ocupado = false;
  try{
    while(voltas++ < 8){
      const d = await api('admNuvemshop', {...S.adm.cred, op:'catEnviar'});
      S.adm.dados = d; const r = d.ns_cat_envio || {};
      if(r.ocupado){ ocupado = true; break; }
      tot += r.enviados||0; cri += r.criados||0;
      if(barra) barra.firstElementChild.style.width = Math.min(95, 20 + voltas*12) + '%';
      if(!r.restam) break;
    }
    NSC87.rodando = false; render();
    toast(ocupado ? 'Já está mandando em segundo plano — confira daqui a pouco' : `Pronto ✔ ${tot} atualizados${cri?` · ${cri} criados`:''} no site`);
  }catch(e){ NSC87.rodando = false; toast(e.message, true); render(); }
}
async function nsc87CriarCats(){
  const c = (nsc87D()||{}).cfg || {};
  if(!confirm(`Criar no site as categorias:\n\n${(c.cats_faltam||[]).join('\n')}\n\nElas aparecem no menu da loja.`)) return;
  const d = await nsc87Op('catCriarCats', {nomes:c.cats_faltam||[]}, 'Criando as categorias no site…');
  if(d) toast(`${(d.ns_cat_criadas||[]).length} categoria(s) criada(s) ✔`);
}

/* encaixa o cartão na tela da Nuvemshop (depois de "O que sincroniza / Ações", antes de "Pedidos do site") */
const _admNuvemshop87 = admNuvemshop;
admNuvemshop = function admNuvemshop(){
  let h = _admNuvemshop87();
  const card = nsc87Cartao(); if(!card) return h;
  const ancora = h.indexOf('<h2 class="secao" style="margin-top:16px">Pedidos do site');
  if(ancora >= 0) return h.slice(0, ancora) + card + h.slice(ancora);
  const fim = h.lastIndexOf('<p class="apagado" style="font-size:12.5px;margin-top:14px');
  return fim >= 0 ? h.slice(0, fim) + card + h.slice(fim) : h + card;
};
