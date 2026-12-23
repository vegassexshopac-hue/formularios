/* ═════════════════════ ADMINISTRAÇÃO › ROLETA DO SITE (v8) ═════════════════════
   Liga, desliga ou deixa em teste a roleta de prêmios do www.lasvegassexshop.com.br.
   Servidor: ponto/servidor/ROLETA.gs · Script do site: /site/roleta.js */
const ROLETA_SITE = 'https://www.lasvegassexshop.com.br';
const ROLETA_MODOS = {
  desligada: {i:'ti-power', n:'Desligada', s:'Ninguém vê a roleta no site.', cor:'var(--bad)', bg:'var(--bad-bg)'},
  teste:     {i:'ti-flask', n:'Só teste', s:'Só aparece em quem abriu o link de teste. Clientes não veem.', cor:'var(--warn)', bg:'var(--warn-bg)'},
  ligada:    {i:'ti-confetti', n:'Ligada', s:'Aparece para todas as clientes do site.', cor:'var(--ok)', bg:'var(--ok-bg)'},
};
const ROLETA_PREMIOS = [['5% OFF','GIRO5','30%'],['10% OFF','GIRO10','25%'],['Entrega R$ 0 (Rio Branco)','ENTREGA0','20%'],['Brinde surpresa (via WhatsApp)','BRINDEVEGAS','10%'],['15% OFF','GIRO15','5%']];

function admRoleta(){
  const R = S.adm.dados.roleta;
  if(!R) return `<div class="nota warn"><i class="ti ti-plug-connected-x"></i><div><b>O servidor ainda não tem a roleta.</b> Abra o Apps Script, crie o arquivo <b>ROLETA</b>, cole o código e publique uma nova versão.</div></div>`;
  if(R.erro) return `<div class="nota bad"><i class="ti ti-alert-triangle"></i><div>Erro ao ler a roleta: ${esc(R.erro)}</div></div>`;
  const m = ROLETA_MODOS[R.modo] || ROLETA_MODOS.desligada;
  return `<style>
    .rol-modos{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:14px 0}
    .rol-modos button{display:grid;gap:4px;justify-items:start;text-align:left;padding:14px;border-radius:14px;border:1.5px solid var(--linha,rgba(255,255,255,.12));background:transparent;color:inherit;cursor:pointer;font:inherit}
    .rol-modos button i{font-size:22px}
    .rol-modos button b{font-size:15px}
    .rol-modos button small{opacity:.75;font-size:12.5px;line-height:1.35}
    .rol-modos button.on{border-color:var(--c);background:var(--bg);box-shadow:0 0 0 1px var(--c) inset}
    .rol-modos button.on i{color:var(--c)}
    .rol-modos button:disabled{opacity:.6;cursor:wait}
    .rol-status{display:flex;align-items:center;gap:10px;font-size:15px}
    .rol-luz{width:12px;height:12px;border-radius:50%;background:var(--c);box-shadow:0 0 0 4px var(--bg)}
    @media (max-width:640px){.rol-modos{grid-template-columns:1fr}}
  </style>
  <div class="cartao pad" style="max-width:760px">
    <div class="rol-status" style="--c:${m.cor};--bg:${m.bg}"><span class="rol-luz"></span><div class="cresce"><b>Roleta do site: ${m.n}</b><div class="apagado" style="font-size:13px">${R.atualizado_em?'Mudou em '+esc(quando(R.atualizado_em)):'Ainda não foi alterada'} · o site atualiza em até 5 minutos</div></div></div>
    <div class="rol-modos">${Object.entries(ROLETA_MODOS).map(([k,o])=>`<button id="rol-${k}" class="${R.modo===k?'on':''}" style="--c:${o.cor};--bg:${o.bg}" onclick="admRoletaModo('${k}')"><i class="ti ${o.i}"></i><b>${o.n}</b><small>${o.s}</small></button>`).join('')}</div>
    <div class="nota info"><i class="ti ti-flask"></i><div><b>Para testar sem as clientes verem:</b> deixe em <b>Só teste</b> e abra o link abaixo no seu celular ou computador. A roleta aparece só nesse aparelho, com a etiqueta “Modo teste”, quantas vezes quiser.
      <div class="linha quebra" style="gap:8px;margin-top:10px"><a class="btn ouro" href="${ROLETA_SITE}/?roleta=teste" target="_blank" rel="noopener"><i class="ti ti-external-link"></i> Abrir o site em modo teste</a>
      <button class="btn" onclick="admRoletaCopiar()"><i class="ti ti-copy"></i> Copiar link de teste</button>
      <a class="btn p fantasma" href="${ROLETA_SITE}/?roleta=sair" target="_blank" rel="noopener">Sair do modo teste neste aparelho</a></div></div>
  </div>
  <h2 class="secao">Prêmios <small>todo giro ganha · cupons cadastrados na Nuvemshop</small></h2>
  <div class="tabela" style="max-width:760px"><table><thead><tr><th>Prêmio</th><th>Cupom</th><th>Chance</th></tr></thead><tbody>
    ${ROLETA_PREMIOS.map(([p,c,x])=>`<tr><td>${p}</td><td><span class="selo">${c}</span></td><td class="num">${x}</td></tr>`).join('')}</tbody></table></div>
  <p class="apagado" style="font-size:13px;margin-top:10px;max-width:760px">Para mudar prêmios, chances, textos ou cores, peça ao Claude: ele edita a roleta e você testa aqui antes de ligar. Os cupons ficam em Nuvemshop › Marketing › Cupons.</p>`;
}
async function admRoletaModo(modo){
  if(S.adm.dados.roleta?.modo === modo) return;
  document.querySelectorAll('.rol-modos button').forEach(b=>b.disabled=true);
  try{ S.adm.dados = await api('admConfig', {...S.adm.cred, chave:'roleta', valor:JSON.stringify({modo})}); render();
    toast({desligada:'Roleta desligada ✔', teste:'Roleta em modo teste ✔ Só quem abrir o link de teste vê.', ligada:'Roleta ligada para todas as clientes 🎰'}[modo]); }
  catch(e){ toast(e.message, true); render(); }
}
function admRoletaCopiar(){
  const url = ROLETA_SITE + '/?roleta=teste';
  (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(()=>toast('Link de teste copiado ✔')).catch(()=>toast(url));
}

/* ───────── encaixe na Administração sem mexer nos arquivos antigos ─────────
   Desenha a tela normal (usando a aba Regras como base) e troca o conteúdo pela Roleta. */
const _telaAdminV8 = telaAdmin;
telaAdmin = function telaAdmin(){
  const A = S.adm, naRoleta = A.tab === 'roleta';
  if(naRoleta) A.tab = 'regras';
  let h = _telaAdminV8();
  if(naRoleta){
    A.tab = 'roleta';
    h = h.replace(admRegras(), ()=>admRoleta()).replace(`class="aba on" onclick="S.adm.tab='regras'`, `class="aba " onclick="S.adm.tab='regras'`);
  }
  const btn = `<button class="aba ${naRoleta?'on':''}" onclick="S.adm.tab='roleta';TR=null;render()"><i class="ti ti-confetti"></i> Roleta do site </button>`;
  const ancora = h.indexOf(`onclick="S.adm.tab='pedidos'`);
  if(ancora > 0){ const ini = h.lastIndexOf('<button', ancora); h = h.slice(0, ini) + btn + h.slice(ini); }
  return h;
};
const _itensBuscaV8 = itensBusca;
itensBusca = function itensBusca(){
  const r = _itensBuscaV8();
  if(S.adm) r.unshift({t:'Roleta do site', s:'Liga, desliga ou testa a roleta', i:'ti-confetti', go:()=>{ S.adm.tab='roleta'; render(); }});
  return r;
};

/* v9: Estoque + entrada de mercadoria (Portal › Receber · Administração › Estoque) — carrega aqui, antes do app4 (que inicia o app) */
/* v10: depósito + contagem + transferências + saída + reposição + PDV ligado ao estoque (app11.js) */
document.write('<script src="app10.js?v=54"><\/script><script src="app11.js?v=54"><\/script>');
/* v13: fotos dos produtos + tela Produtos (catálogo, tirar foto, produto novo, link #produtos) */
document.write('<script src="app13.js?v=85"><\/script>');
/* v14: entrada nova (bater o ponto × entrar no portal) e portal no endereço principal, sem /ponto */
document.write('<script src="app14.js?v=14"><\/script>');
/* v15: link de fotos sem PIN (app15.js) — antes do app12, que fica por último */
document.write('<script src="app15.js?v=21"><\/script>');
/* v16: Nuvemshop — conectar o site (API), importar produtos, estoque e pedidos (Administração › Nuvemshop) */
document.write('<script src="app16.js?v=54"><\/script>');
/* v15d: catálogo do site — categorias, nomes, descrição e preços pelo CSV da Nuvemshop (app17.js) */
document.write('<script src="app17.js?v=17b"><\/script>');
/* v18: Contagens com passo a passo, detalhes, corrigir produto, desfazer e apagar (app18.js) */
document.write('<script src="app18.js?v=54"><\/script>');
/* v19: link do mutirão mais intuitivo — boas-vindas, missões, anel de progresso, salvar e próximo, animações (app19.js) */
document.write('<script src="app19.js?v=19c"><\/script>');
/* v20: operação da loja — abertura/fechamento no ponto, fechamento de caixa, aviso de transferência, lista de compra (app20.js) */
document.write('<script src="app20.js?v=21"><\/script>');
/* v21b: placar do mutirão + tirar produto do catálogo (app21.js) — antes do app12 */
document.write('<script src="app21.js?v=21b"><\/script>');
/* v22: clientes e fidelidade — cartão de selos, presentes, cashback e indicação na comanda + Administração › Clientes (app22.js) */
document.write('<script src="app22.js?v=56b"><\/script>');
/* v23: cupom da roleta da loja na comanda (código LV…, baixa ligada à cliente) + Administração › Roletas (app23.js) */
document.write('<script src="app23.js?v=23"><\/script>');
/* v24: WhatsApp · Kommo — esperando resposta, tarefas, funil/ficha e vendas pelo motor no Railway (app24.js) */
document.write('<script src="app24.js?v=24g"><\/script>');
/* v26: miniaturas — comanda do PDV + "Acabou de vender" da Arena com detalhes da venda (app26.js) */
document.write('<script src="app26.js?v=52"><\/script>');
/* v27: login fixo no aparelho pessoal (não no computador da loja) — só sai pelo "Sair do portal" (app27.js) */
document.write('<script src="app27.js?v=27"><\/script>');
/* v28: caixa — imprimir comprovante e relatório do mês, histórico de fechamentos refeitos, foto obrigatória do envelope na sangria (app28.js) */
document.write('<script src="app28.js?v=28d"><\/script>');
/* v29: perfis da administração — Madu (gestão da loja) × Matheus (técnico) (app29.js) */
document.write('<script src="app29.js?v=29"><\/script>');
/* v30: ponto pelo celular — QR Code no computador da loja + selfie no celular (app30.js) */
document.write('<script src="app30.js?v=30"><\/script>');
/* v31: campanha do mês — raspadinha do dia, bingo de vendas, hora de ouro, ranking da semana e mural dos sonhos (campanha.js) */
document.write('<script src="campanha.js?v=97"><\/script>');
/* v57: Missão conta só a quantidade de stories (1º do dia +10, cada produto a mais +3, sem print dos números). v54: Missão do Dia — stories das Ofertas do Dia do site valendo pontos, print conferido por IA, pontos viram raspadinha (missao.js; servidor MISSAO.gs) */
document.write('<script src="missao.js?v=57"><\/script>');
/* v55: Campanha do mês com tela inicial — o que fazer agora + um cartão explicando cada jogo; dentro de cada jogo, "Como funciona" em 3 passos (camphub.js) */
document.write('<script src="camphub.js?v=57"><\/script>');
/* v32: portal mais rápido — abre na hora com os dados guardados no aparelho e atualiza sozinho; arquivos guardados (sw.js) (app32.js) */
document.write('<script src="app32.js?v=32"><\/script>');
/* v33: vendas da Kommo na Arena — "Acabou de vender", flash, nº de vendas e ticket (app33.js) */
document.write('<script src="app33.js?v=41"><\/script>');
/* v39: foto das colaboradoras — cadastro com foto e foto no lugar das iniciais (app39.js) */
document.write('<script src="app39.js?v=39b"><\/script>');
/* v34: Administração organizada — 6 áreas no menu + abas por dentro + "O que precisa de mim hoje" (app34.js) */
document.write('<script src="app34.js?v=35"><\/script>');
/* v36: entrar mais rápido — aquece o servidor durante o PIN, tela "Entrando…", Administração lembrada no aparelho pessoal (app36.js) */
document.write('<script src="app36.js?v=36"><\/script>');
/* v38: compras do sistema antigo na ficha da cliente (Administração › Clientes) — servidor HISTORICO.gs (app38.js) */
document.write('<script src="app38.js?v=38"><\/script>');
/* v40: evolução do portal — 💡 em cada bloco, ideias com o nome de quem mandou, tela Evolução e uso das telas (evolucao.js; dados no motor do Railway) */
document.write('<script src="evolucao.js?v=40b"><\/script>');
/* v42: Painel da loja (Ao vivo) + Produtividade da equipe no estilo do painel do escritório — gráficos, ranking, linha do dia, modo TV (app42.js) */
document.write('<script src="app42.js?v=42"><\/script>');
/* v43: avisos no WhatsApp — Comunicação › Avisos + sino: o que cada pessoa e a administração recebem, teste, pausa (app43.js; motor da Kommo + Evolution API) */
document.write('<script src="app43.js?v=43"><\/script>');
/* v12: layout novo — tema claro, menu lateral agrupado e movimento (app12.js carrega o tema.css) */
/* v41: relacionamento — venda da Kommo no PDV (estoque + fidelidade), clientes para chamar (aniversário, cashback vencendo, sumidas), backup automático (app41.js) */
document.write('<script src="app41.js?v=41d"><\/script>');
/* v44: pedidos do site para a equipe — Vendas › Pedidos do site: separar, enviar e entregar, bolinha e cartão no Início para o Bosque (app44.js; servidor SITE.gs) */
document.write('<script src="app44.js?v=54"><\/script>');
/* v45: o que a equipe vê (liga/desliga telas das vendedoras, perfil Matheus › Ajustes) + zerar os testes para começar pra valer (app45.js; servidor VALER.gs) */
document.write('<script src="app45.js?v=45"><\/script>');
/* v46: cartão "Minha meta" animado no Início + botão "Tirar dúvida" monitorado (Comunicação › Dúvidas da equipe) (app46.js; servidor AJUDA.gs) */
document.write('<script src="app46.js?v=46b"><\/script>');
/* v47: relatório de vendas da equipe (dia, semana, mês) + desfazer em 15 min com motivo + pedido de cancelamento para a administração (app47.js; servidor VENDAS.gs) */
document.write('<script src="app47.js?v=52"><\/script>');
/* v48: caixa da loja — uma gaveta por loja: abrir o caixa (às cegas), passagem de turno com 2 PINs, suprimento, dinheiro só com caixa aberto, "Quem vendeu?" no PDV, misto dividido, crédito à vista × parcelado (app48.js; servidor CAIXA.gs) */
document.write('<script src="app48.js?v=83"><\/script>');
/* v49: Início no computador em 2 colunas — meta e vendas à esquerda, ponto, números e atalhos à direita (app49.js) */
document.write('<script src="app49.js?v=49"><\/script>');
/* v50: entregas com moto — cadastrar, sair com a moto (GPS do celular), mapa ao vivo e link da cliente estilo iFood em /e/ (entregas.js; motor /api/entregas e /api/rastreio) */
document.write('<script src="entregas.js?v=50"><\/script>');
/* v51: vídeos do portal dentro do próprio portal — faixa no Tirar dúvida e "Ver o vídeo" toca aqui (videos51.js; arquivos em ponto/videos/) */
document.write('<script src="videos51.js?v=58"><\/script>');
/* v52: comanda do PDV com mais espaço no computador (Total e Finalizar presos embaixo), acréscimo ao lado do desconto e parcelas com o valor — até 6× sem juros (app52.js; servidor PDV.gs) */
document.write('<script src="app52.js?v=52"><\/script>');
/* v53: botão Comprovante envia pela conversa da Kommo (robô), com o WhatsApp de reserva; situação em Atendimento · Kommo › Configurar (app53.js; serviço próprio comprovante-kommo-las-vegas no Railway) */
document.write('<script src="app53.js?v=53b"><\/script>');
/* v54: estoque sem depósito (só prateleira Bosque e Centro), editar produto em Estoque › Produtos, "Metas e campanha" num balão só e Administração › Equipe e ponto › Histórico de andamentos (app54.js; servidor ESTOQUE.gs + ANDAMENTOS.gs) */
document.write('<script src="app54.js?v=54"><\/script>');
/* v59: botão temporário da Black Friday na comanda — 30% na venda inteira, qualquer vendedora, até sábado 21/11/2026; some sozinho depois (app59.js; servidor PDV.gs › PDV_BF) */
document.write('<script src="app59.js?v=60"><\/script>');
/* v60: Black Vegas — 24 produtos por R$ 24 na terça 24/11/2026 (app60.js; servidor BV24.gs). Fora do dia não muda nada. */
document.write('<script src="app60.js?v=60"><\/script>');
/* v61: Roleta do site (Natal) — lista "Quem girou" em Administração › Roleta do site; sorteio e cupom único de 24 h no servidor (app61.js; servidor ROLETA_SITE.gs) */
document.write('<script src="app61.js?v=61d"><\/script>');
/* v62: Resultado da campanha 24 por R$ 24 em Administração › Vendas (app62.js; servidor BV24.gs › admBv24). Só leitura. */
document.write('<script src="app62.js?v=62"><\/script>');
/* v64: "Quem vendeu?" com qualquer colega (+ Outra colega) e impressão automática da abertura/fechamento do caixa no computador da loja (app64.js; servidor CAIXA.gs v64) */
document.write('<script src="app64.js?v=64b"><\/script>');
/* v65: Relatórios no WhatsApp — relatório do dia quando o último caixa fecha + aviso a cada ponto, para Madu e Matheus; colaboradoras prontas para ligar (Comunicação › Relatórios, perfil Matheus) (app65.js; servidor RELATORIO.gs) */
document.write('<script src="app65.js?v=65"><\/script>');
/* v66: Pós-venda — botão no Início, busca de qualquer cliente, lista de quem comprou há 2–7 dias e botão em Minhas vendas; abre o WhatsApp com mensagem pronta e registra quem chamou (app66.js; servidor POSVENDA.gs) */
document.write('<script src="app66.js?v=94d"><\/script>');
/* v67: Etiquetas — botão "Imprimir etiquetas" no Início: bipa ou procura o produto, vê a etiqueta na tela (nome, preço, código de barras) e imprime no rolo 40×40 da impressora térmica; entradas de mercadoria viram etiquetas com um toque; botão na ficha do produto (app67.js; sem servidor) */
document.write('<script src="app67.js?v=90"><\/script>');
/* v90b: Etiquetas na NIIMBOT por Bluetooth — escolher a impressora na tela de etiquetas, conectar e imprimir direto (Chrome Android/PC); iPhone salva imagens para o app NIIMBOT (app90.js + niimbot.js; sem servidor) */
document.write('<script src="app90.js?v=90b"><\/script>');
/* v91: Foto do produto pela CÂMERA ou pela GALERIA — toda vez que pede foto (Produtos, grade, PDV, Produto novo) pergunta: Tirar foto agora · Escolher da galeria (app91.js; sem servidor) */
document.write('<script src="app91.js?v=91"><\/script>');
/* v93: CLIENTES — tela Clientes (menu Vendas + Início), bloco "O que oferecer" na ficha e sugestões na comanda do PDV, montadas pelo histórico de compras + estoque da loja (app93.js; sem servidor novo — usa a ficha do POSVENDA.gs) */
document.write('<script src="app93.js?v=94c"><\/script>');
/* v94: CLIENTES, as 7 melhorias — radar de reposição no Pós-venda, anotações da equipe, placar de sugestões que viraram venda, "Como oferecer" (frase pronta + IA), aviso de aniversário, "Levam junto" e selo de cliente especial (app94.js; servidor CLIENTES93.gs) */
document.write('<script src="app94.js?v=95"><\/script>');
/* v95: CLIENTES NA ADMINISTRAÇÃO — em Vendas › Clientes entram as abas Painel (números, identificação da cliente nas vendas, equipe, sugestões, melhores clientes), Últimas vendas e Parâmetros (duração dos produtos, lista de reposição, cliente especial e o que a equipe pode) (app95.js; servidor CLIENTES93.gs) */
document.write('<script src="app95.js?v=95"><\/script>');
/* v68: bateu o ponto → continua logada: a tela de sucesso volta para o Início do portal em vez de deslogar (menos na saída do dia) (app68.js; sem servidor) */
document.write('<script src="app68.js?v=68"><\/script>');
/* v69: entrada nova — QR Code pausado por enquanto (a equipe bate no computador) e tela de entrada mais intuitiva: passo a passo, cartões grandes com o que cada uma vai fazer agora, lojas ao vivo ao lado (app69.js; sem servidor) */
document.write('<script src="app69.js?v=69b"><\/script>');
/* v73: trava no "encerrar o dia" — encerrar cedo (ex.: na hora do almoço) abre uma pergunta com o botão do almoço em destaque; botão de baixo com nome que não confunde; "Encerrou sem querer?" avisa a administração (app73.js; sem servidor) */
document.write('<script src="app73.js?v=73"><\/script>');
/* v74: Balanço seguro (A e B) — zerar não contados desmarcado e com confirmação; venda depois da contagem entra na conta ao fechar; revisão completa com Mostrar mais e planilha; contagem às cegas (equipe não vê o saldo do local em contagem) e só com PIN (saiu do link) (app74.js; servidor ESTOQUE.gs v74) */
document.write('<script src="app74.js?v=74b"><\/script>');
/* v80: contagem — quantidade DEPOIS de bipar: quadro "Quantas peças?" (− número +) no produto bipado e atalho número + Enter no campo de bipar (app80.js; sem servidor) */
document.write('<script src="app80.js?v=81b"><\/script>');
/* v81: contagem por setor — aba "O que falta" por categoria (o que o sistema diz ter no local, sem quantidade), dona do setor, "0 · não tem" e "Terminei este setor" (app81.js; servidor CONTAGEM81.gs — sem ele usa o catálogo todo) */
document.write('<script src="app81.js?v=81b"><\/script>');
/* v82: "Já contados nesta contagem" em Últimas leituras — tudo o que tem leitura (de todas), busca e Corrigir o total (app82.js; sem servidor) */
document.write('<script src="app82.js?v=84"><\/script>');
/* v84: aba "Já contados" completa e pesquisável — busca, filtros (categoria, quem contou, situação), ordenar, quem contou e quando, Corrigir, baixar planilha (app84.js; servidor CONTAGEM84.gs — sem ele só o total) */
document.write('<script src="app84.js?v=86"><\/script>');
/* v87: o site puxa do portal — Nuvemshop recebe do portal preço e promoção, nome, categoria, descrição, código, fotos da equipe, tirado do catálogo (esconde) e produto novo (cria publicado); conferir antes de ligar (app87.js; servidor CATALOGO87.gs) */
document.write('<script src="app87.js?v=87"><\/script>');
/* velocidade (etapa 1): a Arena da vendedora atualiza pela ação leve "arena" do servidor (LEVE.gs), sem baixar o pacote inteiro a cada 30 s (rapido.js) */
document.write('<script src="rapido.js?v=rap97"><\/script>');
/* v79: ponto pelo celular SEM QR Code — selfie + localização (GPS) dentro da loja; QR some do computador; Regras: liga/desliga, raio e gravar localização da loja (app79.js; servidor PONTOGPS.gs) */
document.write('<script src="app79.js?v=79"><\/script>');
document.write('<script src="app12.js?v=35"><\/script>');
/* v96 (18/12/2026): Corrida da meta no Início da vendedora — fotos correndo até a bandeira, ao vivo a cada 60 s (app96.js; sem servidor novo) */
document.write('<script src="app96.js?v=96"><\/script>');
/* v98 (22/12/2026): acesso de GERENTE — quem tem "Gerente" no cargo abre a Gerência com o próprio PIN: balanço, ponto, escala, caixa, cancelamentos, mural/agenda/checklist e números da equipe (app98.js; servidor GERENTE98.gs — sem ele nada muda) */
document.write('<script src="app98.js?v=98"><\/script>');
/* v99 (23/12/2026): TRANSFERÊNCIA DE PRODUTOS — botão próprio no menu e no Início; Enviar, Receber (conferência peça por peça) e Histórico; colar lista, itens sem cadastro, quem levou e quem recebeu (app99.js; servidor TRANSFER99.gs — sem ele só não aparecem "Vai junto", "Quem vai levar?" e a observação de quem recebe) */
document.write('<script src="app99.js?v=99c"><\/script>');
