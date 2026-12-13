/* ═══════════ v93 (12/12/2026) — CLIENTES: conhecer a cliente e saber o que oferecer ═══════════
   Pedido da Madu: "um botão de Clientes pra saber o histórico, compras… pra conhecer melhor o cliente e saber melhor
   o que oferecer com base nas compras dele. Quero algo surpreendente, inclusive pra facilitar no pós-venda" ·
   "algo bem dinâmico e didático".
   1) Tela "Clientes" (menu Vendas + botão no Início): busca qualquer cliente, vistas por último, suas clientes da
      semana e aniversariantes. Tocar abre a ficha (a mesma do pós-venda, v66b).
   2) Ficha: bloco "✨ O que oferecer pra ela" — sugestões montadas pelo histórico de compras:
        🔁 Hora de repor   (consumível que ela levou e já deve ter acabado)
        🧩 Combina         (o que falta para o que ela já tem — ex.: tem brinquedo e nunca levou lubrificante)
        ❤️ A cara dela     (mais vendidos da categoria que ela mais leva e que ela ainda não levou)
        ⭐ Queridinhos     (cliente sem histórico: campeões da loja)
      Só produto com estoque na loja de quem está atendendo. Botão "Pôr na comanda" e "Atender agora".
   3) Comanda do PDV: ao identificar a cliente, aparecem até 3 sugestões na hora da venda.
   • Tudo calculado no navegador com o que o portal já tem (ficha v66b + catálogo + estoque). SEM servidor novo.
   • Nada disso vai para a cliente: as sugestões aparecem só dentro do portal.
   • Para voltar: tirar a linha do app93 no app9.js. */
(function(){ const st = document.createElement('style'); st.textContent = `
@keyframes cl93Sobe{from{opacity:0;transform:translateY(10px)}}
@keyframes cl93Brilho{0%{background-position:-200% 0}100%{background-position:200% 0}}
@keyframes cl93Pisca{0%,100%{transform:scale(1) rotate(0)}40%{transform:scale(1.25) rotate(-12deg)}70%{transform:scale(.95) rotate(8deg)}}
@keyframes cl93Onda{0%{box-shadow:0 0 0 0 rgba(227,16,31,.35)}100%{box-shadow:0 0 0 12px rgba(227,16,31,0)}}
.cl93{max-width:980px;margin:0 auto}
.cl93-hero{background:linear-gradient(120deg,#7a0a14,#E3101F 55%,#ff5a66);color:#fff;border-radius:22px;padding:20px 20px 18px;box-shadow:0 14px 34px -14px rgba(227,16,31,.55);position:relative;overflow:hidden;animation:cl93Sobe .35s both}
.cl93-hero::after{content:'👥';position:absolute;right:-6px;top:-18px;font-size:120px;opacity:.13;transform:rotate(-12deg)}
.cl93-hero h2{margin:0 0 4px;font-size:23px}.cl93-hero p{margin:0;font-size:14px;opacity:.95;max-width:560px;line-height:1.45}
.cl93-passos{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:14px}
.cl93-passos div{background:rgba(255,255,255,.16);border-radius:14px;padding:9px 11px;font-size:12.5px;line-height:1.35;display:flex;gap:8px;align-items:center;animation:cl93Sobe .4s both}
.cl93-passos div:nth-child(2){animation-delay:.12s}.cl93-passos div:nth-child(3){animation-delay:.24s}
.cl93-passos b{display:block;font-size:13.5px}.cl93-passos .n{background:#fff;color:#B30A17;font-weight:800;border-radius:50%;width:26px;height:26px;display:grid;place-items:center;flex:none}
@media(max-width:640px){.cl93-passos{grid-template-columns:1fr}.cl93-hero h2{font-size:20px}}
.cl93-busca{position:relative;margin:14px 0 6px}
.cl93-busca input{width:100%;padding:15px 16px 15px 46px;border-radius:16px;border:2px solid #f0d5d8;font:inherit;font-size:16px;background:#fff;box-shadow:0 2px 10px rgba(0,0,0,.04);transition:border-color .2s,box-shadow .2s}
.cl93-busca input:focus{outline:0;border-color:#E3101F;box-shadow:0 0 0 4px rgba(227,16,31,.12)}
.cl93-busca>i{position:absolute;left:16px;top:50%;transform:translateY(-50%);font-size:21px;color:#E3101F}
.cl93-sec{display:flex;align-items:center;gap:8px;margin:18px 2px 8px}.cl93-sec h4{margin:0;font-size:15px}.cl93-sec small{color:var(--creme2,#777);font-size:12.5px}
.cl93-lista{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:8px}
.cl93-cli{display:flex;gap:10px;align-items:center;background:#fff;border:1px solid #f0e6e7;border-radius:16px;padding:10px 12px;font:inherit;text-align:left;cursor:pointer;width:100%;animation:cl93Sobe .3s both;transition:transform .15s,box-shadow .15s,border-color .15s}
.cl93-cli:hover{transform:translateY(-2px);box-shadow:0 8px 20px -10px rgba(227,16,31,.35);border-color:#f3b7bd}.cl93-cli:active{transform:scale(.98)}
.cl93-cli .av{width:40px;height:40px;border-radius:50%;background:linear-gradient(135deg,#E3101F,#F5B524);color:#fff;font-weight:800;font-size:14px;display:grid;place-items:center;flex:none}
.cl93-cli .t{flex:1;min-width:0}.cl93-cli b{display:block;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cl93-cli small{display:block;color:var(--creme2,#777);font-size:12.5px;line-height:1.35}
.cl93-cli .ir{color:#E3101F;font-size:18px;flex:none}
.cl93-rec{display:flex;flex-wrap:wrap;gap:6px}
.cl93-rec button{border:1px solid #f0d5d8;background:#fff;border-radius:99px;padding:6px 13px;font:inherit;font-size:13.5px;cursor:pointer;animation:cl93Sobe .3s both;transition:transform .12s}
.cl93-rec button:hover{transform:translateY(-1px);border-color:#E3101F;color:#B30A17}
.cl93-vazio{background:#fff;border:1.5px dashed #f0d5d8;border-radius:16px;padding:16px;text-align:center;color:var(--creme2,#777);font-size:13.5px}
/* tile no Início */
.atalhos button.cl93-tile{border-color:rgba(227,16,31,.4)}.atalhos button.cl93-tile i{color:#E3101F}
/* bloco "O que oferecer" (ficha) */
.cl93-of{background:linear-gradient(135deg,#fff8e8,#fff);border:1.5px solid #f6d58a;border-radius:18px;padding:13px 14px 14px;margin-bottom:10px;box-shadow:0 6px 18px -12px rgba(227,154,0,.6);animation:cl93Sobe .4s both}
.cl93-of h4{margin:0;font-size:16px;display:flex;align-items:center;gap:7px}.cl93-of h4 .e{display:inline-block;animation:cl93Pisca 2.6s ease-in-out infinite}
.cl93-of .sub{font-size:12.5px;color:#6b5a3a;margin:3px 0 10px;line-height:1.4}
.cl93-lei{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}
.cl93-lei span{background:#fff;border:1px solid #f1e2bd;border-radius:99px;padding:3px 10px;font-size:12.5px;animation:cl93Sobe .35s both}
.cl93-grade{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:9px}
.cl93-p{background:#fff;border:1px solid #f0e6e7;border-radius:16px;padding:10px;display:flex;flex-direction:column;gap:6px;animation:cl93Sobe .4s both;transition:transform .15s,box-shadow .15s;position:relative}
.cl93-p:hover{transform:translateY(-3px);box-shadow:0 10px 22px -12px rgba(0,0,0,.35)}
.cl93-p .topo{display:flex;gap:9px;align-items:center}.cl93-p .topo .pf,.cl93-p .topo .pf-emo{border-radius:12px;flex:none}
.cl93-p .nm{font-size:13.5px;font-weight:700;line-height:1.25;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.cl93-p .pr{font-size:15px;font-weight:800;color:#B30A17}.cl93-p .pr s{font-size:11.5px;color:#999;font-weight:500;margin-left:4px}
.cl93-tag{display:inline-flex;align-items:center;gap:4px;font-size:11px;font-weight:800;border-radius:99px;padding:2px 9px;align-self:flex-start;letter-spacing:.2px}
.cl93-tag.repor{background:#fff0dc;color:#a35a00}.cl93-tag.combina{background:#efe6ff;color:#6a2bc2}.cl93-tag.favorita{background:#fde8ea;color:#B30A17}.cl93-tag.queridinho{background:#fff3d6;color:#8a5a00}
.cl93-p .mot{font-size:12.5px;color:#444;line-height:1.35;flex:1}
.cl93-p .est{font-size:11.5px;color:#1a7f4b;font-weight:700}.cl93-p .est.duv{color:#a35a00}
.cl93-add{border:0;border-radius:12px;background:#1C1416;color:#fff;font:inherit;font-weight:700;font-size:13px;padding:8px 10px;cursor:pointer;display:flex;gap:6px;align-items:center;justify-content:center;transition:transform .12s,background .2s}
.cl93-add:hover{transform:translateY(-1px)}.cl93-add:active{transform:scale(.96)}.cl93-add.foi{background:#1a7f4b}
.cl93-atender{background:#F5B524!important;color:#1C1416!important;animation:cl93Onda 1.8s ease-out infinite}
.cl93-ir{margin-top:10px;width:100%;border:0;border-radius:14px;background:linear-gradient(120deg,#B30A17,#E3101F);color:#fff;font:inherit;font-weight:800;font-size:14.5px;padding:11px;cursor:pointer;display:flex;gap:8px;align-items:center;justify-content:center;animation:cl93Sobe .3s both}
.cl93-sk{height:74px;border-radius:14px;background:linear-gradient(90deg,#f6efe0 25%,#fffaf0 50%,#f6efe0 75%);background-size:200% 100%;animation:cl93Brilho 1.2s linear infinite}
.cl93-uc .sub{font-size:12.5px;color:var(--creme2,#777);margin:-4px 0 6px}
.cl93-c{border-top:1px solid var(--linha,#eee);padding:10px 0;animation:cl93Sobe .3s both}
.cl93-c .l1{display:flex;gap:8px;align-items:center}.cl93-c .l1 b{font-size:14.5px}.cl93-c .l1 .v{margin-left:auto;font-weight:800;white-space:nowrap}
.cl93-c .tg{font-size:10.5px;font-weight:800;border-radius:99px;padding:2px 8px;background:#e8f7ee;color:#1a7f4b;white-space:nowrap}
.cl93-c .tg.s{background:#e6f0ff;color:#1d4ed8}.cl93-c .tg.k{background:#eef3ff;color:#3355aa}.cl93-c .tg.a{background:#f3ecdf;color:#7a5a2a}
.cl93-c .l2{font-size:12.5px;color:var(--creme2,#777);margin:2px 0 6px}
.cl93-c .its{display:flex;flex-wrap:wrap;gap:6px}
.cl93-c .its span{display:inline-flex;align-items:center;gap:6px;background:var(--fundo,#f6f4f4);border-radius:10px;padding:3px 9px 3px 3px;font-size:12.5px;max-width:100%}
.cl93-c .its span .pf,.cl93-c .its span .pf-emo{border-radius:8px;flex:none}.cl93-c .its i{font-style:normal;font-weight:800;color:#8a5a00}
/* comanda do PDV */
.cl93-cmd{background:linear-gradient(135deg,#fff8e8,#fff);border:1.5px solid #f6d58a;border-radius:16px;padding:10px 11px;margin:8px 0;color:#1C1416;animation:cl93Sobe .35s both}
.cl93-cmd.topo{margin:8px 12px;flex:none}
.cl93-cmd .c93cab{display:flex;align-items:center;gap:7px;cursor:pointer;user-select:none}
.cl93-cmd .c93cab b{font-size:14px;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.cl93-cmd .c93cab .e{animation:cl93Pisca 2.6s ease-in-out infinite;display:inline-block}
html body .cl93-cmd .c93cab button{border:0;background:none;width:auto;height:auto;min-width:0;font:inherit;font-size:12px;color:#8a5a00;cursor:pointer;padding:2px 4px;font-weight:700;flex:none}
.cl93-cmd .dica{font-size:11.5px;color:#6b5a3a;margin:2px 0 6px;line-height:1.35}
.cl93-l{display:flex;gap:8px;align-items:center;padding:6px 0;border-top:1px solid #f4e7c6;animation:cl93Sobe .35s both}
.cl93-l .pf,.cl93-l .pf-emo{border-radius:10px;flex:none}
.cl93-l .t{flex:1;min-width:0}.cl93-l .t b{display:block;font-size:13px;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cl93-l .t small{display:block;font-size:11.5px;color:#555;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cl93-l .v{font-weight:800;font-size:13px;color:#B30A17;white-space:nowrap}
html body .cl93-cmd .c93mais{width:32px;height:32px;min-width:32px;padding:0;opacity:1;border-radius:50%;border:0;background:#E3101F;color:#fff;font-size:21px;font-weight:700;line-height:1;cursor:pointer;flex:none;display:grid;place-items:center;transition:transform .12s}
html body .cl93-cmd .c93mais:hover{transform:scale(1.1)}html body .cl93-cmd .c93mais:active{transform:scale(.9)}
html body .cl93-cmd .c93ver{border:0;background:none;height:auto;color:#B30A17;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer;padding:6px 0 0;width:100%;text-align:center}
@media(prefers-reduced-motion:reduce){.cl93-hero,.cl93-passos div,.cl93-cli,.cl93-p,.cl93-of,.cl93-cmd,.cl93-l,.cl93-of h4 .e,.cl93-cmd .c93cab .e,.cl93-atender{animation:none}}
`; document.head.appendChild(st); })();

const CL93 = { q:'', res:null, t:null, buscando:false, fichas:{}, pedindo:{}, postos:new Set(), fechado:false, TTL:10*60e3 };

/* ═════════ 1) o "cérebro": lê o histórico e monta as sugestões ═════════ */
/* família do produto pelo nome + categoria (a ordem importa: o primeiro que bater vale) */
const CL93_FAM = [
  ['brinquedo',    /vibrador|vibro\b|plug\b|dildo|protese|masturbador|sugador|bullet|rabbit|varinha|capa peniana|cinta peniana|strap/],
  ['higienizador', /higieniz|toy ?clean|limpador de|cleaner/],
  ['preservativo', /preservativ|camisinha/],
  ['lubrificante', /lubrific|deslizante|\blub\b|siliconad/],
  ['retardante',   /retard|prolong|dessensibil|anestes/],
  ['excitante',    /excit|\bhot\b|\bice\b|esquenta|esfria|vibra(nte)? liquid|eletriz|sensibiliz|orgasm|adstring|apert|pulsa|choque|formiga/],
  ['perfume',      /perfume|colonia|feromon|body ?splash|desodorante|sabonete|hidratante|clareador|depila/],
  ['massagem',     /massag|\bvela\b|oleo|beijav|comest|bolinha|capsula|calda|gel /],
  ['brinquedo',    /\banel\b|\begg\b|pompo|bomba|estimulador|ponto g|penis|capsula vibr/],
  ['lingerie',     /lingerie|calcinha|sutia|\bbody\b|corset|espartilho|camisola|baby ?doll|\bmeia|cinta.?liga|tanga|fio dental|conjunto|robe\b|cropped|macaquinho|cueca|sunga/],
  ['fantasia',     /fantasia|cosplay|uniforme|enfermeira|policial|colegial|coelhinha/],
  ['fetiche',      /algema|chicote|bdsm|mordaca|coleira|palmat|chibata|separador|amarra|vendas? para|tapa.?olho|fetiche/],
  ['jogo',         /\bjogo|\bdado|baralho|raspad|roleta|cartas/]
];
const CL93_NOME = {brinquedo:'brinquedo', higienizador:'higienizador de brinquedo', preservativo:'preservativo', lubrificante:'lubrificante', retardante:'retardante', excitante:'gel excitante', perfume:'perfumaria íntima', massagem:'massagem e beijáveis', lingerie:'lingerie', fantasia:'fantasia', fetiche:'acessório', jogo:'jogo'};
/* quanto tempo um consumível costuma durar (dias) quando ainda não dá para medir pelo ritmo dela */
const CL93_DURA = {lubrificante:45, excitante:45, retardante:45, massagem:60, perfume:60, higienizador:90, preservativo:30};
const cl93Txt = p => ' ' + semAcento((p.nome||'') + ' ' + (p.categoria||p.cat||'')).replace(/[^a-z0-9]+/g,' ') + ' ';
function cl93Fam(p){ if(!p) return ''; if(p._f93 !== undefined) return p._f93; const t = cl93Txt(p), m = CL93_FAM.find(([,r])=>r.test(t)); const f = m ? m[0] : ''; try{ Object.defineProperty(p, '_f93', {value:f, enumerable:false, writable:true}); }catch(e){} return f; }
const cl93Dias = (de, ate) => Math.round((new Date(String(ate).slice(0,10)+'T12:00:00Z') - new Date(String(de).slice(0,10)+'T12:00:00Z'))/864e5);
function cl93Loja(){ try{ if(S.tela==='portal' && typeof PDV!=='undefined' && PDV.loja) return PDV.loja; if(S.tela==='portal') return lojaAtual(); }catch(e){} return ''; }
/* estoque na loja: número, ou null quando o portal ainda não tem a contagem daquele produto */
function cl93Est(pid, loja){
  try{ const E = estD(); if(!E || E.semServidor || !(E.saldos||[]).length) return null;
    if(loja){ const q = estQtdDe(pid, estPrateleira(loja)); if(q !== null) return q;
      /* sem registro nesta loja: se o produto já foi contado em outra, aqui é zero; se nunca foi contado, não sabemos */
      return E.saldos.some(s=>s.produto_id===pid) ? 0 : null; }
    let t = null; E.saldos.forEach(s=>{ if(s.produto_id===pid){ t = (t||0) + (Number(s.qtd)||0); } }); return t;
  }catch(e){ return null; }
}

/** ficha (v66b) → { lista:[{p, tipo, motivo, est}], leitura:[texto] } */
function cl93Sugerir(f, opt){
  opt = opt || {};
  const loja = opt.loja !== undefined ? opt.loja : cl93Loja(), hoje = hojeISO(), max = opt.max || 5;
  const P = ((typeof pdvD==='function' && pdvD().produtos) || []).filter(p=>p.ativo!==false && precoDe(p) > 0);
  const fora = new Set(opt.fora || []), pop = (()=>{ try{ return maisVendidos(); }catch(e){ return {}; } })();
  /* o que ela já levou */
  const ja = {}, tem = {}, cats = {}, datas = [];
  (f.historico||[]).forEach(v=>{
    if(v.data) datas.push(v.data);
    (v.itens||[]).forEach(i=>{
      const p = (typeof pv66Prod==='function' && pv66Prod(i)) || null, k = p ? p.id : 'n:'+semAcento(i.nome||'');
      const fam = cl93Fam(p || {nome:i.nome});
      const o = ja[k] || (ja[k] = {p, nome:(p&&p.nome)||i.nome, fam, dias:new Set()});
      if(v.data) o.dias.add(v.data);
      if(fam) tem[fam] = (tem[fam]||0) + 1;
      const c = p ? catsDe(p)[0] : ''; if(c) cats[c] = (cats[c]||0) + 1;
    });
  });
  const levou = new Set(Object.keys(ja)), usados = new Set();
  const okEst = p => { const q = cl93Est(p.id, loja); return q === null ? null : q > 0 ? q : 0; };
  const rank = (a, b) => (pop[b.id]||0) - (pop[a.id]||0) || ((b.foto?1:0) - (a.foto?1:0)) || precoDe(a) - precoDe(b);
  /* escolhe produtos (com estoque primeiro; sem contagem só se faltar) */
  const pegar = (filtro, n, extra) => {
    const c = P.filter(p=>!usados.has(p.id) && !fora.has(p.id) && filtro(p)).map(p=>({p, est:okEst(p)})).filter(x=>x.est !== 0);
    c.sort((a,b)=> ((a.est===null)-(b.est===null)) || (extra ? extra(a.p,b.p) : 0) || rank(a.p,b.p));
    return c.slice(0, n);
  };
  const lista = [], por = (x, tipo, motivo) => { usados.add(x.p.id); lista.push({p:x.p, tipo, motivo, est:x.est}); };

  /* 🔁 hora de repor */
  const repor = [];
  Object.keys(ja).forEach(k=>{
    const o = ja[k]; if(!CL93_DURA[o.fam]) return;
    const ds = [...o.dias].sort(), ult = ds[ds.length-1]; if(!ult) return;
    const dias = cl93Dias(ult, hoje); if(dias > 400) return;
    let ritmo = CL93_DURA[o.fam];
    if(ds.length >= 2) ritmo = Math.max(15, Math.min(180, Math.round(cl93Dias(ds[0], ult)/(ds.length-1))));
    if(dias < Math.max(20, ritmo*.8)) return;
    repor.push({o, dias, vezes:ds.length, ritmo});
  });
  repor.sort((a,b)=> b.vezes - a.vezes || a.dias - b.dias);
  repor.slice(0, 4).forEach(r=>{
    if(lista.filter(x=>x.tipo==='repor').length >= 2) return;
    const quando = r.dias >= 60 ? `há ${Math.round(r.dias/30)} meses` : `há ${r.dias} dias`;
    const p = r.o.p; if(p && (fora.has(p.id) || usados.has(p.id))) return;   /* já está na comanda: não precisa de parecido */
    const e = p && precoDe(p) > 0 && p.ativo !== false ? okEst(p) : 0;
    if(p && e !== 0){ por({p, est:e}, 'repor', r.vezes >= 2 ? `Ela já levou ${r.vezes}× (a última ${quando}). Deve estar no fim: ofereça de novo.` : `Levou ${quando}. Já deve estar acabando: pergunte se gostou e ofereça outro.`); return; }
    /* o mesmo produto não tem na loja: oferece um parecido */
    const alt = pegar(x=>cl93Fam(x)===r.o.fam && !levou.has(x.id), 1)[0];
    if(alt) por(alt, 'repor', `Ela levou “${r.o.nome}” ${quando} e deve ter acabado. Esse não tem na loja agora: ofereça este parecido.`);
  });

  /* 🧩 combina com o que ela já tem */
  const regras = [
    [()=>tem.brinquedo && !tem.lubrificante, 'lubrificante', 'Ela tem brinquedo e nunca levou lubrificante. Explique que deixa o uso muito mais gostoso.'],
    [()=>tem.brinquedo && !tem.higienizador, 'higienizador', 'Pra cuidar do brinquedo que ela já tem: limpa do jeito certo e faz durar mais.'],
    [()=>tem.lingerie && !tem.massagem && !tem.perfume, 'massagem', 'Ela gosta de lingerie. Um beijável ou óleo de massagem completa a noite.'],
    [()=>(tem.excitante||tem.lubrificante||tem.massagem) && !tem.brinquedo, 'brinquedo', 'Ela só leva cosméticos. Boa hora de apresentar um brinquedo pra usar junto.'],
    [()=>tem.brinquedo && !tem.excitante, 'excitante', 'Pra usar com o brinquedo que ela já tem: o gel excitante aumenta a sensação.'],
    [()=>tem.lingerie && !tem.fantasia, 'fantasia', 'Ela gosta de lingerie. Mostre uma fantasia pra variar.'],
    [()=>datas.length >= 2 && !tem.jogo, 'jogo', 'Ela já é cliente e nunca levou um jogo. Ótimo pra apimentar e bom de presentear.']
  ];
  const teto = Math.max(160, (Number(f.ticket)||0) * 1.6);
  regras.forEach(([vale, fam, motivo])=>{
    if(lista.filter(x=>x.tipo==='combina').length >= 2 || !vale()) return;
    const x = pegar(p=>cl93Fam(p)===fam && !levou.has(p.id) && (fam!=='brinquedo' || precoDe(p) <= teto), 1)[0];
    if(x) por(x, 'combina', motivo);
  });

  /* ❤️ a cara dela: categoria que ela mais leva, o que ela ainda não levou */
  const catFav = Object.keys(cats).sort((a,b)=>cats[b]-cats[a])[0] || '';
  const famFav = Object.keys(tem).sort((a,b)=>tem[b]-tem[a])[0] || '';
  if(lista.length < max && (catFav || famFav)){
    const daCat = p => !!catFav && catsDe(p).includes(catFav);
    pegar(p=>!levou.has(p.id) && precoDe(p) <= teto && (daCat(p) || (famFav && cl93Fam(p)===famFav)), max - lista.length, (a,b)=>daCat(b)-daCat(a))
      .forEach(x=>por(x, 'favorita', `${daCat(x.p) ? `É de ${catFav}, o que ela mais leva,` : `É ${CL93_NOME[famFav] || famFav}, do tipo que ela gosta,`} e este ela ainda não levou.${pop[x.p.id] ? ' Está saindo bem na loja.' : ''}`));
  }
  /* ⭐ sem histórico (ou faltou): queridinhos da loja */
  if(lista.length < Math.min(max, 3)){
    pegar(p=>!levou.has(p.id) && (pop[p.id]||0) > 0, Math.min(max, 3) - lista.length)
      .forEach(x=>por(x, 'queridinho', datas.length ? 'Um dos mais vendidos da loja este mês.' : 'Ainda não sabemos o gosto dela. Comece pelos mais vendidos da loja.'));
  }

  /* leitura rápida (didático): quem é essa cliente em 3 frases curtas */
  const leitura = [];
  if(catFav || famFav) leitura.push(`❤️ Mais leva: ${catFav || CL93_NOME[famFav]}`);
  const dd = [...new Set(datas)].sort();
  if(dd.length >= 3){ const r = Math.round(cl93Dias(dd[0], dd[dd.length-1])/(dd.length-1)); if(r > 0) leitura.push(`🗓️ Costuma voltar a cada ~${r >= 60 ? Math.round(r/30)+' meses' : r+' dias'}`); }
  if(f.dias_ultima != null && f.dias_ultima >= 90) leitura.push(`💭 Sumida há ${Math.round(f.dias_ultima/30)} meses`);
  else if(dd.length === 1) leitura.push('🌱 Só comprou uma vez');
  if(f.ticket > 0) leitura.push(`💰 Costuma gastar ${brl2(f.ticket)}`);
  if(f.cashback) leitura.push(`💸 Tem ${brl2(f.cashback.saldo)} de cashback pra usar`);
  if(f.premios_pendentes) leitura.push('🎁 Tem prêmio pra receber');
  return {lista: lista.slice(0, max), leitura, loja};
}
const CL93_TAG = {repor:['🔁','Hora de repor'], combina:['🧩','Combina com ela'], favorita:['❤️','A cara dela'], queridinho:['⭐','Queridinho da loja']};

/* ═════════ ficha em memória (a mesma do servidor v66b) ═════════ */
async function cl93Ficha(id){
  const c = CL93.fichas[id];
  if(c && Date.now() - c.em < CL93.TTL) return c.f;
  if(CL93.pedindo[id]) return CL93.pedindo[id];
  const p = pv66Api({op:'ficha', cliente_id:id}).then(r=>{ CL93.fichas[id] = {f:r.ficha, em:Date.now()}; return r.ficha; }).finally(()=>{ delete CL93.pedindo[id]; });
  CL93.pedindo[id] = p; return p;
}
const cl93Equipe = () => S.tela==='portal' && !!S.sess?.dados;
const cl93On = () => cl93Equipe() && (typeof mod45On!=='function' || mod45On('pdv'));

/* ═════════ pôr na comanda (com a cliente junto) ═════════ */
async function cl93Cliente(id){
  if(typeof FID==='undefined') return true;
  fidRestaurar(); pdvCarregarCarrinho();
  if(FID.cli && FID.cli.id === id) return true;
  if(FID.cli && PDV.car.length){ toast(`A comanda está com ${primeiroNome(FID.cli.nome)}. Finalize ou limpe antes de trocar de cliente.`, true); return false; }
  const r = await fidApi('cartao', {id});
  FID.cli = r.cartao; FID.escolhas = {}; FID.usarCash = false; FID.fresco = true;
  PDV.cli = r.cartao.nome; PDV.tel = r.cartao.tel || ''; PDV.verCli = false;
  fidGuardar(); pdvGuardar();
  return true;
}
async function cl93Por(pid, cliId, bt){
  const p = pdvD().produtos.find(x=>x.id===pid); if(!p) return;
  if(bt) bt.disabled = true;
  try{
    if(cliId && !(await cl93Cliente(cliId))) return;
    pdvCarregarCarrinho();
    const l = PDV.car.find(i=>i.id===pid);
    if(l) l.qtd++; else PDV.car.push({k:'p:'+pid, id:pid, nome:p.nome, preco:precoDe(p), cat:p.categoria, qtd:1});
    if(!PDV.uid) PDV.uid = pdvNovoUid();
    pdvGuardar(); CL93.postos.add(pid);
    toast(`🛒 ${p.nome} na comanda`);
    if(document.getElementById('pdv-comanda')){ if(bt && typeof pdvVoar==='function') try{ pdvVoar(bt, emojiDe(p)); }catch(e){} pdvPintar(true); }
    if(PV66F.id) pv66FPintar();
  }catch(e){ toast(e.message, true); }
  finally{ if(bt) bt.disabled = false; }
}
async function cl93Atender(id, bt){
  if(bt) bt.disabled = true;
  try{ if(!(await cl93Cliente(id))) return; pv66FFechar(); fecharModal(); S.portalTab = 'pdv'; S.protoAberto = null; render(); toast('💳 Cliente na comanda. Boa venda!'); }
  catch(e){ toast(e.message, true); }
  finally{ if(bt) bt.disabled = false; }
}
function cl93IrCaixa(){ pv66FFechar(); fecharModal(); S.portalTab = 'pdv'; S.protoAberto = null; render(); }

/* ═════════ 2) bloco na ficha ═════════ */
function cl93Cartao(x, i, cliId){
  const [e, n] = CL93_TAG[x.tipo], p = x.p, pode = cl93On(), ja = CL93.postos.has(p.id) && typeof PDV!=='undefined' && PDV.car.some(c=>c.id===p.id);
  const est = x.est === null ? '<span class="est duv">confira na prateleira</span>' : `<span class="est">✔ tem ${estFmt(x.est)} na loja</span>`;
  return `<div class="cl93-p" style="animation-delay:${i*80}ms"><span class="cl93-tag ${x.tipo}">${e} ${n}</span>
    <div class="topo">${pIco(p, 54)}<div style="min-width:0"><div class="nm">${esc(p.nome)}</div><div class="pr">${brl2(precoDe(p))}${precoDe(p)<p.preco?`<s>${brl2(p.preco)}</s>`:''}</div></div></div>
    <div class="mot">${esc(x.motivo)}</div>${est}
    ${pode?`<button class="cl93-add ${ja?'foi':''}" onclick="cl93Por('${esc(p.id)}','${esc(cliId)}',this)"><i class="ti ${ja?'ti-check':'ti-shopping-cart-plus'}"></i> ${ja?'Na comanda · pôr mais 1':'Pôr na comanda'}</button>`:''}</div>`;
}
function cl93BlocoFicha(f){
  let s; try{ s = cl93Sugerir(f, {max:5}); }catch(e){ console.warn('v93', e); return ''; }
  const nome = primeiroNome(f.nome||''), temCar = cl93On() && typeof PDV!=='undefined' && PDV.car.length && typeof FID!=='undefined' && FID.cli && FID.cli.id===f.id;
  const lojaN = s.loja ? (S.boot?.lojas?.[s.loja]?.nome || s.loja) : '';
  return `<div class="cl93-of"><h4><span class="e">✨</span> O que oferecer pra ${esc(nome)}</h4>
    <div class="sub">Sugestões pelo que ela já comprou${lojaN?`, só com o que tem na <b>Loja ${esc(lojaN)}</b>`:''}. Leia o motivo em cada cartão: é a sua deixa pra puxar o assunto. <b>Isso fica só aqui no portal.</b></div>
    ${s.leitura.length?`<div class="cl93-lei">${s.leitura.map((t,i)=>`<span style="animation-delay:${i*60}ms">${esc(t)}</span>`).join('')}</div>`:''}
    ${s.lista.length?`<div class="cl93-grade">${s.lista.map((x,i)=>cl93Cartao(x,i,f.id)).join('')}</div>`:`<div class="cl93-vazio">Ainda não deu pra montar sugestão (catálogo ou estoque sem dados). Veja abaixo o que ela mais leva.</div>`}
    ${temCar?`<button class="cl93-ir" onclick="cl93IrCaixa()"><i class="ti ti-cash-register"></i> Ir para o caixa (${PDV.car.reduce((t,i)=>t+i.qtd,0)} na comanda)</button>`:''}</div>`;
}
/* v93c: "Últimas compras" sobe para logo depois das sugestões — 10 últimas (loja, WhatsApp/Insta, site e sistema antigo),
   com a foto de cada produto e "Ver todas". Os pedidos do site vêm do servidor (CLIENTES93.gs). */
function cl93Ultimas(h, f){
  const ini = h.indexOf('<div class="pv66-bx"><h4>🛍️ Histórico de compras'); if(ini < 0) return h;
  let fim = h.indexOf('<div class="pv66-bx"><h4>💬', ini); if(fim < 0) fim = h.lastIndexOf('</div>');
  if(fim <= ini) return h;
  const loja = l => S.boot?.lojas?.[l]?.nome || (l ? l[0].toUpperCase()+l.slice(1) : '');
  const TG = {site:['s','🌐 Site'], kommo:['k','WhatsApp/Insta'], antigo:['a','sistema antigo'], portal:['l','🏬 Loja']};
  const lista = PV66F.todas ? f.historico : f.historico.slice(0, 10);
  const linha = (v, i) => { const [cl, tx] = TG[v.origem] || TG.portal;
    return `<div class="cl93-c" style="animation-delay:${Math.min(i,10)*45}ms"><div class="l1"><b>${pv66D(v.data)}</b><span class="tg ${cl}">${tx}</span><span class="v">${brl2(v.total)}</span></div>
      <div class="l2">${[v.hora, v.origem==='site' ? (v.numero?'pedido #'+v.numero:'') : loja(v.loja), v.vendedora ? 'vendeu: <b>'+esc(v.vendedora)+'</b>' : ''].filter(Boolean).join(' · ')}</div>
      <div class="its">${v.itens.length ? v.itens.map(x=>`<span>${pv66Ico(x, 26)}${Number(x.qtd)!==1?'<i>'+esc(String(x.qtd).replace('.',','))+'×</i> ':''}${esc(x.nome)}</span>`).join('') : '<small class="apagado">sem produtos registrados</small>'}</div></div>`; };
  const bloco = `<div class="pv66-bx cl93-uc"><h4>🛍️ Últimas compras <small class="apagado">(${f.historico_total}${f.compras_site?` · ${f.compras_site} pelo site`:''})</small></h4>
    <div class="sub">Da mais nova para a mais antiga${f.site_ok?', loja e site juntos':''}. Olhe o que ela levou antes de oferecer.</div>
    ${lista.length ? lista.map(linha).join('') : '<p class="suave" style="font-size:13.5px;margin:0">Nenhuma compra registrada ainda.</p>'}
    ${!PV66F.todas && f.historico.length > 10 ? `<button class="btn p" style="width:100%;margin-top:8px" onclick="PV66F.todas=true;pv66FPintar()"><i class="ti ti-chevron-down"></i> Ver todas (${f.historico.length})</button>` : ''}</div>`;
  h = h.slice(0, ini) + h.slice(fim);
  const a = h.indexOf('<div class="pv66-bx"><h4>💳');
  return a >= 0 ? h.slice(0, a) + bloco + h.slice(a) : h;
}
if(typeof pv66FHtml==='function'){
  const _pv66FHtmlV93 = pv66FHtml;
  pv66FHtml = function pv66FHtml(){
    let h = _pv66FHtmlV93.apply(this, arguments);
    const f = PV66F.d; if(!f || f.erro) return h;
    try{
      CL93.fichas[f.id] = {f, em:Date.now()}; cl93Lembrar(f);
      const a = h.indexOf('<div class="pv66-bx"><h4>💳');
      if(a >= 0) h = h.slice(0, a) + cl93BlocoFicha(f) + h.slice(a);
      h = cl93Ultimas(h, f);
      if(cl93On()) h = h.replace('<div class="acts">', `<div class="acts"><button class="cl93-atender" onclick="cl93Atender('${esc(f.id)}',this)"><i class="ti ti-shopping-cart"></i> Atender agora</button>`);
    }catch(e){ console.warn('v93', e); }
    return h;
  };
}

/* ═════════ 3) sugestões na comanda do PDV ═════════ */
function cl93CmdHtml(){
  const c = FID.cli, cache = CL93.fichas[c.id], nome = primeiroNome(c.nome||'');
  const cab = (extra='') => `<div class="c93cab" onclick="CL93.fechado=!CL93.fechado;cl93CmdPintar()"><span class="e">✨</span><b>Ofereça pra ${esc(nome)}</b>${extra}<button>${CL93.fechado?'mostrar':'esconder'}</button></div>`;
  if(!cache){
    if(!CL93.pedindo[c.id]) cl93Ficha(c.id).then(()=>cl93CmdPintar(), ()=>{ CL93.fichas[c.id] = {f:null, em:Date.now()}; cl93CmdPintar(); });
    return cab() + (CL93.fechado?'':`<div class="dica">Lendo o histórico dela…</div><div class="cl93-sk"></div>`);
  }
  if(!cache.f) return '';
  let s; try{ s = cl93Sugerir(cache.f, {max:3, loja:PDV.loja, fora:PDV.car.map(i=>i.id).filter(Boolean)}); }catch(e){ console.warn('v93', e); return ''; }
  if(!s.lista.length) return '';
  if(CL93.fechado) return cab(`<small style="color:#8a5a00;font-size:11.5px;flex:none">${s.lista.length} ideia${s.lista.length>1?'s':''}</small>`);
  return cab() + `<div class="dica">Pelo que ela já comprou. Toque no <b>+</b> pra pôr na comanda.</div>`
    + s.lista.map((x,i)=>{ const [e,n] = CL93_TAG[x.tipo]; return `<div class="cl93-l" style="animation-delay:${i*90}ms" title="${esc(x.motivo)}">${pIco(x.p, 38)}
        <div class="t"><b>${esc(x.p.nome)}</b><small><span class="cl93-tag ${x.tipo}" style="font-size:10px;padding:0 6px">${e} ${n}</span> ${esc(x.motivo)}</small></div>
        <span class="v">${brl2(precoDe(x.p))}</span><button class="c93mais" title="Pôr na comanda" onclick="cl93Por('${esc(x.p.id)}','',this)">+</button></div>`; }).join('')
    + `<button class="c93ver" onclick="pv66Ficha('${esc(c.id)}')">Ver a ficha completa e os motivos <i class="ti ti-chevron-right"></i></button>`;
}
function cl93CmdPintar(){
  const el = document.getElementById('pdv-comanda'); if(!el) return;
  let box = document.getElementById('cl93-cmd');
  if(typeof FID==='undefined' || !FID.cli || !cl93On() || typeof pv66Api!=='function'){ if(box) box.remove(); return; }
  let h = ''; try{ h = cl93CmdHtml(); }catch(e){ console.warn('v93', e); }
  if(!h){ if(box) box.remove(); return; }
  if(!box){
    const itens = el.querySelector('#pdv-itens'), ancora = itens || document.getElementById('fid-box'); if(!ancora) return;
    box = document.createElement('div'); box.id = 'cl93-cmd'; box.className = 'cl93-cmd' + (itens ? ' topo' : ''); ancora.after(box);
  }
  box.innerHTML = h;
}
if(typeof pdvPintarComanda==='function'){
  const _pdvPintarComandaV93 = pdvPintarComanda;
  pdvPintarComanda = function pdvPintarComanda(){
    const r = _pdvPintarComandaV93.apply(this, arguments);
    try{ cl93CmdPintar(); }catch(e){ console.warn('v93', e); }
    return r;
  };
}

/* ═════════ 4) tela "Clientes" ═════════ */
function cl93RecKey(){ return 'lv_cl93_rec_' + (S.sess?.eid || 'adm'); }
function cl93Lembrar(f){
  if(!cl93Equipe() || !f || !f.id) return;
  const l = (LS.get(cl93RecKey(), []) || []).filter(x=>x.id !== f.id); l.unshift({id:f.id, nome:f.nome});
  LS.set(cl93RecKey(), l.slice(0, 8));
}
function cl93Cli(c, i, sub){
  return `<button class="cl93-cli" style="animation-delay:${Math.min(i,12)*40}ms" onclick="pv66Ficha('${esc(c.id)}')"><span class="av">${esc(fidIni(c.nome))}</span>
    <span class="t"><b>${esc(c.nome)}</b><small>${sub}</small></span><i class="ti ti-chevron-right ir"></i></button>`;
}
function cl93ResHtml(){
  const q = CL93.q.trim();
  if(!q) return '';
  const dig = q.replace(/\D/g,''), ok = /\d/.test(q) ? dig.length >= 4 : q.length >= 2;
  if(!ok) return `<div class="cl93-vazio">Digite pelo menos <b>2 letras</b> do nome ou os <b>4 últimos números</b> do WhatsApp.</div>`;
  if(CL93.buscando || !CL93.res) return `<div class="cl93-lista"><div class="cl93-sk"></div><div class="cl93-sk"></div></div>`;
  if(CL93.res.erro) return `<div class="cl93-vazio">${esc(CL93.res.erro)}</div>`;
  if(!CL93.res.lista.length) return `<div class="cl93-vazio">Ninguém com “${esc(q)}”. Confira o nome ou tente o final do WhatsApp. Cliente nova se cadastra na comanda do <b>Vender</b>, em “Cliente fidelidade”.</div>`;
  return `<div class="cl93-lista">${CL93.res.lista.map((c,i)=>cl93Cli(c, i, `WhatsApp ${esc(c.tel_mask||'—')}${c.ultima?` · última compra ${ddmm(String(c.ultima).slice(0,10))}`:' · ainda sem compra no portal'}${c.selos?` · ${c.selos} selo${c.selos>1?'s':''}`:''}${c.cashback>0?` · 💸 ${brl2(c.cashback)}`:''}${c.pendentes?' · 🎁 prêmio':''}`)).join('')}</div>`
    + (CL93.res.lista.length >= 40 ? '<p class="apagado" style="font-size:12px;margin:8px 2px 0">Mostrando as 40 mais parecidas. Digite mais do nome.</p>' : '');
}
function cl93ExtrasHtml(){
  if(CL93.q.trim()) return '';
  const rec = LS.get(cl93RecKey(), []) || [], d = typeof REL!=='undefined' ? REL.d : null, eu = S.sess?.eid;
  let h = '';
  if(rec.length) h += `<div class="cl93-sec"><span style="font-size:19px">🕘</span><h4>Vistas por último</h4></div><div class="cl93-rec">${rec.map((c,i)=>`<button style="animation-delay:${i*40}ms" onclick="pv66Ficha('${esc(c.id)}')">${esc(c.nome)}</button>`).join('')}</div>`;
  if(!d){
    /* v94c: espera o carregamento que já estiver em andamento (antes ficava no "carregando" para sempre quando a
       lista tinha começado a carregar no Início) e, se falhar, mostra "Tentar de novo" em vez de ficar piscando */
    if(CL93.relFalhou) return h + `<div class="cl93-vazio" style="margin-top:14px">Não deu para carregar as listas agora. <button class="btn p" onclick="CL93.relFalhou=false;cl93Pintar()">Tentar de novo</button><br><small>A busca ali em cima funciona normalmente.</small></div>`;
    if(typeof relCarregar==='function' && !CL93.relEsperando){
      CL93.relEsperando = true;
      const fim = () => { CL93.relEsperando = false; if(!REL.d) CL93.relFalhou = true; cl93Pintar(); };
      let p; try{ p = relCarregar(); }catch(e){ p = null; }
      if(p && p.then) p.then(fim, fim); else { const t = setInterval(()=>{ if(!REL.carregando){ clearInterval(t); fim(); } }, 400); }
      setTimeout(()=>{ if(CL93.relEsperando && !REL.d){ CL93.relEsperando = false; CL93.relFalhou = true; cl93Pintar(); } }, 30000);
    }
    return h + `<div class="cl93-sec"><span style="font-size:19px">🛍️</span><h4>Suas clientes da semana</h4><small>carregando…</small></div><div class="cl93-lista"><div class="cl93-sk"></div><div class="cl93-sk"></div></div>`;
  }
  const minhas = (d.posvenda||[]).filter(x=>x.colaboradora_id===eu), semana = minhas.length ? minhas : (d.posvenda||[]);
  if(semana.length) h += `<div class="cl93-sec"><span style="font-size:19px">🛍️</span><h4>${minhas.length?'Suas clientes da semana':'Compraram na loja esta semana'}</h4><small>abra a ficha antes de chamar no pós-venda</small></div>
    <div class="cl93-lista">${semana.slice(0, 9).map((x,i)=>cl93Cli(x, i, `Comprou ${x.dias===0?'hoje':x.dias===1?'ontem':'há '+x.dias+' dias'}${minhas.length?'':' com '+esc(x.vendedora||'—')}${x.cashback?` · 💸 ${brl2(x.cashback.saldo)}`:''}`)).join('')}</div>`;
  const aniv = d.aniversarios||[];
  if(aniv.length) h += `<div class="cl93-sec"><span style="font-size:19px">🎂</span><h4>Aniversariantes</h4><small>veja do que ela gosta antes de dar os parabéns</small></div>
    <div class="cl93-lista">${aniv.slice(0, 6).map((x,i)=>cl93Cli(x, i, x.dias===0?'🎉 É hoje!':x.dias===1?'Amanhã':`Daqui a ${x.dias} dias (${ddmm(x.data)})`)).join('')}</div>`;
  if(!h) h = `<div class="cl93-vazio" style="margin-top:14px">👆 <b>Procure a cliente ali em cima</b> e toque no nome dela.<br>A ficha abre com o <b>histórico de compras</b> (loja e site), o que oferecer e as anotações.</div>`;
  return h;
}
function cl93Tela(){
  return `<div class="cl93"><div class="cl93-hero"><h2>Clientes</h2><p>Conheça a cliente antes de oferecer: o que ela já levou, do que gosta e o que faz sentido oferecer hoje.</p>
      <div class="cl93-passos"><div><span class="n">1</span><span><b>Procure</b>pelo nome ou final do WhatsApp</span></div><div><span class="n">2</span><span><b>Abra a ficha</b>compras, gostos e fidelidade</span></div><div><span class="n">3</span><span><b>Ofereça</b>o portal sugere e explica o porquê</span></div></div></div>
    <div class="cl93-busca"><i class="ti ti-search"></i><input id="cl93-q" type="search" autocomplete="off" placeholder="Digite o nome da cliente para ver o histórico de compras" value="${esc(CL93.q)}" oninput="cl93Buscar(this.value)"></div>
    <div id="cl93-res">${cl93ResHtml()}</div><div id="cl93-extras">${cl93ExtrasHtml()}</div></div>`;
}
function cl93Pintar(){
  const r = document.getElementById('cl93-res'), x = document.getElementById('cl93-extras');
  if(r) r.innerHTML = cl93ResHtml(); if(x) x.innerHTML = cl93ExtrasHtml();
}
function cl93Buscar(q){
  CL93.q = q; clearTimeout(CL93.t); CL93.res = null;
  const dig = q.replace(/\D/g,''), ok = /\d/.test(q) ? dig.length >= 4 : q.trim().length >= 2;
  CL93.buscando = ok; cl93Pintar();
  if(!ok) return;
  CL93.t = setTimeout(async ()=>{
    const pedido = q;
    try{ const r = await fidApi('buscar', {q:pedido}); if(CL93.q !== pedido) return; CL93.res = {lista:r.clientes||[]}; }
    catch(e){ if(CL93.q !== pedido) return; CL93.res = {lista:[], erro:/desconhecida|desligada/i.test(e.message) ? 'A busca de clientes ainda não está ligada no servidor.' : e.message}; }
    CL93.buscando = false; cl93Pintar();
  }, 320);
}
function cl93Ir(){ S.portalTab = 'clientes'; S.protoAberto = null; render(); setTimeout(()=>{ if(window.innerWidth > 900) document.getElementById('cl93-q')?.focus(); }, 120); }

/* ───────── encaixe no portal (menu Vendas › Clientes, "Mais" no celular e Início) ───────── */
function cl93Grupos(){
  try{
    if(typeof GRUPOS_PORTAL!=='undefined'){ const g = GRUPOS_PORTAL.find(x=>x.k.includes('pdv')); if(g && !g.k.includes('clientes')) g.k.splice(g.k.indexOf('pdv')+1, 0, 'clientes'); NOMES12.portal.clientes = 'Clientes'; }
  }catch(e){}
}
if(typeof telaPortal==='function'){
  const _telaPortalV93 = telaPortal;
  telaPortal = function telaPortal(){
    if(!cl93On()){ if(S.portalTab==='clientes') S.portalTab = 'inicio'; return _telaPortalV93.apply(this, arguments); }
    cl93Grupos(); cl93PatchMais();
    const aqui = S.portalTab === 'clientes', marca = '<!--cl93-conteudo-->';
    let h;
    if(aqui){
      const orig = portalAtalhos; S.portalTab = 'atalhos'; portalAtalhos = () => marca;
      try{ h = _telaPortalV93.apply(this, arguments); } finally { portalAtalhos = orig; S.portalTab = 'clientes'; }
      const i = h.indexOf(marca); h = i >= 0 ? h.slice(0, i) + cl93Tela() + h.slice(i + marca.length) : h;
      h = h.replace(`class="aba on" style="flex:0 0 auto" onclick="S.portalTab='atalhos'`, `class="aba " style="flex:0 0 auto" onclick="S.portalTab='atalhos'`);
    } else h = _telaPortalV93.apply(this, arguments);
    const btn = `<button class="aba ${aqui?'on':''}" style="flex:0 0 auto" onclick="S.portalTab='clientes';S.protoAberto=null;render()"><i class="ti ti-users"></i> Clientes </button>`;
    const a = h.indexOf(`onclick="S.portalTab='arena'`);
    if(a > 0){ const ini = h.lastIndexOf('<button', a); h = h.slice(0, ini) + btn + h.slice(ini); }
    return h;
  };
}
function cl93PatchMais(){
  if(window._cl93Mais || typeof portalMais!=='function') return; window._cl93Mais = true;
  const base = portalMais;
  portalMais = function portalMais(){
    const g = typeof GRUPOS_PORTAL!=='undefined' ? GRUPOS_PORTAL.find(x=>x.k.includes('clientes')) : null, i = g ? g.k.indexOf('clientes') : -1;
    if(i >= 0) g.k.splice(i, 1);
    let h; try{ h = base.apply(this, arguments); } finally { if(i >= 0) g.k.splice(i, 0, 'clientes'); }
    if(!cl93On()) return h;
    const tile = `<button class="tile" style="--cor:var(--g-vendas)" onclick="cl93Ir()"><i class="ti ti-users"></i><b>Clientes</b><small>Histórico e o que oferecer</small></button>`;
    const a = h.indexOf('<div class="tiles">');
    return a >= 0 ? h.slice(0, a+19) + tile + h.slice(a+19) : tile + h;
  };
}
if(typeof portalInicio==='function'){
  const _portalInicioV93 = portalInicio;
  portalInicio = function portalInicio(){
    const h = _portalInicioV93.apply(this, arguments);
    try{
      if(!cl93On()) return h;
      const a = h.indexOf('<div class="atalhos">'); if(a < 0) return h;
      const bt = `<button class="cl93-tile" onclick="cl93Ir()"><i class="ti ti-users"></i>Clientes: histórico e o que oferecer</button>`;
      return h.slice(0, a+21) + bt + h.slice(a+21);
    }catch(e){ console.warn('v93', e); return h; }
  };
}

/* ───────── "Tirar dúvida" ───────── */
if(typeof AJ46_GUIA!=='undefined'){
  AJ46_GUIA.splice(6, 0, {id:'clientes', t:'Conhecer a cliente e saber o que oferecer', p:'cliente clientes historico compras ficha oferecer sugestao sugestoes indicar recomendar o que ela gosta repor reposicao combina perfil conhecer vender mais',
    s:['No menu, toque em "Clientes" (ou no botão "Clientes" do Início).','Digite o nome ou os 4 últimos números do WhatsApp e toque na cliente para abrir a ficha.','No bloco "O que oferecer" aparecem as sugestões com o motivo: 🔁 hora de repor, 🧩 combina com o que ela já tem, ❤️ a cara dela.','Toque em "Pôr na comanda" para já separar o produto, ou em "Atender agora" para ir ao caixa com a cliente.','No Vender, ao escolher a cliente fidelidade, as sugestões aparecem sozinhas na comanda: toque no + para adicionar.','As sugestões ficam só no portal. Nunca mande produto na mensagem da cliente.'],
    ir:'fn:cl93Ir()', v:''});
}
