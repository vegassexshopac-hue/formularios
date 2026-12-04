/* ═══════════ Portal Equipe Las Vegas · v75 — PONTO NA ESCALA 5x2 (a partir de 14/12/2026) ═══════════
   Pedido da Madu (04/12): a partir de 14/12 cada uma trabalha 5 dias de 8h (folga no domingo + 1 dia fixo).
   • De 14/12 em diante o previsto é 8h por dia; no dia da folga fixa o previsto é zero (não vira falta nem "sem marcação").
   • O banco de horas recomeça do zero em 14/12: horas e folgas de antes são acertadas até 13/12 e não passam adiante.
   • Dias até 13/12 continuam aparecendo como eram (7h20, segunda a sábado).
   Só muda a conta (analisaDia / bancoTotal do app1.js). Para voltar: tirar a linha do escala5x2.js no fim do rapido.js. */
const E5 = {
  inicio: '2026-12-14',
  jornada: 480,
  /* dia da semana da folga fixa (0 = domingo … 6 = sábado). Config › regras.folga_fixa, se existir, vale no lugar. */
  folga: { isabel:2, 'ana-claudia':3, stephanie:4, jemima:4, sabrynna:5 }
};
const e5Folga = (regras, eid) => { const m = regras && regras.folga_fixa && typeof regras.folga_fixa === 'object' ? regras.folga_fixa : E5.folga; return eid in m ? Number(m[eid]) : null; };
{
  const _analisaDia5 = analisaDia;
  analisaDia = function analisaDia(colab, data, r, regras, anterior){
    if(!regras || data < E5.inicio) return _analisaDia5.apply(this, arguments);
    const fx = e5Folga(regras, colab && colab.id), ehFolga = fx !== null && dow(data) === fx, jaFeriado = regras.feriados.includes(data);
    const rg = {...regras, jornada_min: E5.jornada, feriados: ehFolga && !jaFeriado ? regras.feriados.concat(data) : regras.feriados};
    const o = _analisaDia5.call(this, colab, data, r, rg, anterior);
    if(ehFolga && !jaFeriado){
      o.feriado = false; o.folgaFixa = true;
      o.flags.forEach(f=>{ if(f.n === 'Trabalhou no feriado') f.n = 'Trabalhou na folga fixa'; });
      if(!o.flags.length && !o.futuro && !o.trabalhado) o.flags.push({n:'Folga fixa (5x2)', c:'info'});
    }
    return o;
  };
  const _bancoTotal5 = bancoTotal;
  bancoTotal = function bancoTotal(colab, mapa, regras){
    const b = _bancoTotal5.apply(this, arguments);
    if(hojeISO() < E5.inicio) return b;
    let ym = mesDe(E5.inicio), fim = mesDe(hojeISO()), soma = 0, seg = 0;
    while(ym <= fim && seg++ < 36){ resumoMes(colab, ym, mapa, regras).dias.forEach(x=>{ if(x.conta && x.data >= E5.inicio) soma += x.saldo; }); ym = mesAdd(ym,1); }
    return {...b, saldo: soma, folgasDisp: soma > 0 ? Math.floor(soma/regras.folga_min) : 0};
  };
}
