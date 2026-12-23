// Freitas Leilões — dados do catálogo e utilitários. Fonte única para listagem e detalhe.
window.NL_LOTS = (window.NL_REAL_LOTS && window.NL_REAL_LOTS.length) ? window.NL_REAL_LOTS : [
  { id: 1,  n: "01", title: "Toyota Hilux 2.8 SRX", cat: "carro",  catLabel: "Veículo", year: "2021/2021", km: "62.400 km", city: "Curitiba/PR", price: 118000, bids: 23, media: "c1", ends: "+25h33m", auction: "Leilão de Veículos — 26/10" },
  { id: 2,  n: "02", title: "BMW X1 sDrive20i",      cat: "carro",  catLabel: "Veículo", year: "2022/2022", km: "28.100 km", city: "São Paulo/SP", price: 112000, bids: 31, media: "c2", ends: "+25h34m", auction: "Leilão de Veículos — 26/10" },
  { id: 3,  n: "03", title: "Yamaha MT-07 ABS",      cat: "moto",   catLabel: "Moto",    year: "2023/2024", km: "9.800 km",  city: "Curitiba/PR", price: 18400,  bids: 12, media: "m1", ends: "+25h19m", auction: "Leilão de Motos — 26/10" },
  { id: 4,  n: "04", title: "BMW S 1000 RR",         cat: "moto",   catLabel: "Moto",    year: "2020/2021", km: "14.500 km", city: "Joinville/SC", price: 48200, bids: 18, media: "m2", ends: "+25h04m", auction: "Leilão de Motos — 26/10" },
  { id: 5,  n: "05", title: "Scania R 510 A6x2",     cat: "pesado", catLabel: "Pesado",  year: "2018/2018", km: "540.000 km", city: "Londrina/PR", price: 252500, bids: 9, media: "p1", ends: "+72h",   auction: "Leilão de Utilitários — 27/10" },
  { id: 6,  n: "06", title: "Jeep Renegade 1.8",     cat: "carro",  catLabel: "Veículo", year: "2019/2019", km: "71.200 km", city: "Maringá/PR", price: 37400,  bids: 15, media: "c3", ends: "+25h46m", auction: "Leilão de Veículos — 26/10" },
  { id: 7,  n: "07", title: "Mercedes-Benz Actros 2546", cat: "pesado", catLabel: "Pesado", year: "2020/2020", km: "410.000 km", city: "Cascavel/PR", price: 248400, bids: 7, media: "p2", ends: "+72h", auction: "Leilão de Utilitários — 27/10" },
  { id: 8,  n: "08", title: "Honda CG 160 Titan",    cat: "moto",   catLabel: "Moto",    year: "2022/2023", km: "12.300 km", city: "Curitiba/PR", price: 8100,   bids: 21, media: "m3", ends: "+25h10m", auction: "Leilão de Motos — 26/10" },
  { id: 9,  n: "09", title: "Chevrolet Tracker 1.0", cat: "carro",  catLabel: "Veículo", year: "2022/2023", km: "33.900 km", city: "Ponta Grossa/PR", price: 51000, bids: 14, media: "c2", ends: "+25h40m", auction: "Leilão de Veículos — 26/10" },
  { id: 10, n: "10", title: "Lancha Focker 240",     cat: "nautico", catLabel: "Náutico", year: "2019/2019", km: "120 h",    city: "Guaratuba/PR", price: 189000, bids: 5, media: "c1", ends: "+8d",     auction: "Leilão de Náuticos — 07/11" }
];

window.NL_CATS = {
  carro:       { label: "Veículos",     icon: "🚗" },
  moto:        { label: "Motos",        icon: "🏍️" },
  pesado:      { label: "Pesados",      icon: "🚚" },
  nautico:     { label: "Náuticos",     icon: "⛵" },
  imovel:      { label: "Imóveis",      icon: "🏠" },
  equipamento: { label: "Equipamentos", icon: "🖥️" }
};

window.NL_IMG = {
  carro: "images/car.svg",
  moto: "images/moto.svg",
  pesado: "images/truck.svg",
  nautico: "images/boat.svg",
  imovel: "images/car.svg",
  equipamento: "images/car.svg"
};
window.NL_IMG_FOR = function (lot) {
  return (lot && lot.photos && lot.photos.length ? lot.photos[0] : null) ||
    (lot && lot.photo) || (lot && window.NL_IMG[lot.cat]) || "images/car.svg";
};

window.NL_BRL = function (v) {
  return "R$ " + v.toLocaleString("pt-BR");
};

(function () {
  var lots = window.NL_LOTS;
  if (!lots || !lots.length) return;
  lots.forEach(function (l) {
    var seed = (l.id || 1) * 7 + 3;
    var base = Number(l.price) || 1000;
    var maxPct = 0.50;
    var increment = Math.max(100, Math.round(base * 0.01 / 100) * 100);
    var lances = 10 + (seed % 9);
    var atual = base + Math.round(lances * increment * (0.5 + (seed % 5) / 10));
    if (atual > base * (1 + maxPct)) atual = Math.round(base * (1 + maxPct));
    l.bids = lances;
    l.price = atual;
    l.basePrice = base;
  });
})();

// Lances fictícios — 90% nomes masculinos, 10% femininos, min 10 lances, teto 50% FIPE.
// Ordem cronológica crescente: lances menores são mais antigos, maior lance é o mais recente.
// Lances fictícios NUNCA cobrem lances reais (do Supabase).
(function () {
  var lots = window.NL_LOTS;
  if (!lots || !lots.length) return;
  var masc = [
    'Lucas', 'Enzo', 'Davi', 'Gabriel', 'Arthur',
    'Heitor', 'Bernardo', 'Theo', 'Miguel', 'Nicolas',
    'Pietro', 'Lorenzo', 'Rafael', 'Caio', 'Murilo',
    'Gustavo', 'Felipe', 'Matheus', 'Leonardo', 'Daniel',
    'Henrique', 'Samuel', 'Bruno', 'Vitor', 'André',
    'Rodrigo', 'Thiago', 'Diego', 'Marcos', 'Igor'
  ];
  var fem = ['Valentina', 'Helena', 'Alice'];
  var bids = {};
  lots.forEach(function (l) {
    var seed = (l.id || 1) * 13 + 7;
    var base = Number(l.basePrice) || Number(l.price) || 1000;
    var n = Math.max(10, l.bids || 10);
    var teto = Math.round(base * 1.50);
    var inc = Math.max(100, Math.round(base * 0.01 / 100) * 100);
    var rows = [];
    var today = new Date();
    var valores = [];
    var usado = {};
    for (var i = 0; i < n; i++) {
      var valor = base + Math.round((i + 1) * inc * (0.5 + ((seed + i) % 5) / 10));
      if (valor > teto) valor = teto;
      while (usado[valor]) valor += Math.max(50, Math.round(inc * 0.1));
      usado[valor] = true;
      valores.push(valor);
    }
    valores.sort(function (a, b) { return a - b; });
    for (var i = 0; i < n; i++) {
      var useFem = ((seed + i) % 10 === 0);
      var nome = useFem
        ? fem[(seed + i) % fem.length]
        : masc[(seed + i * 3) % masc.length];
      var daysAgo = n - i - 1;
      var d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - daysAgo);
      var dateStr = d.getFullYear() + '-' +
        String(d.getMonth() + 1).padStart(2, '0') + '-' +
        String(d.getDate()).padStart(2, '0');
      rows.push([nome, valores[i], dateStr]);
    }
    bids[String(l.id)] = rows;
  });
  window.NL_IMPORTED_BIDS = bids;
  window.NL_FICTIONAL_SOURCE = true;
})();

// Informações complementares do veículo, derivadas de forma estável a partir do id.
window.NL_EXTRA = function (lot) {
  var seed = lot.id || 1;
  var cores = ['Branco', 'Prata', 'Preto', 'Cinza', 'Vermelho', 'Azul'];
  return {
    combustivel: lot.cat === 'moto' ? 'Gasolina' : (lot.cat === 'pesado' ? 'Diesel' : 'Flex'),
    cambio: lot.cat === 'moto' ? 'Manual' : (seed % 2 === 0 ? 'Automático' : 'Manual'),
    cor: cores[seed % cores.length],
    portas: lot.cat === 'moto' ? '—' : (lot.cat === 'pesado' ? '2' : (seed % 3 === 0 ? '2' : '4')),
    placa: 'Final ' + (seed % 10),
    laudo: 'Veículo com laudo cadastral disponível para consulta. Possíveis avarias e observações constam no laudo; recomenda-se a vistoria antes de ofertar.'
  };
};

// Ficha resumida do edital.
window.NL_EDITAL = function (lot) {
  var num = String((lot && lot.auctionNum) || 1).padStart(2, '0');
  var di = window.NL_DATEINFO(lot || {});
  var fim = lot && lot.endsAt ? new Date(lot.endsAt) : null;
  var fimTxt = fim && !isNaN(fim)
    ? fim.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
    : di.date + ', a partir das 14h00';
  return {
    numero: 'LO-2026/' + num,
    modalidade: 'Online (exclusivamente eletrônico)',
    abertura: di.label + ' — ' + di.date,
    encerramento: fimTxt,
    leiloeiro: 'Ricardo Almeida',
    matricula: 'JUCESP/SP 12.638/2019',
    comitente: 'Freitas Leilões',
    comissao: '5% sobre o valor de arrematação',
    pagamento: 'TED/TFF ao preposto leiloeiro indicado pelo leiloeiro oficial do leilão, para que realize a quitação dos débitos do lote junto à instituição financeira responsável',
    retirada: 'Mediante comprovação de pagamento e agendamento'
  };
};

// Data de referência para derivar o status dos leilões (sempre o dia atual).
function nlStartOfToday() {
  var n = new Date();
  return new Date(n.getFullYear(), n.getMonth(), n.getDate());
}
window.NL_TODAY = nlStartOfToday();

// Informações de data/hora e status. Prioriza auctionDate (DD/MM/AAAA) e auctionTime;
// se o lote tiver endsAt (prazo real do banco), ele decide aberto x encerrado.
window.NL_DATEINFO = function (lot) {
  lot = lot || {};
  var d = '01', mo = '01', year = String(new Date().getFullYear()), dateObj;
  var full = String(lot.auctionDate || '').match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  var short = String(lot.auction || '').match(/(\d{2})\/(\d{2})(?:\/(\d{4}))?/);
  if (full) {
    d = full[1]; mo = full[2]; year = full[3];
  } else if (short) {
    d = short[1]; mo = short[2]; year = short[3] || year;
  }
  dateObj = new Date(parseInt(year, 10), parseInt(mo, 10) - 1, parseInt(d, 10));

  var time = String(lot.auctionTime || '');
  if (!/^\d{1,2}:\d{2}/.test(time)) time = '10:' + String(((lot.id || 0) % 6) * 10).padStart(2, '0');
  time = time.slice(0, 5);

  var today = nlStartOfToday();
  var endsAt = Number(lot.endsAt) || (lot.ends_at ? Date.parse(lot.ends_at) : 0);
  var status;
  // Regra: todos os lotes ficam abertos para lance; só encerra quem passou do prazo (ends_at).
  // Sem ends_at, vale a data do leilão (data passada = encerrado).
  if (endsAt) {
    status = endsAt <= Date.now() ? { k: 'closed', l: 'Encerrado' }
      : { k: 'open', l: 'Aberto para lances' };
  } else {
    var diff = Math.round((dateObj - today) / 86400000);
    status = diff < 0 ? { k: 'closed', l: 'Encerrado' } : { k: 'open', l: 'Aberto para lances' };
  }

  var wd = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'][dateObj.getDay()];
  var wdShort = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'][dateObj.getDay()];
  return {
    date: d + '/' + mo + '/' + year,
    dm: d + '/' + mo,
    time: time,
    weekday: wd,
    weekdayShort: wdShort,
    label: wdShort + ', ' + d + '/' + mo + ' às ' + time,
    status: status,
    sortKey: dateObj.getTime(),
    endsAt: endsAt || null
  };
};
