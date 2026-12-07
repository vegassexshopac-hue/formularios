/* ═══════════ PONTOGPS.gs — v79: ponto pelo celular SEM QR Code (selfie + localização) ═══════════
   Pedido da Madu (07/12/2026): "quero poder bater pelo celular, sem precisar ler QR Code no computador".
   Colar no Apps Script como o ÚLTIMO arquivo (Arquivos › + › Script › PONTOGPS) e publicar Nova versão.

   Como funciona
   • O celular manda a localização (GPS) + a selfie + o PIN (ação 'baterGps').
   • O servidor mede a distância até cada loja e só registra se ela estiver dentro do raio da loja mais perto
     (padrão 150 m, com folga da precisão do GPS até 100 m). A selfie confirma que é ela.
   • Bate o ponto pelo mesmo caminho do computador ('bater'): mesma regra, hora do servidor, loja certa.
   • Localização das lojas: vem com o pino do Google Maps de cada loja; a administração pode regravar
     em Administração › Regras › "Gravar a localização da loja" estando dentro da loja.
   • Liga/desliga: Administração › Regras › "Ponto pelo celular sem QR Code (selfie + localização)".
     Precisa do "Ponto pelo celular" (PONTOCEL.gs) ligado. Propriedades: PONTO_GPS, PONTO_GPS_RAIO, LOJAS_GPS.
   • O ponto no computador com PIN continua funcionando (plano B). */

var PG_LOJAS_PADRAO = {
  bosque: { lat: -9.9501711, lng: -67.8202007 },   // Las Vegas - Sex Shop (Bosque) · Galeria Solar, Av. Getúlio Vargas 3208
  centro: { lat: -9.9729515, lng: -67.8054976 }    // Aquiri Shopping · Centro
};
var PG_RAIO_PADRAO = 150;
var PG_FOLGA_MAX = 100;        // a precisão do GPS conta a favor até 100 m
var PG_PRECISAO_MAX = 500;     // acima disso o sinal está ruim demais para valer

function pgProp_(k) { return PropertiesService.getScriptProperties().getProperty(k); }
function pgLigado_() { return pgProp_('PONTO_GPS') !== 'NÃO'; }
function pgRaio_() { var r = Number(pgProp_('PONTO_GPS_RAIO')); return r >= 30 && r <= 2000 ? r : PG_RAIO_PADRAO; }
function pgLojas_() {
  var out = {}, k, j = {};
  try { j = JSON.parse(pgProp_('LOJAS_GPS') || '{}') || {}; } catch (e) { j = {}; }
  for (k in PG_LOJAS_PADRAO) out[k] = { lat: PG_LOJAS_PADRAO[k].lat, lng: PG_LOJAS_PADRAO[k].lng, origem: 'mapa' };
  for (k in j) if (j[k] && isFinite(j[k].lat) && isFinite(j[k].lng)) out[k] = { lat: Number(j[k].lat), lng: Number(j[k].lng), origem: 'gravada', em: j[k].em || '' };
  return out;
}
function pgDist_(lat1, lng1, lat2, lng2) {
  var R = 6371000, r = Math.PI / 180;
  var dLat = (lat2 - lat1) * r, dLng = (lng2 - lng1) * r;
  var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
function pgMaisPerto_(lat, lng) {
  var L = pgLojas_(), melhor = null;
  for (var k in L) {
    var d = pgDist_(lat, lng, L[k].lat, L[k].lng);
    if (!melhor || d < melhor.dist) melhor = { loja: k, dist: d };
  }
  return melhor;
}
function pgNomeLoja_(k) {
  try { var l = JSON.parse(cfg_('lojas'))[k]; if (l && l.nome) return 'Loja ' + l.nome; } catch (e) {}
  return 'loja ' + k;
}
function pgMetros_(m) { return m >= 1000 ? (Math.round(m / 100) / 10).toString().replace('.', ',') + ' km' : Math.round(m) + ' m'; }
function pgNum_(v) { var n = Number(v); return isFinite(n) ? n : NaN; }

/* celular da colaboradora bate o ponto com selfie + localização */
function pgBater_(req) {
  if (typeof pcLigado_ === 'function' && !pcLigado_()) return { ok: false, erro: 'O ponto pelo celular está desligado. Bata no computador da loja.' };
  if (!pgLigado_()) return { ok: false, erro: 'O ponto pelo celular sem QR Code está desligado. Leia o QR Code do computador da loja.', gpsDesligado: true };
  var c = checarColab_(req);                                   // PIN confere antes de qualquer coisa
  var lat = pgNum_(req.lat), lng = pgNum_(req.lng), acc = pgNum_(req.acc);
  if (!isFinite(lat) || !isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return { ok: false, erro: 'Não recebi a sua localização. Ative a localização do celular e tente de novo 📍', semLocal: true };
  if (!isFinite(acc) || acc < 0) acc = PG_PRECISAO_MAX;
  if (acc > PG_PRECISAO_MAX) return { ok: false, erro: 'O sinal de localização está fraco (' + pgMetros_(acc) + '). Ative a "localização precisa" e tente de novo perto da porta da loja 📍', fraco: true };
  var perto = pgMaisPerto_(lat, lng), raio = pgRaio_();
  if (!perto) return { ok: false, erro: 'Localização das lojas não configurada. Avise a administração.' };
  var folga = Math.min(acc, PG_FOLGA_MAX);
  if (perto.dist - folga > raio) {
    log_(c.nome, 'ponto pelo celular recusado', 'fora da loja · ' + pgMetros_(perto.dist) + ' da ' + pgNomeLoja_(perto.loja) + ' · precisão ' + Math.round(acc) + ' m');
    return { ok: false, erro: 'Você está a ' + pgMetros_(perto.dist) + ' da ' + pgNomeLoja_(perto.loja) + '. O ponto pelo celular só vale dentro da loja 📍', longe: true, dist: Math.round(perto.dist), loja: perto.loja };
  }
  var b64 = String((req.foto && req.foto.base64) || req.foto || '').replace(/^data:image\/\w+;base64,/, '');
  var bytes = b64 ? Utilities.base64Decode(b64) : [];
  if (bytes.length < 1500) return { ok: false, erro: 'Tire a selfie para bater o ponto 📸' };
  if (bytes.length > 900 * 1024) return { ok: false, erro: 'Foto grande demais — tire de novo' };

  var pedido = {};
  for (var k in req) if (k !== 'a' && k !== 'token' && k !== 'foto' && k !== 'lat' && k !== 'lng' && k !== 'acc' && k !== 'loja' && k !== 'offline' && k !== 'horaAparelho' && k !== 'dataAparelho') pedido[k] = req[k];
  pedido.a = 'bater'; pedido.loja = perto.loja; pedido.foto = { base64: b64 };

  cfg_('exigir_aparelho');                                     // carrega a configuração e libera só esta batida (a loja vem do GPS)
  var antes = _cfg ? _cfg.exigir_aparelho : undefined, r;
  if (_cfg) _cfg.exigir_aparelho = 'NÃO';
  try { r = _pgRodar(pedido); }
  finally { if (_cfg) _cfg.exigir_aparelho = antes; }
  if (!r || r.ok === false) return r || { ok: false, erro: 'Não consegui registrar' };

  var link = '';
  if (String(cfg_('foto_ponto') || '') !== 'SIM') {          // se a foto do ponto estiver desligada, a selfie fica guardada aqui
    try {
      var raiz = pastaAnexos_(), it = raiz.getFoldersByName('Ponto pelo celular - selfies');
      var pasta = it.hasNext() ? it.next() : raiz.createFolder('Ponto pelo celular - selfies');
      var nome = hoje_() + ' ' + hora_().replace(':', 'h') + ' ' + String(req.campo || '') + ' - ' + String(c.nome || '').slice(0, 40) + '.jpg';
      var arq = pasta.createFile(Utilities.newBlob(bytes, 'image/jpeg', nome));
      link = 'https://drive.google.com/file/d/' + arq.getId() + '/view';
    } catch (e) {}
  }
  log_(c.nome, 'ponto pelo celular (localização)', String(req.campo || '') + ' · ' + pgNomeLoja_(perto.loja) + ' · ' + pgMetros_(perto.dist) + ' da loja · precisão ' + Math.round(acc) + ' m' + (link ? ' · selfie: ' + link : ''));
  r.via = 'celular-gps'; r.lojaPonto = perto.loja; r.dist = Math.round(perto.dist);
  return r;
}

function pgInfo_() {
  return { pontoGps: pgLigado_(), pontoGpsRaio: pgRaio_(), lojasGps: pgLojas_() };
}

var _pgRodar = rodar_;
rodar_ = function (req) {
  if (req && req.a === 'baterGps') { try { return pgBater_(req); } catch (e) { return { ok: false, erro: String(e && e.message || e) }; } }
  var r = _pgRodar(req);
  if (req && req.a === 'boot' && r && r.ok !== false) { try { var i = pgInfo_(); r.pontoGps = i.pontoGps; r.pontoGpsRaio = i.pontoGpsRaio; r.lojasGps = i.lojasGps; } catch (e) {} }
  return r;
};

var _pgAdmDados = ADMIN.admDados;
ADMIN.admDados = function (req) {
  var d = _pgAdmDados(req);
  try { var i = pgInfo_(); d.pontoGps = i.pontoGps; d.pontoGpsRaio = i.pontoGpsRaio; d.lojasGps = i.lojasGps; } catch (e) {}
  return d;
};
/* liga/desliga e raio */
ADMIN.admPontoGps = function (req) {
  var P = PropertiesService.getScriptProperties();
  if (req.valor !== undefined && req.valor !== null && req.valor !== '') {
    var liga = req.valor === true || req.valor === 'SIM';
    P.setProperty('PONTO_GPS', liga ? 'SIM' : 'NÃO');
    log_('Administração', 'ponto pelo celular (localização)', liga ? 'ligado' : 'desligado');
  }
  if (req.raio !== undefined && req.raio !== null && req.raio !== '') {
    var raio = Math.round(Number(req.raio));
    if (!(raio >= 30 && raio <= 2000)) throw new Error('Raio entre 30 e 2000 metros');
    P.setProperty('PONTO_GPS_RAIO', String(raio));
    log_('Administração', 'ponto pelo celular (localização)', 'raio ' + raio + ' m');
  }
  return ADMIN.admDados(req);
};
/* grava a localização da loja com o GPS do aparelho que está dentro dela */
ADMIN.admLojaGps = function (req) {
  var loja = String(req.loja || ''), lojas = JSON.parse(cfg_('lojas'));
  if (!lojas[loja]) throw new Error('Loja inválida');
  var lat = pgNum_(req.lat), lng = pgNum_(req.lng), acc = pgNum_(req.acc);
  if (!isFinite(lat) || !isFinite(lng)) throw new Error('Localização inválida');
  if (isFinite(acc) && acc > 80) throw new Error('O sinal está fraco (' + Math.round(acc) + ' m). Tente de novo perto da porta da loja, com a localização precisa ligada.');
  var j = {};
  try { j = JSON.parse(pgProp_('LOJAS_GPS') || '{}') || {}; } catch (e) { j = {}; }
  j[loja] = { lat: Math.round(lat * 1e7) / 1e7, lng: Math.round(lng * 1e7) / 1e7, em: hoje_() + ' ' + hora_() };
  PropertiesService.getScriptProperties().setProperty('LOJAS_GPS', JSON.stringify(j));
  log_('Administração', 'localização da loja', pgNomeLoja_(loja) + ' gravada (precisão ' + (isFinite(acc) ? Math.round(acc) + ' m' : '?') + ')');
  return ADMIN.admDados(req);
};
