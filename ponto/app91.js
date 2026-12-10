/* v91 (10/12/2026) — Foto do produto: CÂMERA ou GALERIA
   Pedido da Madu: "acrescente a opção de colocar fotos da galeria… só dá pra tirar foto".
   • Todo lugar que chama fotoTirar() (Produtos/catálogo, grade "Tirar foto", botão 📷 do PDV) e o "Produto novo"
     agora abrem uma escolha: 📷 Tirar foto agora · 🖼️ Escolher da galeria.
   • Usa o fotoEscolher(galeria) do app13 (galeria = input sem "capture"). Mesmo envio e mesmo servidor de antes.
   • Sem servidor. Para voltar: tirar a linha do app91 no app9.js. */
(function(){
  if(typeof fotoEscolher!=='function') return;

  function escolherOrigem(titulo){
    return new Promise(res=>{
      document.getElementById('fo91')?.remove();
      const d = document.createElement('div');
      d.id = 'fo91'; d.className = 'veu';
      d.style.cssText = 'position:fixed;inset:0;z-index:10000;display:flex;align-items:flex-end;justify-content:center;padding:12px';
      d.innerHTML = `<div class="modal" style="max-width:460px;width:100%;margin:0">
        <div class="modal-t"><h3 class="cresce" style="font-size:16px">${esc(titulo||'Foto do produto')}</h3><button class="icone" data-o="x"><i class="ti ti-x"></i></button></div>
        <div class="modal-c" style="display:grid;gap:10px">
          <button class="btn pri largo" data-o="camera" style="height:56px;font-size:16px"><i class="ti ti-camera"></i> Tirar foto agora</button>
          <button class="btn largo" data-o="galeria" style="height:56px;font-size:16px"><i class="ti ti-photo"></i> Escolher da galeria</button>
        </div></div>`;
      let feito = false;
      const fim = v=>{ if(feito) return; feito = true; d.remove(); res(v); };
      d.addEventListener('click', e=>{
        if(e.target===d) return fim(null);
        const b = e.target.closest('[data-o]'); if(!b) return;
        const o = b.dataset.o;
        if(o==='x') return fim(null);
        // abre o seletor AINDA dentro do toque (o celular exige isso)
        feito = true; d.remove();
        res(fotoEscolher(o==='galeria'));
      });
      document.body.appendChild(d);
    });
  }
  window.fotoOrigem91 = escolherOrigem;

  /* catálogo / PDV / grade: mesmo fluxo do app13, só que perguntando a origem */
  fotoTirar = async function fotoTirar(pid, depois){
    const p = estProd(pid); if(!p) return;
    const img = await escolherOrigem(p.nome); if(!img) return;
    toast('Enviando a foto…');
    try{
      const r = await estApi('foto', {produto_id:pid, img});
      p.foto = r.foto; estBip(true); toast('Foto salva ✔ — já aparece no PDV');
      if(depois) depois(); else render();
    }catch(e){ toast(e.message, true); }
  };

  /* produto novo */
  if(typeof novoFoto==='function'){
    novoFoto = async function novoFoto(){
      const img = await escolherOrigem('Foto do produto novo');
      if(img){ NP.img = img; novoPintar(); }
    };
  }
})();
