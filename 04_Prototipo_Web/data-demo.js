const SALES_MONTHS = ['Ago', 'Set', 'Ott', 'Nov', 'Dic', 'Gen', 'Feb', 'Mar', 'Apr', 'Mag', 'Giu', 'Lug'];
const SALES_FACTORS = [0.84, 0.88, 0.92, 0.9, 0.95, 0.86, 0.89, 0.94, 0.97, 1.01, 1.05, 1];
const CITY_COORDINATES = {
  Milano: [45.4642, 9.19],
  Torino: [45.0703, 7.6869],
  Genova: [44.4056, 8.9463],
  Novara: [45.4469, 8.6222],
  Brescia: [45.5416, 10.2118],
  Padova: [45.4064, 11.8768],
  Verona: [45.4384, 10.9916],
  Bologna: [44.4949, 11.3426],
  Venezia: [45.4408, 12.3155],
  Udine: [46.0711, 13.2346],
  Treviso: [45.6669, 12.243],
  Firenze: [43.7696, 11.2558],
  Perugia: [43.1107, 12.3908],
  Roma: [41.9028, 12.4964],
  Ancona: [43.6158, 13.5189],
  Pescara: [42.4618, 14.2161],
  Arezzo: [43.4633, 11.8796],
  Napoli: [40.8518, 14.2681],
  Bari: [41.1171, 16.8719],
  Lecce: [40.3515, 18.175],
  'Reggio Calabria': [38.1113, 15.6473],
  Potenza: [40.6404, 15.8056],
  Salerno: [40.6824, 14.7681],
  Catania: [37.5079, 15.083],
  Palermo: [38.1157, 13.3615],
  Cagliari: [39.2238, 9.1217],
  Sassari: [40.7259, 8.5557],
  Messina: [38.1938, 15.554]
};

const PLANT_SEED = [
  { code: 'IT001', name: 'Milano Ovest', city: 'Milano', area: 'Nord-Ovest', province: 'MI', sales: 248000, price: 'OK', maintenance: 'Aperta', maintenanceOpen: 2, lease: 'Attiva', leaseExpiry: '2028-09-30', loyalty: 164, oil: 8900, nonOil: 36700, lastVisit: '2026-07-04', channel: 'COCO', manager: 'Giulia Riva' },
  { code: 'IT002', name: 'Torino Sud', city: 'Torino', area: 'Nord-Ovest', province: 'TO', sales: 221000, price: 'OK', maintenance: 'Chiusa', maintenanceOpen: 0, lease: 'Attiva', leaseExpiry: '2029-03-31', loyalty: 143, oil: 7600, nonOil: 32900, lastVisit: '2026-06-29', channel: 'CODO', manager: 'Marco Serra' },
  { code: 'IT003', name: 'Genova Porto', city: 'Genova', area: 'Nord-Ovest', province: 'GE', sales: 186000, price: 'KO', maintenance: 'Critica', maintenanceOpen: 3, lease: 'Passiva', leaseExpiry: '2027-01-31', loyalty: 91, oil: 5200, nonOil: 24600, lastVisit: '2026-07-02', channel: 'DODO', manager: 'Elena Bassi' },
  { code: 'IT004', name: 'Novara Est', city: 'Novara', area: 'Nord-Ovest', province: 'NO', sales: 159000, price: 'OK', maintenance: 'Aperta', maintenanceOpen: 1, lease: 'In scadenza', leaseExpiry: '2026-11-30', loyalty: 87, oil: 4700, nonOil: 21800, lastVisit: '2026-06-24', channel: 'CODO', manager: 'Marco Serra' },
  { code: 'IT005', name: 'Brescia Tangenziale', city: 'Brescia', area: 'Nord-Ovest', province: 'BS', sales: 205000, price: 'KO', maintenance: 'Aperta', maintenanceOpen: 2, lease: 'Attiva', leaseExpiry: '2028-06-30', loyalty: 128, oil: 6800, nonOil: 29400, lastVisit: '2026-06-21', channel: 'COCO', manager: 'Giulia Riva' },

  { code: 'IT006', name: 'Padova Nord', city: 'Padova', area: 'Nord-Est', province: 'PD', sales: 232000, price: 'OK', maintenance: 'Aperta', maintenanceOpen: 1, lease: 'Attiva', leaseExpiry: '2029-12-31', loyalty: 151, oil: 8100, nonOil: 34100, lastVisit: '2026-07-06', channel: 'COCO', manager: 'Luca Ferri' },
  { code: 'IT007', name: 'Verona Sud', city: 'Verona', area: 'Nord-Est', province: 'VR', sales: 214000, price: 'KO', maintenance: 'Aperta', maintenanceOpen: 2, lease: 'Passiva', leaseExpiry: '2027-08-31', loyalty: 132, oil: 7200, nonOil: 30600, lastVisit: '2026-06-27', channel: 'CODO', manager: 'Luca Ferri' },
  { code: 'IT008', name: 'Bologna Ovest', city: 'Bologna', area: 'Nord-Est', province: 'BO', sales: 241000, price: 'OK', maintenance: 'Chiusa', maintenanceOpen: 0, lease: 'Attiva', leaseExpiry: '2030-02-28', loyalty: 169, oil: 8600, nonOil: 38100, lastVisit: '2026-07-01', channel: 'COCO', manager: 'Sara Neri' },
  { code: 'IT009', name: 'Venezia Mestre', city: 'Venezia', area: 'Nord-Est', province: 'VE', sales: 198000, price: 'OK', maintenance: 'Critica', maintenanceOpen: 2, lease: 'In scadenza', leaseExpiry: '2026-10-31', loyalty: 118, oil: 6300, nonOil: 27900, lastVisit: '2026-06-19', channel: 'DODO', manager: 'Luca Ferri' },
  { code: 'IT010', name: 'Udine Centro', city: 'Udine', area: 'Nord-Est', province: 'UD', sales: 147000, price: 'OK', maintenance: 'Chiusa', maintenanceOpen: 0, lease: 'Attiva', leaseExpiry: '2028-04-30', loyalty: 74, oil: 4100, nonOil: 18700, lastVisit: '2026-06-17', channel: 'CODO', manager: 'Sara Neri' },
  { code: 'IT011', name: 'Treviso Aeroporto', city: 'Treviso', area: 'Nord-Est', province: 'TV', sales: 173000, price: 'KO', maintenance: 'Aperta', maintenanceOpen: 1, lease: 'Attiva', leaseExpiry: '2029-07-31', loyalty: 101, oil: 5500, nonOil: 23500, lastVisit: '2026-06-14', channel: 'CODO', manager: 'Sara Neri' },

  { code: 'IT012', name: 'Firenze Est', city: 'Firenze', area: 'Centro', province: 'FI', sales: 219000, price: 'KO', maintenance: 'Critica', maintenanceOpen: 4, lease: 'Passiva', leaseExpiry: '2027-05-31', loyalty: 126, oil: 7000, nonOil: 31500, lastVisit: '2026-07-03', channel: 'DODO', manager: 'Paolo Conti' },
  { code: 'IT013', name: 'Perugia Nord', city: 'Perugia', area: 'Centro', province: 'PG', sales: 156000, price: 'OK', maintenance: 'Aperta', maintenanceOpen: 1, lease: 'Attiva', leaseExpiry: '2028-11-30', loyalty: 84, oil: 4600, nonOil: 20700, lastVisit: '2026-06-28', channel: 'CODO', manager: 'Anna Moretti' },
  { code: 'IT014', name: 'Roma Tiburtina', city: 'Roma', area: 'Centro', province: 'RM', sales: 267000, price: 'OK', maintenance: 'Aperta', maintenanceOpen: 2, lease: 'Attiva', leaseExpiry: '2030-06-30', loyalty: 178, oil: 9400, nonOil: 41200, lastVisit: '2026-07-07', channel: 'COCO', manager: 'Paolo Conti' },
  { code: 'IT015', name: 'Ancona Mare', city: 'Ancona', area: 'Centro', province: 'AN', sales: 145000, price: 'OK', maintenance: 'Chiusa', maintenanceOpen: 0, lease: 'In scadenza', leaseExpiry: '2026-12-31', loyalty: 77, oil: 4200, nonOil: 19300, lastVisit: '2026-06-22', channel: 'CODO', manager: 'Anna Moretti' },
  { code: 'IT016', name: 'Pescara Nord', city: 'Pescara', area: 'Centro', province: 'PE', sales: 139000, price: 'KO', maintenance: 'Critica', maintenanceOpen: 3, lease: 'Attiva', leaseExpiry: '2028-01-31', loyalty: 69, oil: 3900, nonOil: 17600, lastVisit: '2026-06-18', channel: 'DODO', manager: 'Anna Moretti' },
  { code: 'IT017', name: 'Arezzo Sud', city: 'Arezzo', area: 'Centro', province: 'AR', sales: 128000, price: 'OK', maintenance: 'Chiusa', maintenanceOpen: 0, lease: 'Attiva', leaseExpiry: '2029-09-30', loyalty: 61, oil: 3400, nonOil: 16200, lastVisit: '2026-06-12', channel: 'CODO', manager: 'Paolo Conti' },

  { code: 'IT018', name: 'Napoli Nord', city: 'Napoli', area: 'Sud', province: 'NA', sales: 207000, price: 'KO', maintenance: 'Aperta', maintenanceOpen: 2, lease: 'In scadenza', leaseExpiry: '2026-09-30', loyalty: 139, oil: 6500, nonOil: 30200, lastVisit: '2026-07-05', channel: 'COCO', manager: 'Davide Russo' },
  { code: 'IT019', name: 'Bari Industriale', city: 'Bari', area: 'Sud', province: 'BA', sales: 174000, price: 'OK', maintenance: 'Chiusa', maintenanceOpen: 0, lease: 'Attiva', leaseExpiry: '2028-08-31', loyalty: 96, oil: 5100, nonOil: 23100, lastVisit: '2026-06-26', channel: 'CODO', manager: 'Marta Greco' },
  { code: 'IT020', name: 'Lecce Tangenziale', city: 'Lecce', area: 'Sud', province: 'LE', sales: 132000, price: 'OK', maintenance: 'Aperta', maintenanceOpen: 1, lease: 'Passiva', leaseExpiry: '2027-03-31', loyalty: 65, oil: 3700, nonOil: 17100, lastVisit: '2026-06-20', channel: 'DODO', manager: 'Marta Greco' },
  { code: 'IT021', name: 'Reggio Calabria', city: 'Reggio Calabria', area: 'Sud', province: 'RC', sales: 119000, price: 'KO', maintenance: 'Critica', maintenanceOpen: 2, lease: 'Attiva', leaseExpiry: '2029-01-31', loyalty: 58, oil: 3200, nonOil: 14900, lastVisit: '2026-06-16', channel: 'CODO', manager: 'Davide Russo' },
  { code: 'IT022', name: 'Potenza Est', city: 'Potenza', area: 'Sud', province: 'PZ', sales: 108000, price: 'OK', maintenance: 'Aperta', maintenanceOpen: 1, lease: 'Attiva', leaseExpiry: '2028-05-31', loyalty: 47, oil: 2900, nonOil: 12800, lastVisit: '2026-06-11', channel: 'CODO', manager: 'Marta Greco' },
  { code: 'IT023', name: 'Salerno Porto', city: 'Salerno', area: 'Sud', province: 'SA', sales: 162000, price: 'OK', maintenance: 'Chiusa', maintenanceOpen: 0, lease: 'In scadenza', leaseExpiry: '2026-12-31', loyalty: 82, oil: 4500, nonOil: 20500, lastVisit: '2026-06-09', channel: 'DODO', manager: 'Davide Russo' },

  { code: 'IT024', name: 'Catania Ovest', city: 'Catania', area: 'Isole', province: 'CT', sales: 151000, price: 'KO', maintenance: 'Critica', maintenanceOpen: 3, lease: 'Attiva', leaseExpiry: '2028-02-29', loyalty: 79, oil: 4300, nonOil: 19800, lastVisit: '2026-07-01', channel: 'DODO', manager: 'Silvia Costa' },
  { code: 'IT025', name: 'Palermo Centro', city: 'Palermo', area: 'Isole', province: 'PA', sales: 179000, price: 'OK', maintenance: 'Aperta', maintenanceOpen: 2, lease: 'In scadenza', leaseExpiry: '2026-10-31', loyalty: 108, oil: 5700, nonOil: 25100, lastVisit: '2026-06-25', channel: 'COCO', manager: 'Silvia Costa' },
  { code: 'IT026', name: 'Cagliari Est', city: 'Cagliari', area: 'Isole', province: 'CA', sales: 138000, price: 'OK', maintenance: 'Chiusa', maintenanceOpen: 0, lease: 'Attiva', leaseExpiry: '2029-10-31', loyalty: 71, oil: 3800, nonOil: 18400, lastVisit: '2026-06-15', channel: 'CODO', manager: 'Roberto Piras' },
  { code: 'IT027', name: 'Sassari Nord', city: 'Sassari', area: 'Isole', province: 'SS', sales: 113000, price: 'OK', maintenance: 'Aperta', maintenanceOpen: 1, lease: 'Passiva', leaseExpiry: '2027-06-30', loyalty: 52, oil: 3000, nonOil: 13600, lastVisit: '2026-06-10', channel: 'DODO', manager: 'Roberto Piras' },
  { code: 'IT028', name: 'Messina Sud', city: 'Messina', area: 'Isole', province: 'ME', sales: 126000, price: 'KO', maintenance: 'Aperta', maintenanceOpen: 2, lease: 'Attiva', leaseExpiry: '2028-07-31', loyalty: 63, oil: 3500, nonOil: 15800, lastVisit: '2026-06-07', channel: 'CODO', manager: 'Silvia Costa' }
];

const MAINTENANCE_CATEGORIES = ['Erogatori', 'Illuminazione', 'Lavaggio', 'Sicurezza', 'Piazzale'];
const PRICE_CORRECTION_REASONS = [
  'Prezzo esposto non allineato al listino autorizzato.',
  'Disallineamento tra totem e prezzo alla pompa.',
  'Aggiornamento prezzi non completato su tutti gli erogatori.'
];

function buildMaintenanceCalls(plant, index) {
  return Array.from({ length: plant.maintenanceOpen }, (_, callIndex) => ({
    id: `CH-${plant.code.slice(2)}-${String(callIndex + 1).padStart(2, '0')}`,
    opened: `2026-${callIndex === 0 ? '07' : '06'}-${String(2 + ((index + callIndex * 3) % 26)).padStart(2, '0')}`,
    category: MAINTENANCE_CATEGORIES[(index + callIndex) % MAINTENANCE_CATEGORIES.length],
    priority: plant.maintenance === 'Critica' ? 'Alta' : callIndex === 0 ? 'Media' : 'Bassa',
    status: plant.maintenance === 'Critica' ? 'In lavorazione' : 'Assegnata'
  }));
}

function buildLeaseItems(plant, index) {
  return [{
    id: `LOC-${String(index + 1).padStart(3, '0')}`,
    type: plant.lease,
    contractType: index % 4 === 0
      ? 'Comodato d’uso'
      : plant.lease === 'Passiva'
        ? 'Locazione passiva'
        : 'Locazione attiva',
    expiry: plant.leaseExpiry,
    owner: index % 2 === 0 ? 'Proprietà Demo Rete' : 'Locatore Demo',
    note: plant.lease === 'In scadenza'
      ? 'Rinnovo da valutare entro 90 giorni.'
      : plant.lease === 'Passiva'
        ? 'Canone passivo soggetto a revisione annuale.'
        : 'Contratto attivo, nessuna azione urgente.'
  }];
}

function buildSalesProfile(index) {
  const benzina = 0.31 + (index % 5) * 0.015;
  const gpl = 0.05 + (index % 4) * 0.01;
  const cash = 0.18 + (index % 4) * 0.02;
  const bankCards = 0.42 - (index % 3) * 0.015;
  const fuelCards = 0.25 + (index % 5) * 0.01;

  return {
    selfShare: 0.58 + (index % 6) * 0.035,
    productShares: {
      benzina,
      gasolio: 1 - benzina - gpl,
      gpl
    },
    paymentShares: {
      cash,
      bankCards,
      fuelCards,
      digital: 1 - cash - bankCards - fuelCards
    },
    averageLiters: {
      self: 30 + (index % 7) * 1.4,
      served: 35 + (index % 6) * 1.7
    }
  };
}

function buildSalesHistory(plant, index) {
  const seasonality = [0.86, 0.88, 0.93, 0.96, 1.01, 1.05, 1, 0.91, 0.94, 0.92, 0.95, 0.9];
  const history = {};

  [2024, 2025, 2026].forEach(year => {
    const lastMonth = year === 2026 ? 7 : 12;
    const currentPerformance = index % 6 === 1 || index % 7 === 3
      ? 0.88 + (index % 3) * 0.015
      : 1 + (index % 4) * 0.008;
    const yearFactor = year === 2024 ? 0.89 : year === 2025 ? 0.95 : currentPerformance;

    for (let month = 1; month <= lastMonth; month += 1) {
      const key = `${year}-${String(month).padStart(2, '0')}`;
      const plantVariation = 1 + ((((index + month + year) % 7) - 3) / 100);
      history[key] = Math.round(
        plant.sales * seasonality[month - 1] * yearFactor * plantVariation
      );
    }
  });

  return history;
}

const DEMO_PLANTS = PLANT_SEED.map((plant, index) => ({
  ...plant,
  active: index !== 26,
  address: `Via Demo ${12 + index}, ${plant.city}`,
  phone: `+39 000 000 ${String(index + 1).padStart(4, '0')}`,
  coordinates: CITY_COORDINATES[plant.city],
  observatoryId: null,
  systemPrices: {
    benzina: Number((1.716 + (index % 7) * 0.009).toFixed(3)),
    gasolio: Number((1.684 + (index % 6) * 0.011).toFixed(3)),
    gpl: Number((0.742 + (index % 5) * 0.008).toFixed(3))
  },
  systemPriceUpdated: '08/07/2026 08:00',
  priceCorrectionReason: plant.price === 'KO'
    ? PRICE_CORRECTION_REASONS[index % PRICE_CORRECTION_REASONS.length]
    : '',
  oilLiters: Math.round(plant.oil / 10),
  adblueRevenue: Math.round(plant.oil * (0.52 + (index % 4) * 0.025)),
  adblueLiters: Math.round(plant.oil * (0.52 + (index % 4) * 0.025) / 1.62),
  promoRevenue: Math.round(plant.nonOil * (0.28 + (index % 5) * 0.018)),
  promoUnits: Math.round(plant.nonOil * (0.28 + (index % 5) * 0.018) / 8.5),
  operatingResult: index % 7 === 2 || index % 9 === 4
    ? -(4200 + index * 310)
    : 6800 + index * 540,
  salesProfile: buildSalesProfile(index),
  salesHistory: buildSalesHistory(plant, index),
  maintenanceCalls: buildMaintenanceCalls(plant, index),
  leaseItems: buildLeaseItems(plant, index),
  monthlySales: SALES_FACTORS.map((factor, monthIndex) =>
    Math.round(plant.sales * factor * (1 + (((index + monthIndex) % 5) - 2) / 100))
  )
}));

const VISIT_RESULTS = ['Positivo', 'Da monitorare', 'Positivo', 'Critico'];
const VISIT_NOTES = [
  'Esposizione prodotti ordinata e standard commerciali rispettati.',
  'Materiali punto vendita da aggiornare nella prossima settimana.',
  'Buona proposta loyalty; migliorare la disponibilità della gamma olio.',
  'Rilevata una criticità operativa da seguire con manutenzione.'
];
const VISIT_ACTIONS = [
  'Confermare gli standard e monitorare il sell-out.',
  'Sostituire i materiali e inviare riscontro fotografico.',
  'Ripristinare lo stock minimo e formare il personale.',
  'Aprire ticket prioritario e verificare la chiusura entro 48 ore.'
];

function buildVisitHistory(plant, index) {
  const firstResult = plant.maintenance === 'Critica'
    ? 'Critico'
    : plant.price === 'KO'
      ? 'Da monitorare'
      : 'Positivo';
  const firstIndex = ['Positivo', 'Da monitorare', 'Positivo', 'Critico'].indexOf(firstResult);

  return [
    {
      date: plant.lastVisit,
      user: `${plant.manager} · Area Manager Demo`,
      result: firstResult,
      notes: VISIT_NOTES[firstIndex],
      actions: VISIT_ACTIONS[firstIndex]
    },
    {
      date: `2026-05-${String(8 + (index % 20)).padStart(2, '0')}`,
      user: `${plant.manager} · Area Manager Demo`,
      result: VISIT_RESULTS[(index + 1) % VISIT_RESULTS.length],
      notes: VISIT_NOTES[(index + 1) % VISIT_NOTES.length],
      actions: VISIT_ACTIONS[(index + 1) % VISIT_ACTIONS.length]
    },
    {
      date: `2026-03-${String(5 + (index % 22)).padStart(2, '0')}`,
      user: 'Back Office Rete · Utente Demo',
      result: VISIT_RESULTS[(index + 2) % VISIT_RESULTS.length],
      notes: VISIT_NOTES[(index + 2) % VISIT_NOTES.length],
      actions: VISIT_ACTIONS[(index + 2) % VISIT_ACTIONS.length]
    }
  ];
}

const VISIT_HISTORY = Object.fromEntries(
  DEMO_PLANTS.map((plant, index) => [plant.code, buildVisitHistory(plant, index)])
);
