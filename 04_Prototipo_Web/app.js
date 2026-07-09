const CURRENT_PERIOD = '2026-07';
const FILTER_DEFAULTS = {
  area: 'Tutte',
  maintenance: 'Tutte',
  plant: 'Tutti',
  manager: 'Tutti',
  criticalOnly: false
};

const state = { ...FILTER_DEFAULTS };
const trendState = {
  granularity: 'month',
  comparison: '1',
  product: 'all'
};
const oilState = {
  granularity: 'month',
  metric: 'revenue',
  category: 'oil'
};
const loyaltyState = {
  granularity: 'month'
};
const salesState = {
  areas: [],
  plants: [],
  dateFrom: '2026-07-01',
  dateTo: '2026-07-09',
  periodMode: 'month',
  comparison: '1',
  product: 'all',
  service: 'all',
  payment: 'all',
  volumeLossOnly: false,
  gapOnly: false
};
const SALES_MONTH_NAMES = ['Gen', 'Feb', 'Mar', 'Apr', 'Mag', 'Giu', 'Lug', 'Ago', 'Set', 'Ott', 'Nov', 'Dic'];
const SALES_PRODUCTS = {
  benzina: 'Benzina',
  gasolio: 'Gasolio',
  gpl: 'GPL'
};
const SALES_SERVICES = {
  self: 'Self service',
  served: 'Servito'
};
const SALES_PAYMENTS = {
  cash: 'Contanti',
  bankCards: 'Carte bancarie',
  fuelCards: 'Carte carburante',
  digital: 'Pagamenti digitali'
};
const SALES_GAP_THRESHOLD = 2.5;
const charts = {};
let toastTimer;
let pendingVisitPhotos = [];
let plantsMap;
let plantMarkersLayer;
let currentWorkbench = 'visits';
let deferredInstallPrompt;

const euro = new Intl.NumberFormat('it-IT', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0
});

const integer = new Intl.NumberFormat('it-IT');
const fuelPrice = new Intl.NumberFormat('it-IT', {
  minimumFractionDigits: 3,
  maximumFractionDigits: 3
});
const dateFormatter = new Intl.DateTimeFormat('it-IT', {
  day: '2-digit',
  month: 'short',
  year: 'numeric'
});

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function formatDate(value) {
  if (!value) return '—';
  return dateFormatter.format(new Date(`${value}T12:00:00`));
}

function formatVolume(liters) {
  return `${integer.format(Math.round(liters / 1000))} m³`;
}

function formatLiters(liters) {
  return `${integer.format(Math.round(liters))} L`;
}

function calculateDelta(current, reference) {
  if (!reference) return 0;
  return ((current - reference) / reference) * 100;
}

function formatDelta(value) {
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toLocaleString('it-IT', { maximumFractionDigits: 1 })}%`;
}

function compactNumber(value, suffix = '') {
  const formatted = new Intl.NumberFormat('it-IT', {
    notation: 'compact',
    maximumFractionDigits: 1
  }).format(value);
  return `${formatted} ${suffix}`.trim();
}

function deltaChip(label, value) {
  const tone = value > 0 ? 'positive' : value < 0 ? 'negative' : '';
  return `<span class="delta-chip ${tone}">${escapeHtml(label)} ${formatDelta(value)}</span>`;
}

function refreshIcons() {
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

function themeColor(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function colorWithAlpha(hex, alpha) {
  const value = hex.replace('#', '');
  const number = Number.parseInt(value, 16);
  const red = (number >> 16) & 255;
  const green = (number >> 8) & 255;
  const blue = number & 255;
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

function updateThemeToggle() {
  const button = document.getElementById('themeToggle');
  if (!button) return;
  const isDark = document.documentElement.dataset.theme === 'dark';
  button.setAttribute('aria-checked', String(isDark));
  button.setAttribute('aria-label', isDark ? 'Attiva modalità bianca' : 'Attiva modalità su sfondo nero');
  button.title = isDark ? 'Modalità bianca' : 'Modalità su sfondo nero';
  button.innerHTML = `<i data-lucide="${isDark ? 'sun' : 'moon'}" aria-hidden="true"></i>`;
  refreshIcons();
}

function setTheme(theme, persist = true) {
  document.documentElement.dataset.theme = theme;
  if (persist) {
    try {
      localStorage.setItem('retail-ops-theme', theme);
    } catch {
      // The selected theme still applies for the current session.
    }
  }
  updateThemeToggle();
  render();
  if (!document.getElementById('salesView').hidden) renderSalesPage();
  setTimeout(() => plantsMap?.invalidateSize(), 0);
}

function setupPwaInstall() {
  const installButton = document.getElementById('installAppButton');
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;

  if ('serviceWorker' in navigator && window.location.protocol !== 'file:') {
    navigator.serviceWorker.register('./service-worker.js')
      .catch(() => {
        // Installazione non bloccante: la dashboard resta utilizzabile anche senza service worker.
      });
  }

  if (!installButton || isStandalone) return;

  if (window.matchMedia('(max-width: 660px)').matches) {
    installButton.hidden = false;
  }

  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    deferredInstallPrompt = event;
    installButton.hidden = false;
    refreshIcons();
  });

  installButton.addEventListener('click', async () => {
    if (!deferredInstallPrompt) {
      showToast('Sul telefono usa Condividi e Aggiungi alla schermata Home');
      return;
    }

    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    installButton.hidden = true;
    showToast('App pronta per la schermata Home');
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    installButton.hidden = true;
    showToast('App installata');
  });
}

function uniqueSorted(items) {
  return [...new Set(items)].sort((a, b) => a.localeCompare(b, 'it'));
}

function replaceSelectOptions(id, options, selectedValue) {
  const select = document.getElementById(id);
  select.innerHTML = options
    .map(({ value, label }) => `<option value="${escapeHtml(value)}">${escapeHtml(label)}</option>`)
    .join('');
  select.value = selectedValue;

  if (select.value !== selectedValue) {
    select.selectedIndex = 0;
  }

  return select.value;
}

function updateDependentFilters() {
  const areaPlants = state.area === 'Tutte'
    ? DEMO_PLANTS
    : DEMO_PLANTS.filter(plant => plant.area === state.area);

  const managerOptions = [
    { value: 'Tutti', label: 'Tutti i referenti' },
    ...uniqueSorted(areaPlants.map(plant => plant.manager))
      .map(value => ({ value, label: value }))
  ];
  state.manager = replaceSelectOptions('filterManager', managerOptions, state.manager);

  const managerPlants = state.manager === 'Tutti'
    ? areaPlants
    : areaPlants.filter(plant => plant.manager === state.manager);

  const plantOptions = [
    { value: 'Tutti', label: 'Tutti gli impianti' },
    ...managerPlants
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name, 'it'))
      .map(plant => ({
        value: plant.code,
        label: `${plant.code} · ${plant.name} · ACR ${plant.manager}`
      }))
  ];
  state.plant = replaceSelectOptions('filterPlant', plantOptions, state.plant);
}

function initFilters() {
  replaceSelectOptions(
    'filterArea',
    [
      { value: 'Tutte', label: 'Tutte le aree' },
      ...uniqueSorted(DEMO_PLANTS.map(plant => plant.area))
        .map(value => ({ value, label: value }))
    ],
    state.area
  );

  replaceSelectOptions(
    'filterMaintenance',
    [
      { value: 'Tutte', label: 'Tutti gli stati' },
      { value: 'Aperta', label: 'Aperta' },
      { value: 'Critica', label: 'Critica' },
      { value: 'Chiusa', label: 'Chiusa' }
    ],
    state.maintenance
  );

  updateDependentFilters();

  const bindings = {
    filterArea: 'area',
    filterMaintenance: 'maintenance',
    filterPlant: 'plant',
    filterManager: 'manager'
  };

  Object.entries(bindings).forEach(([id, key]) => {
    document.getElementById(id).addEventListener('change', event => {
      state[key] = event.target.value;
      state.criticalOnly = false;

      if (key === 'area') {
        state.manager = 'Tutti';
        state.plant = 'Tutti';
        updateDependentFilters();
      } else if (key === 'manager') {
        state.plant = 'Tutti';
        updateDependentFilters();
      }

      render();
    });
  });

  document.getElementById('resetFilters').addEventListener('click', resetFilters);
}

function resetFilters() {
  Object.assign(state, FILTER_DEFAULTS);
  document.getElementById('filterArea').value = state.area;
  document.getElementById('filterMaintenance').value = state.maintenance;
  updateDependentFilters();
  render();
  showToast('Filtri azzerati');
}

function isCriticalPlant(plant) {
  return plant.maintenance !== 'Chiusa'
    || plant.operatingResult < 0
    || plant.lease === 'In scadenza';
}

function getFilteredPlants() {
  return DEMO_PLANTS.filter(plant =>
    (state.area === 'Tutte' || plant.area === state.area)
    && (state.maintenance === 'Tutte' || plant.maintenance === state.maintenance)
    && (state.plant === 'Tutti' || plant.code === state.plant)
    && (state.manager === 'Tutti' || plant.manager === state.manager)
    && (!state.criticalOnly || isCriticalPlant(plant))
  );
}

function observatoryUrl(plant) {
  const baseUrl = 'https://carburanti.mise.gov.it/ospzSearch';
  return plant.observatoryId
    ? `${baseUrl}/dettaglio/${encodeURIComponent(plant.observatoryId)}`
    : `${baseUrl}/zona`;
}

function priceObservatoryMarkup(plant) {
  const directLink = Boolean(plant.observatoryId);
  const linkLabel = directLink
    ? 'Apri impianto su Osservaprezzi'
    : 'Cerca il PV su Osservaprezzi';
  const note = directLink
    ? `ID MIMIT ${escapeHtml(plant.observatoryId)}`
    : 'PV demo: per il collegamento diretto serve l’ID impianto MIMIT';

  return `
    <div class="price-observatory">
      <div class="price-observatory-copy">
        <span>Prezzi caricati nel sistema · self service</span>
        <div class="system-price-grid">
          <span class="system-price"><small>Benzina</small><strong>€ ${fuelPrice.format(plant.systemPrices.benzina)}/L</strong></span>
          <span class="system-price"><small>Gasolio</small><strong>€ ${fuelPrice.format(plant.systemPrices.gasolio)}/L</strong></span>
          <span class="system-price"><small>GPL</small><strong>€ ${fuelPrice.format(plant.systemPrices.gpl)}/L</strong></span>
        </div>
        <small class="price-observatory-note">Aggiornamento demo ${escapeHtml(plant.systemPriceUpdated)} · ${note}</small>
      </div>
      <a class="observatory-link" href="${observatoryUrl(plant)}" target="_blank" rel="noopener noreferrer" aria-label="${linkLabel} per ${escapeHtml(plant.name)}">
        <i data-lucide="external-link" aria-hidden="true"></i>
        ${linkLabel}
      </a>
    </div>
  `;
}

function renderPlantContext() {
  const context = document.getElementById('plantContext');
  const plant = state.plant === 'Tutti' ? null : findPlant(state.plant);
  context.hidden = !plant;

  if (!plant) return;

  document.getElementById('selectedPlantSummary').textContent =
    `${plant.code} · ${plant.name} · ACR ${plant.manager}`;
  document.getElementById('selectedPriceStatus').innerHTML = badge(plant.price);
  document.getElementById('priceObservatory').innerHTML = priceObservatoryMarkup(plant);

  document.querySelectorAll('[data-price-status]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.priceStatus === plant.price));
  });
}

function updateSelectedPlantPrice(status) {
  const plant = state.plant === 'Tutti' ? null : findPlant(state.plant);
  if (!plant) {
    showToast('Seleziona prima un impianto nei filtri');
    document.getElementById('filterPlant').focus();
    return;
  }

  if (status === 'KO') {
    showPriceCorrection(plant.code);
    return;
  }

  registerPriceStatus(plant.code, status);
}

function registerPriceStatus(code, status, reason = '') {
  const plant = findPlant(code);
  if (!plant) return;

  plant.price = status;
  plant.priceCorrectionReason = status === 'KO' ? reason.trim() : '';
  render();
  if (!document.getElementById('workbenchView').hidden) renderWorkbench();
  showToast(`Verifica prezzo registrata: ${plant.code} ${status}`);
}

function showPriceCorrection(code) {
  const plant = findPlant(code);
  if (!plant) return;

  const form = document.getElementById('priceCorrectionForm');
  form.reset();
  document.getElementById('priceCorrectionPlantCode').value = plant.code;
  document.getElementById('priceCorrectionPlant').textContent =
    `${plant.code} · ${plant.name} · ACR ${plant.manager}`;
  document.getElementById('priceCorrectionReason').value =
    plant.price === 'KO' ? plant.priceCorrectionReason : '';
  document.getElementById('priceCorrectionModal').showModal();
  document.getElementById('priceCorrectionReason').focus();
}

function savePriceCorrection(event) {
  event.preventDefault();

  const code = document.getElementById('priceCorrectionPlantCode').value;
  const reason = document.getElementById('priceCorrectionReason').value.trim();
  if (!reason) return;

  document.getElementById('priceCorrectionModal').close();
  registerPriceStatus(code, 'KO', reason);
}

function countVisitsInPeriod(plants, period) {
  const codes = new Set(plants.map(plant => plant.code));
  return Object.entries(VISIT_HISTORY).reduce((total, [code, visits]) => {
    if (!codes.has(code)) return total;
    return total + visits.filter(visit => visit.date.startsWith(period)).length;
  }, 0);
}

function summarizeExtra(plants, category = oilState.category) {
  const config = {
    oil: { label: 'Olio', revenueField: 'oil', quantityField: 'oilLiters', unit: 'L' },
    adblue: { label: 'AdBlue', revenueField: 'adblueRevenue', quantityField: 'adblueLiters', unit: 'L' },
    promo: { label: 'Promo', revenueField: 'promoRevenue', quantityField: 'promoUnits', unit: 'N°' }
  }[category];

  return {
    ...config,
    revenue: plants.reduce((sum, plant) => sum + plant[config.revenueField], 0),
    quantity: plants.reduce((sum, plant) => sum + plant[config.quantityField], 0)
  };
}

function renderKpis(plants) {
  const totalLiters = plants.reduce((sum, plant) => sum + plant.sales, 0);
  const activePlants = plants.filter(plant => plant.active).length;
  const closedPlants = plants.filter(plant => !plant.active).length;
  const priceOk = plants.filter(plant => plant.price === 'OK').length;
  const priceKo = plants.filter(plant => plant.price === 'KO').length;
  const maintenancePlants = plants.filter(plant => plant.maintenance !== 'Chiusa');
  const maintenanceOpen = maintenancePlants.reduce((sum, plant) => sum + plant.maintenanceOpen, 0);
  const leaseExpiring = plants.filter(plant => plant.lease === 'In scadenza').length;
  const loyalty = plants.reduce((sum, plant) => sum + plant.loyalty, 0);
  const extra = summarizeExtra(plants);
  const visits = countVisitsInPeriod(plants, CURRENT_PERIOD);
  const volumeDelta = calculateDelta(totalLiters, totalLiters * 0.94);
  const loyaltyTarget = 3000 * (plants.length / DEMO_PLANTS.length);
  const loyaltyDelta = calculateDelta(loyalty, loyaltyTarget);

  const kpis = [
    { label: 'Volumi carburante mese', value: formatVolume(totalLiters), meta: `${formatDelta(volumeDelta)} vs 2025 · ${integer.format(totalLiters)} L`, icon: 'gauge' },
    { label: 'Impianti attivi / chiusi', value: integer.format(activePlants), meta: `${closedPlants} chiusi · ${plants.length} totali`, icon: 'fuel', tone: 'info' },
    { label: 'Prezzi verificati', value: integer.format(priceOk + priceKo), meta: `${priceOk} OK · ${priceKo} KO`, icon: 'badge-check', tone: priceKo ? 'alert' : '', action: 'price', actionLabel: 'Vedi esito verifiche' },
    { label: 'Manutenzioni aperte', value: integer.format(maintenanceOpen), meta: `${maintenancePlants.length} PV · ${plants.filter(p => p.maintenance === 'Critica').length} critici`, icon: 'wrench', tone: maintenanceOpen ? 'warning' : '', action: 'maintenance', actionLabel: 'Vedi PV e chiamate' },
    { label: 'Locazioni in scadenza', value: integer.format(leaseExpiring), meta: 'entro 6 mesi', icon: 'calendar-clock', tone: leaseExpiring ? 'warning' : '', action: 'leases', actionLabel: 'Vedi PV e scadenze' },
    { label: 'Attivazioni loyalty', value: integer.format(loyalty), meta: `${formatDelta(loyaltyDelta)} vs obiettivo · target ${integer.format(loyaltyTarget)}`, icon: 'users-round', tone: 'info' },
    {
      label: 'Vendita extra',
      value: extra.unit === 'L' ? formatLiters(extra.quantity) : `N° ${integer.format(extra.quantity)}`,
      meta: `${extra.label} · ${euro.format(extra.revenue)} fatturato`,
      icon: 'package-open',
      control: `
        <select class="kpi-inline-select" id="extraKpiCategory" aria-label="Categoria vendita extra">
          <option value="oil" ${oilState.category === 'oil' ? 'selected' : ''}>Olio</option>
          <option value="adblue" ${oilState.category === 'adblue' ? 'selected' : ''}>AdBlue</option>
          <option value="promo" ${oilState.category === 'promo' ? 'selected' : ''}>Promo</option>
        </select>
      `
    },
    { label: 'Schede visita mese', value: integer.format(visits), meta: 'salvataggi inclusi', icon: 'clipboard-check', tone: 'info', action: 'visit', actionLabel: 'Compila scheda visita' }
  ];

  document.getElementById('kpiGrid').innerHTML = kpis.map(kpi => {
    const tag = kpi.action ? 'button' : 'article';
    const actionAttributes = kpi.action
      ? `type="button" data-kpi-action="${kpi.action}" aria-label="${kpi.actionLabel}"`
      : '';

    return `
    <${tag} class="kpi-card ${kpi.tone ? `is-${kpi.tone}` : ''}" ${actionAttributes}>
      <span class="kpi-label">${kpi.label}</span>
      <span class="kpi-icon"><i data-lucide="${kpi.icon}" aria-hidden="true"></i></span>
      <strong class="kpi-value">${kpi.value}</strong>
      <span class="kpi-meta">${kpi.meta}</span>
      ${kpi.control || ''}
      ${kpi.action ? `<span class="kpi-action-label">${kpi.actionLabel}</span>` : ''}
    </${tag}>`;
  }).join('');
}

function badge(value) {
  const styleMap = {
    OK: 'ok',
    KO: 'ko',
    Chiusa: 'ok',
    Attiva: 'ok',
    Aperta: 'warning',
    Critica: 'critical',
    'In scadenza': 'warning',
    Passiva: 'neutral',
    Positivo: 'ok',
    'Da monitorare': 'warning',
    Critico: 'critical',
    Alta: 'critical',
    Media: 'warning',
    Bassa: 'neutral',
    'In lavorazione': 'warning',
    Assegnata: 'neutral'
  };

  return `<span class="badge ${styleMap[value] || 'neutral'}">${escapeHtml(value)}</span>`;
}

function renderTable(plants) {
  const tableBody = document.getElementById('plantsTable');
  const emptyState = document.getElementById('emptyState');

  document.getElementById('tableCount').textContent = `${plants.length} di ${DEMO_PLANTS.length} impianti`;
  emptyState.hidden = plants.length !== 0;

  tableBody.innerHTML = plants.map(plant => `
    <tr>
      <td><strong>${plant.code}</strong></td>
      <td><strong>${escapeHtml(plant.name)}</strong></td>
      <td>${escapeHtml(plant.area)}</td>
      <td>${plant.province}</td>
      <td>${escapeHtml(plant.manager)}</td>
      <td class="numeric"><strong>${formatVolume(plant.sales)}</strong></td>
      <td>${badge(plant.price)}</td>
      <td>${badge(plant.maintenance)}</td>
      <td>${badge(plant.lease)}</td>
      <td class="numeric ${plant.operatingResult < 0 ? 'negative-value' : ''}">${euro.format(plant.operatingResult)}</td>
      <td class="numeric">${integer.format(plant.loyalty)}</td>
      <td>${formatDate(plant.lastVisit)}</td>
      <td class="actions-column">
        <div class="row-actions">
          <button class="icon-button row-action" type="button" data-action="visit" data-code="${plant.code}" aria-label="Apri scheda visita per ${escapeHtml(plant.name)}" title="Apri scheda visita">
            <i data-lucide="clipboard-plus" aria-hidden="true"></i>
          </button>
          <button class="icon-button row-action" type="button" data-action="maintenance-call" data-code="${plant.code}" aria-label="Apri chiamata manutenzione per ${escapeHtml(plant.name)}" title="Apri chiamata manutenzione">
            <i data-lucide="wrench" aria-hidden="true"></i>
          </button>
          <button class="icon-button row-action" type="button" data-action="history" data-code="${plant.code}" aria-label="Storico visite di ${escapeHtml(plant.name)}" title="Storico visite">
            <i data-lucide="history" aria-hidden="true"></i>
          </button>
          <button class="icon-button row-action" type="button" data-action="detail" data-code="${plant.code}" aria-label="Dettaglio impianto ${escapeHtml(plant.name)}" title="Dettaglio impianto">
            <i data-lucide="panel-top-open" aria-hidden="true"></i>
          </button>
        </div>
      </td>
    </tr>
  `).join('');
}

function baseChartOptions() {
  const muted = themeColor('--muted');
  const grid = themeColor('--line');
  const tooltip = document.documentElement.dataset.theme === 'dark' ? '#f3f6f8' : '#101820';
  const tooltipText = document.documentElement.dataset.theme === 'dark' ? '#101820' : '#ffffff';
  return {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 260 },
    interaction: { intersect: false, mode: 'index' },
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#5c6873',
          boxWidth: 10,
          boxHeight: 10,
          usePointStyle: true,
          padding: 16,
          font: { size: 11 }
        }
      },
      tooltip: {
        backgroundColor: tooltip,
        titleColor: tooltipText,
        bodyColor: tooltipText,
        titleFont: { size: 11 },
        bodyFont: { size: 11 },
        padding: 10,
        cornerRadius: 5
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: muted, font: { size: 10 } }
      },
      y: {
        beginAtZero: true,
        border: { display: false },
        grid: { color: grid },
        ticks: { color: muted, font: { size: 10 } }
      }
    }
  };
}

function destroyCharts() {
  Object.values(charts).forEach(chart => chart.destroy());
  Object.keys(charts).forEach(key => delete charts[key]);
}

function scaleSeries(values, factor, phase = 0) {
  return values.map((value, index) =>
    Math.round(value * factor * (1 + ((((index + phase) % 5) - 2) / 100)) * 10) / 10
  );
}

function buildDailySeries(totalVolume, dayCount = 31) {
  const weights = Array.from({ length: dayCount }, (_, index) => {
    const day = index + 1;
    const weekdayFactor = day % 7 === 0 || day % 7 === 6 ? 0.78 : 1;
    return weekdayFactor * (0.92 + ((day * 7) % 9) / 50);
  });
  const weightTotal = weights.reduce((sum, value) => sum + value, 0);
  return weights.map(weight => Math.round((totalVolume * weight / weightTotal) * 10) / 10);
}

function buildFuelTrend(plants) {
  const rawMonthlyVolumes = SALES_MONTHS.map((_, monthIndex) =>
    plants.reduce((sum, plant) => sum + plant.monthlySales[monthIndex], 0) / 1000
  );
  const productConfig = {
    all: { label: 'Tutti i prodotti', share: 1 },
    benzina: { label: 'Benzina', share: 0.34 },
    gasolio: { label: 'Gasolio', share: 0.58 },
    gpl: { label: 'GPL', share: 0.08 }
  }[trendState.product];
  const monthlyVolumes = rawMonthlyVolumes.map((value, index) =>
    value * productConfig.share * (trendState.product === 'all' ? 1 : 0.98 + (index % 4) / 100)
  );
  const currentMonthVolume =
    (plants.reduce((sum, plant) => sum + plant.sales, 0) / 1000) * productConfig.share;
  const productSuffix = ` · ${productConfig.label}`;

  if (trendState.granularity === 'day') {
    const current = buildDailySeries(currentMonthVolume);
    const previousYear = scaleSeries(current, 0.94, 1);
    const twoYearsAgo = scaleSeries(current, 0.88, 2);
    return {
      labels: Array.from({ length: 31 }, (_, index) => String(index + 1)),
      periodLabel: `Luglio · dettaglio giornaliero${productSuffix}`,
      series: [
        { label: 'Lug 2026', values: current },
        ...(trendState.comparison >= '1' ? [{ label: 'Lug 2025', values: previousYear }] : []),
        ...(trendState.comparison === '2' ? [{ label: 'Lug 2024', values: twoYearsAgo }] : [])
      ],
      deltas: [
        { label: 'vs luglio 2025', value: calculateDelta(current.reduce((a, b) => a + b, 0), previousYear.reduce((a, b) => a + b, 0)) },
        { label: 'vs luglio 2024', value: calculateDelta(current.reduce((a, b) => a + b, 0), twoYearsAgo.reduce((a, b) => a + b, 0)) }
      ]
    };
  }

  if (trendState.granularity === 'year') {
    const annualBase = monthlyVolumes.reduce((sum, value) => sum + value, 0);
    const annualHistory = [
      { label: '2024', value: Math.round(annualBase * 0.89) },
      { label: '2025', value: Math.round(annualBase * 0.95) },
      { label: '2026', value: Math.round(annualBase) }
    ];
    const visibleYears = trendState.comparison === '0'
      ? annualHistory.slice(2)
      : trendState.comparison === '1'
        ? annualHistory.slice(1)
        : annualHistory;
    return {
      labels: visibleYears.map(item => item.label),
      periodLabel: `Storico annuale${productSuffix}`,
      series: [{
        label: productConfig.label,
        values: visibleYears.map(item => item.value)
      }],
      deltas: [
        { label: '2026 vs 2025', value: calculateDelta(annualHistory[2].value, annualHistory[1].value) },
        { label: '2026 vs 2024', value: calculateDelta(annualHistory[2].value, annualHistory[0].value) }
      ]
    };
  }

  const previousYear = scaleSeries(monthlyVolumes, 0.94, 1);
  const twoYearsAgo = scaleSeries(monthlyVolumes, 0.88, 2);
  return {
    labels: SALES_MONTHS,
    periodLabel: `Ultimi 12 mesi${productSuffix}`,
    series: [
      { label: '2026', values: monthlyVolumes },
      ...(trendState.comparison >= '1' ? [{ label: '2025', values: previousYear }] : []),
      ...(trendState.comparison === '2' ? [{ label: '2024', values: twoYearsAgo }] : [])
    ],
    deltas: [
      { label: 'vs 2025', value: calculateDelta(monthlyVolumes.reduce((a, b) => a + b, 0), previousYear.reduce((a, b) => a + b, 0)) },
      { label: 'vs 2024', value: calculateDelta(monthlyVolumes.reduce((a, b) => a + b, 0), twoYearsAgo.reduce((a, b) => a + b, 0)) }
    ]
  };
}

function finalizeExtraTrend(trend) {
  const previous = scaleSeries(trend.actual, 0.93, 1);
  const target = trend.actual.map(value => Math.round(value * 1.08));
  const totalSum = trend.actual.reduce((sum, value) => sum + value, 0);
  return {
    ...trend,
    previous,
    target,
    deltas: [
      { label: 'vs anno precedente', value: calculateDelta(totalSum, previous.reduce((sum, value) => sum + value, 0)) },
      { label: 'vs obiettivo', value: calculateDelta(totalSum, target.reduce((sum, value) => sum + value, 0)) }
    ]
  };
}

function buildOilTrend(plants) {
  const useRevenue = oilState.metric === 'revenue';
  const summary = summarizeExtra(plants);
  const base = useRevenue ? summary.revenue : summary.quantity;
  const unit = useRevenue ? '€' : summary.unit;

  if (oilState.granularity === 'day') {
    return finalizeExtraTrend({
      labels: Array.from({ length: 31 }, (_, index) => String(index + 1)),
      periodLabel: `${summary.label} · luglio · dettaglio giornaliero`,
      label: summary.label,
      actual: buildDailySeries(base),
      unit
    });
  }

  if (oilState.granularity === 'year') {
    return finalizeExtraTrend({
      labels: ['2022', '2023', '2024', '2025', '2026'],
      periodLabel: `${summary.label} · storico annuale`,
      label: summary.label,
      actual: [0.78, 0.84, 0.9, 0.95, 1].map(factor => Math.round(base * 12 * factor)),
      unit
    });
  }

  return finalizeExtraTrend({
    labels: SALES_MONTHS,
    periodLabel: `${summary.label} · ultimi 12 mesi`,
    label: summary.label,
    actual: SALES_FACTORS.map((factor, index) => Math.round(base * factor * (1 + (index % 3) / 100))),
    unit
  });
}

function buildLoyaltyTrend(plants) {
  const monthlyCurrent = plants.reduce((sum, plant) => sum + plant.loyalty, 0);
  const targetRatio = plants.length / DEMO_PLANTS.length;

  if (loyaltyState.granularity === 'day') {
    const current = buildDailySeries(monthlyCurrent);
    const previous = scaleSeries(current, 0.93, 1);
    const targetValue = 100 * targetRatio;
    const target = current.map(() => targetValue);
    const currentTotal = current.reduce((sum, value) => sum + value, 0);
    const previousTotal = previous.reduce((sum, value) => sum + value, 0);
    const targetTotal = target.reduce((sum, value) => sum + value, 0);
    return {
      labels: Array.from({ length: 31 }, (_, index) => String(index + 1)),
      periodLabel: 'Giorno · luglio 2026',
      current,
      previous,
      target,
      deltas: [
        { label: 'vs periodo precedente', value: calculateDelta(currentTotal, previousTotal) },
        { label: 'vs obiettivo', value: calculateDelta(currentTotal, targetTotal) }
      ]
    };
  }

  if (loyaltyState.granularity === 'year') {
    const values = [0.84, 0.92, 1].map(factor => Math.round(monthlyCurrent * 12 * factor));
    const targetValue = 36000 * targetRatio;
    return {
      labels: ['2024', '2025', '2026'],
      periodLabel: 'Anno · confronto storico',
      current: values,
      previous: null,
      target: values.map(() => targetValue),
      deltas: [
        { label: '2026 vs 2025', value: calculateDelta(values[2], values[1]) },
        { label: '2026 vs obiettivo', value: calculateDelta(values[2], targetValue) }
      ]
    };
  }

  const current = SALES_FACTORS.map((factor, index) =>
    Math.round(monthlyCurrent * factor * (1 + (index % 3) / 100))
  );
  const previous = scaleSeries(current, 0.92, 1);
  const targetValue = 3000 * targetRatio;
  const target = current.map(() => targetValue);
  const currentTotal = current.reduce((sum, value) => sum + value, 0);
  const previousTotal = previous.reduce((sum, value) => sum + value, 0);
  const targetTotal = target.reduce((sum, value) => sum + value, 0);
  return {
    labels: SALES_MONTHS,
    periodLabel: 'Mese · confronto anno precedente',
    current,
    previous,
    target,
    deltas: [
      { label: 'vs anno precedente', value: calculateDelta(currentTotal, previousTotal) },
      { label: 'vs obiettivo', value: calculateDelta(currentTotal, targetTotal) }
    ]
  };
}

function renderVisitInsights(plants) {
  const codes = new Set(plants.map(plant => plant.code));
  const visits = Object.entries(VISIT_HISTORY)
    .filter(([code]) => codes.has(code))
    .flatMap(([code, plantVisits]) =>
      plantVisits.map(visit => ({ ...visit, plant: findPlant(code) }))
    )
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, state.plant === 'Tutti' ? 3 : 1);
  const container = document.getElementById('visitInsights');

  if (!visits.length) {
    container.innerHTML = operationEmpty('Non risultano visite nel perimetro selezionato.');
    return;
  }

  container.innerHTML = visits.map(visit => `
    <article class="visit-insight">
      <header>
        <div>
          <strong>${visit.plant.code} · ${escapeHtml(visit.plant.name)}</strong>
          <span>${formatDate(visit.date)} · ${escapeHtml(visit.user)}</span>
        </div>
        ${badge(visit.result)}
      </header>
      <div class="visit-insight-copy">
        <div>
          <span>Impressioni visita precedente</span>
          <p>${escapeHtml(visit.notes)}</p>
        </div>
        <div>
          <span>Azioni programmate</span>
          <p>${escapeHtml(visit.actions)}</p>
        </div>
      </div>
      <button class="text-button" type="button" data-insight-history="${visit.plant.code}">Apri storico visite</button>
    </article>
  `).join('');
}

function renderCharts(plants) {
  if (typeof window.Chart === 'undefined') {
    document.querySelectorAll('.chart-shell').forEach(shell => {
      shell.innerHTML = '<div class="empty-state"><strong>Grafici non disponibili</strong><span>Verifica la connessione al CDN di Chart.js.</span></div>';
    });
    return;
  }

  destroyCharts();
  Chart.defaults.font.family = getComputedStyle(document.body).fontFamily;
  Chart.defaults.color = themeColor('--muted');
  const accentColor = themeColor('--accent');
  const blueColor = themeColor('--blue');
  const amberColor = themeColor('--amber');
  const surfaceColor = themeColor('--surface');

  const fuelTrend = buildFuelTrend(plants);
  document.getElementById('trendPeriodLabel').textContent = fuelTrend.periodLabel;
  document.getElementById('trendCompare').disabled = false;
  document.getElementById('volumeDeltas').innerHTML = fuelTrend.deltas
    .map(item => deltaChip(item.label, item.value))
    .join('');
  const fuelOptions = baseChartOptions();
  fuelOptions.plugins.tooltip.callbacks = {
    label: context => `${context.dataset.label}: ${integer.format(Math.round(context.parsed.y))} m³`
  };
  fuelOptions.scales.y.ticks.callback = value => `${integer.format(value)} m³`;

  charts.fuel = new Chart(document.getElementById('fuelChart'), {
    type: 'line',
    data: {
      labels: fuelTrend.labels,
      datasets: fuelTrend.series.map((series, index) => ({
        label: series.label,
        data: series.values,
        borderColor: [accentColor, blueColor, amberColor][index],
        backgroundColor: index === 0 ? colorWithAlpha(accentColor, 0.1) : 'transparent',
        borderWidth: index === 0 ? 2.2 : 1.7,
        borderDash: index === 0 ? [] : [5, 4],
        pointRadius: index === 0 ? 2.5 : 1.5,
        pointHoverRadius: 4,
        pointBackgroundColor: surfaceColor,
        pointBorderWidth: 2,
        tension: 0.32,
        fill: index === 0
      }))
    },
    options: fuelOptions
  });

  const oilTrend = buildOilTrend(plants);
  document.getElementById('oilPeriodLabel').textContent = oilTrend.periodLabel;
  document.getElementById('oilUnit').textContent = oilTrend.unit;
  document.getElementById('oilDeltas').innerHTML = oilTrend.deltas
    .map(item => deltaChip(item.label, item.value))
    .join('');
  const oilOptions = baseChartOptions();
  oilOptions.plugins.tooltip.callbacks = {
    label: context => {
      const value = Math.round(context.parsed.y);
      const formatted = oilState.metric === 'revenue'
        ? euro.format(value)
        : oilTrend.unit === 'L'
          ? formatLiters(value)
          : `N° ${integer.format(value)}`;
      return `${context.dataset.label}: ${formatted}`;
    }
  };
  oilOptions.scales.y.ticks.callback = value =>
    oilState.metric === 'revenue' ? compactNumber(value, '€') : compactNumber(value, oilTrend.unit);

  charts.oil = new Chart(document.getElementById('oilChart'), {
    type: 'line',
    data: {
      labels: oilTrend.labels,
      datasets: [
        {
          label: oilTrend.label,
          data: oilTrend.actual,
          borderColor: blueColor,
          backgroundColor: colorWithAlpha(blueColor, 0.09),
          borderWidth: 2.2,
          pointRadius: 2,
          tension: 0.3,
          fill: true
        },
        {
          label: `${oilTrend.label} · anno precedente`,
          data: oilTrend.previous,
          borderColor: accentColor,
          borderWidth: 1.6,
          borderDash: [5, 4],
          pointRadius: 0,
          tension: 0.3
        },
        {
          label: `Obiettivo ${oilTrend.label}`,
          data: oilTrend.target,
          borderColor: amberColor,
          borderWidth: 1.6,
          borderDash: [3, 3],
          pointRadius: 0,
          tension: 0.3
        }
      ]
    },
    options: oilOptions
  });

  const loyaltyTrend = buildLoyaltyTrend(plants);
  document.getElementById('loyaltyPeriodLabel').textContent = loyaltyTrend.periodLabel;
  document.getElementById('loyaltyDeltas').innerHTML = loyaltyTrend.deltas
    .map(item => deltaChip(item.label, item.value))
    .join('');
  const loyaltyOptions = baseChartOptions();
  loyaltyOptions.scales.y.ticks.precision = 0;

  charts.loyalty = new Chart(document.getElementById('loyaltyChart'), {
    type: 'line',
    data: {
      labels: loyaltyTrend.labels,
      datasets: [
        {
          label: 'Periodo corrente',
          data: loyaltyTrend.current,
          borderColor: accentColor,
          backgroundColor: colorWithAlpha(accentColor, 0.1),
          borderWidth: 2.2,
          pointRadius: 2,
          tension: 0.3,
          fill: true
        },
        ...(loyaltyTrend.previous ? [{
          label: 'Periodo precedente',
          data: loyaltyTrend.previous,
          borderColor: blueColor,
          borderWidth: 1.7,
          borderDash: [5, 4],
          pointRadius: 1.5,
          tension: 0.3
        }] : []),
        {
          label: 'Obiettivo',
          data: loyaltyTrend.target,
          borderColor: amberColor,
          borderWidth: 1.7,
          borderDash: [3, 3],
          pointRadius: 0,
          tension: 0
        }
      ]
    },
    options: loyaltyOptions
  });
}

function renderPriorities(plants) {
  const maintenanceCalls = plants.reduce((sum, plant) => sum + plant.maintenanceOpen, 0);
  const lossMakingPlants = plants.filter(plant => plant.operatingResult < 0).length;
  const expiringLeases = plants.filter(plant => plant.lease === 'In scadenza').length;
  const message = `${maintenanceCalls} manutenzioni aperte · ${lossMakingPlants} impianti in perdita · ${expiringLeases} locazioni in scadenza`;

  document.getElementById('priorityMessage').textContent = message;
  document.getElementById('showCriticalPlants').textContent = state.criticalOnly
    ? 'Mostra tutti'
    : 'Mostra criticità';
}

function findPlant(code) {
  return DEMO_PLANTS.find(plant => plant.code === code);
}

function openOperationsModal(kicker, title, content) {
  document.getElementById('operationsKicker').textContent = kicker;
  document.getElementById('operationsTitle').textContent = title;
  document.getElementById('operationsContent').innerHTML = content;
  document.getElementById('operationsModal').showModal();
  refreshIcons();
}

function operationEmpty(message) {
  return `
    <div class="operations-empty">
      <i data-lucide="circle-check" aria-hidden="true"></i>
      <strong>Nessuna voce nel perimetro</strong>
      <span>${escapeHtml(message)}</span>
    </div>
  `;
}

function showPriceOverview(plants) {
  const okCount = plants.filter(plant => plant.price === 'OK').length;
  const koCount = plants.filter(plant => plant.price === 'KO').length;
  const content = plants.length === 0
    ? operationEmpty('Non risultano PV nel perimetro selezionato.')
    : `
      <div class="operations-summary">
        <span><strong>${plants.length} prezzi verificati</strong> nel perimetro.</span>
        <span>${okCount} OK · ${koCount} KO</span>
      </div>
      <div class="operations-table-wrap">
        <table class="operations-table">
          <thead><tr><th>PV</th><th>Area</th><th>Referente ACR</th><th>Stato</th><th>Motivo KO</th><th>Azione</th></tr></thead>
          <tbody>
            ${plants.map(plant => `
              <tr>
                <td><strong>${plant.code} · ${escapeHtml(plant.name)}</strong></td>
                <td>${escapeHtml(plant.area)}</td>
                <td>${escapeHtml(plant.manager)}</td>
                <td>${badge(plant.price)}</td>
                <td>${plant.price === 'KO' ? escapeHtml(plant.priceCorrectionReason || 'Motivo non specificato') : '—'}</td>
                <td><button class="secondary-button compact" type="button" data-select-plant="${plant.code}">Apri PV</button></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;

  openOperationsModal('Controllo prezzi', 'Esito prezzi verificati', content);
}

function showMaintenanceOverview(plants) {
  const rows = plants
    .filter(plant => plant.maintenance !== 'Chiusa')
    .flatMap(plant => plant.maintenanceCalls.map(call => ({ plant, call })));
  const content = rows.length === 0
    ? operationEmpty('Non risultano chiamate manutentive aperte.')
    : `
      <div class="operations-summary">
        <span><strong>${rows.length} chiamate</strong> su ${new Set(rows.map(row => row.plant.code)).size} PV.</span>
        <span>${rows.filter(row => row.call.priority === 'Alta').length} ad alta priorità</span>
      </div>
      <div class="operations-table-wrap">
        <table class="operations-table">
          <thead><tr><th>PV</th><th>Referente ACR</th><th>Chiamata</th><th>Apertura</th><th>Categoria</th><th>Priorità</th><th>Stato</th></tr></thead>
          <tbody>
            ${rows.map(({ plant, call }) => `
              <tr>
                <td><strong>${plant.code} · ${escapeHtml(plant.name)}</strong></td>
                <td>${escapeHtml(plant.manager)}</td>
                <td>${call.id}</td>
                <td>${formatDate(call.opened)}</td>
                <td>${escapeHtml(call.category)}</td>
                <td>${badge(call.priority)}</td>
                <td>${badge(call.status)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;

  openOperationsModal('Manutenzioni', 'PV e chiamate aperte', content);
}

function showLeaseOverview(plants) {
  const rows = plants
    .filter(plant => plant.lease === 'In scadenza')
    .flatMap(plant => plant.leaseItems.map(item => ({ plant, item })));
  const content = rows.length === 0
    ? operationEmpty('Non risultano locazioni in scadenza nel perimetro.')
    : `
      <div class="operations-summary">
        <span><strong>${rows.length} locazioni</strong> richiedono attenzione.</span>
        <span>${rows.filter(row => row.item.contractType === 'Comodato d’uso').length} comodati · scadenze entro 6 mesi</span>
      </div>
      <div class="operations-table-wrap">
        <table class="operations-table">
          <thead><tr><th>PV</th><th>Referente ACR</th><th>Contratto</th><th>Tipologia</th><th>Scadenza</th><th>Stato</th><th>Nota</th></tr></thead>
          <tbody>
            ${rows.map(({ plant, item }) => `
              <tr>
                <td><strong>${plant.code} · ${escapeHtml(plant.name)}</strong></td>
                <td>${escapeHtml(plant.manager)}</td>
                <td>${item.id}</td>
                <td>${escapeHtml(item.contractType)}</td>
                <td>${formatDate(item.expiry)}</td>
                <td>${badge(item.type)}</td>
                <td>${escapeHtml(item.note)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;

  openOperationsModal('Locazioni', 'PV e scadenze contrattuali', content);
}

function showDetail(code) {
  const plant = findPlant(code);
  if (!plant) return;

  const history = VISIT_HISTORY[code] || [];
  document.getElementById('detailTitle').textContent = `${plant.code} · ${plant.name}`;
  document.getElementById('detailContent').innerHTML = `
    <section class="detail-hero">
      <div class="detail-identity">
        <span class="plant-avatar">${plant.code.slice(-2)}</span>
        <div>
          <strong>${escapeHtml(plant.name)}</strong>
          <span>${escapeHtml(plant.address)} · ${plant.province}</span>
          <span>${plant.active ? 'Impianto attivo' : 'Impianto temporaneamente inattivo'} · Canale ${plant.channel}</span>
        </div>
      </div>
      <div class="detail-actions">
        <button class="secondary-button" type="button" data-detail-action="history" data-code="${plant.code}">
          <i data-lucide="history" aria-hidden="true"></i>Storico
        </button>
        <button class="primary-button" type="button" data-detail-action="visit" data-code="${plant.code}">
          <i data-lucide="clipboard-plus" aria-hidden="true"></i>Nuova visita
        </button>
      </div>
    </section>

    <section class="detail-kpis" aria-label="KPI singolo impianto">
      <div class="detail-kpi"><span>Volumi mese</span><strong>${formatVolume(plant.sales)}</strong></div>
      <div class="detail-kpi"><span>Prezzo</span><strong>${badge(plant.price)}</strong></div>
      <div class="detail-kpi"><span>Manutenzioni aperte</span><strong>${plant.maintenanceOpen} · ${badge(plant.maintenance)}</strong></div>
      <div class="detail-kpi"><span>Locazione</span><strong>${badge(plant.lease)}</strong></div>
      <div class="detail-kpi"><span>Extra · Olio</span><strong>${formatLiters(plant.oilLiters)} · ${euro.format(plant.oil)}</strong></div>
      <div class="detail-kpi"><span>Extra · AdBlue</span><strong>${formatLiters(plant.adblueLiters)} · ${euro.format(plant.adblueRevenue)}</strong></div>
      <div class="detail-kpi"><span>Extra · Promo</span><strong>N° ${integer.format(plant.promoUnits)} · ${euro.format(plant.promoRevenue)}</strong></div>
      <div class="detail-kpi"><span>Risultato operativo</span><strong class="${plant.operatingResult < 0 ? 'negative-value' : ''}">${euro.format(plant.operatingResult)}</strong></div>
      <div class="detail-kpi"><span>Loyalty mese</span><strong>${integer.format(plant.loyalty)}</strong></div>
      <div class="detail-kpi"><span>Ultima visita</span><strong>${formatDate(plant.lastVisit)}</strong></div>
    </section>

    <section class="detail-section">
      <h3>Anagrafica demo</h3>
      <div class="profile-grid">
        <div class="profile-item"><span>Area / Provincia</span><strong>${escapeHtml(plant.area)} · ${plant.province}</strong></div>
        <div class="profile-item"><span>Referente ACR</span><strong>${escapeHtml(plant.manager)}</strong></div>
        <div class="profile-item"><span>Contatto demo</span><strong>${plant.phone}</strong></div>
        <div class="profile-item"><span>Canale gestione</span><strong>${plant.channel}</strong></div>
        <div class="profile-item"><span>Tipologia contratto</span><strong>${escapeHtml(plant.leaseItems[0].contractType)}</strong></div>
        <div class="profile-item"><span>Scadenza locazione</span><strong>${formatDate(plant.leaseExpiry)}</strong></div>
        <div class="profile-item"><span>Indirizzo</span><strong>${escapeHtml(plant.address)}</strong></div>
      </div>
    </section>

    <section class="detail-section">
      <h3>Ultime visite</h3>
      <div class="detail-history">
        ${history.slice(0, 3).map(visit => `
          <div class="mini-history-row">
            <strong>${formatDate(visit.date)}</strong>
            <span>${badge(visit.result)}</span>
            <span>${escapeHtml(visit.notes)}</span>
          </div>
        `).join('')}
      </div>
    </section>
  `;

  document.getElementById('detailModal').showModal();
  refreshIcons();
}

function showHistory(code) {
  const plant = findPlant(code);
  if (!plant) return;

  const history = VISIT_HISTORY[code] || [];
  document.getElementById('historyTitle').textContent = `Storico visite · ${plant.name}`;
  document.getElementById('historyContent').innerHTML = `
    <div class="history-list">
      ${history.map((visit, visitIndex) => `
        <article class="history-card">
          <div class="history-date">${formatDate(visit.date)}</div>
          <div class="history-content">
            <div class="history-topline">
              ${badge(visit.result)}
              <span class="history-user">${escapeHtml(visit.user)}</span>
            </div>
            <p>${escapeHtml(visit.notes)}</p>
            <div class="history-actions"><strong>Azioni concordate:</strong> ${escapeHtml(visit.actions)}</div>
            ${(visit.photos || []).length ? `
              <div class="history-photo-grid">
                ${visit.photos.map((photo, photoIndex) => `
                  <button class="history-photo-button" type="button" data-photo-view data-code="${code}" data-visit-index="${visitIndex}" data-photo-index="${photoIndex}" aria-label="Apri ${escapeHtml(photo.name)}" title="Visualizza foto">
                    <img src="${photo.dataUrl}" alt="${escapeHtml(photo.name)}">
                  </button>
                `).join('')}
              </div>
            ` : ''}
          </div>
        </article>
      `).join('')}
    </div>
  `;

  document.getElementById('detailModal').close();
  document.getElementById('historyModal').showModal();
}

function localIsoDate() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function renderPhotoPreviews() {
  document.getElementById('photoPreview').innerHTML = pendingVisitPhotos.map((photo, index) => `
    <div class="photo-preview-card">
      <img src="${photo.dataUrl}" alt="${escapeHtml(photo.name)}">
      <button class="photo-remove" type="button" data-photo-remove="${index}" aria-label="Rimuovi ${escapeHtml(photo.name)}" title="Rimuovi foto">
        <i data-lucide="x" aria-hidden="true"></i>
      </button>
    </div>
  `).join('');
  refreshIcons();
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

async function handleVisitPhotos(event) {
  const selectedFiles = Array.from(event.target.files || []);
  const availableSlots = Math.max(0, 4 - pendingVisitPhotos.length);
  const accepted = selectedFiles
    .filter(file => file.type.startsWith('image/') && file.size <= 3 * 1024 * 1024)
    .slice(0, availableSlots);

  for (const file of accepted) {
    try {
      pendingVisitPhotos.push({
        name: file.name,
        dataUrl: await fileToDataUrl(file)
      });
    } catch {
      showToast(`Impossibile leggere ${file.name}`);
    }
  }

  event.target.value = '';
  renderPhotoPreviews();

  if (accepted.length < selectedFiles.length) {
    showToast('Alcune foto sono state escluse: massimo 4 immagini da 3 MB');
  }
}

function openVisitPhoto(photo) {
  if (!photo) return;
  document.getElementById('photoTitle').textContent = photo.name || 'Foto visita';
  document.getElementById('photoViewerImage').src = photo.dataUrl;
  document.getElementById('photoViewerImage').alt = photo.name || 'Foto allegata alla scheda visita';
  document.getElementById('photoModal').showModal();
}

function showVisit(code) {
  const plant = findPlant(code);
  if (!plant) return;

  const form = document.getElementById('visitForm');
  form.reset();
  pendingVisitPhotos = [];
  renderPhotoPreviews();
  document.getElementById('visitPlantCode').value = plant.code;
  document.getElementById('visitPlant').textContent = `${plant.code} · ${plant.name}`;
  document.getElementById('visitDate').value = localIsoDate();
  document.getElementById('detailModal').close();
  document.getElementById('historyModal').close();
  document.getElementById('operationsModal').close();
  document.getElementById('visitModal').showModal();
}

function showMaintenanceCall(code) {
  const plant = findPlant(code);
  if (!plant) return;

  const form = document.getElementById('maintenanceCallForm');
  form.reset();
  document.getElementById('maintenanceCallPlantCode').value = plant.code;
  document.getElementById('maintenanceCallPlant').textContent =
    `${plant.code} · ${plant.name} · ACR ${plant.manager}`;
  document.getElementById('maintenanceSubject').value = `${plant.code} · `;
  document.getElementById('maintenanceCallModal').showModal();
}

function saveMaintenanceCall(event) {
  event.preventDefault();

  const code = document.getElementById('maintenanceCallPlantCode').value;
  const plant = findPlant(code);
  if (!plant) return;

  const priority = document.getElementById('maintenancePriority').value;
  const call = {
    id: `CH-${plant.code.slice(2)}-${String(plant.maintenanceCalls.length + 1).padStart(2, '0')}`,
    opened: localIsoDate(),
    category: document.getElementById('maintenanceCategory').value,
    priority,
    status: 'Assegnata',
    subject: document.getElementById('maintenanceSubject').value.trim(),
    description: document.getElementById('maintenanceDescription').value.trim(),
    emailTo: 'manutenzione@demo.local'
  };

  plant.maintenanceCalls.unshift(call);
  plant.maintenanceOpen += 1;
  plant.maintenance = priority === 'Alta' ? 'Critica' : 'Aperta';

  document.getElementById('maintenanceCallModal').close();
  render();
  if (!document.getElementById('workbenchView').hidden) renderWorkbench();
  showToast(`Chiamata ${call.id} registrata · email demo inviata a manutenzione`);
}

function saveVisit(event) {
  event.preventDefault();

  const code = document.getElementById('visitPlantCode').value;
  const plant = findPlant(code);
  if (!plant) return;

  const formData = new FormData(event.currentTarget);
  const date = document.getElementById('visitDate').value;
  const result = document.getElementById('visitResult').value;
  const notes = document.getElementById('visitNotes').value.trim();
  const actions = document.getElementById('visitActions').value.trim();

  const newVisit = {
    date,
    user: 'Utente Corrente · Demo',
    result,
    notes,
    actions,
    checklist: {
      commercial: formData.getAll('commercial'),
      safety: formData.getAll('safety')
    },
    photos: pendingVisitPhotos.map(photo => ({ ...photo }))
  };

  VISIT_HISTORY[code].unshift(newVisit);
  if (date > plant.lastVisit) {
    plant.lastVisit = date;
  }

  document.getElementById('visitModal').close();
  render();
  if (!document.getElementById('workbenchView').hidden) renderWorkbench();
  showToast(`Scheda visita salvata in memoria per ${plant.name}`);
}

function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2800);
}

function initMapFilter() {
  replaceSelectOptions(
    'mapAreaFilter',
    [
      { value: 'Tutte', label: 'Tutte le aree' },
      ...uniqueSorted(DEMO_PLANTS.map(plant => plant.area))
        .map(value => ({ value, label: value }))
    ],
    'Tutte'
  );
}

function initWorkbenchFilter() {
  replaceSelectOptions(
    'workbenchPlantFilter',
    DEMO_PLANTS
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name, 'it'))
      .map(plant => ({
        value: plant.code,
        label: `${plant.code} · ${plant.name}`
      })),
    DEMO_PLANTS[0].code
  );
}

function markerColor(plant) {
  if (!plant.active) return '#66727f';
  if (isCriticalPlant(plant)) return '#b62f2f';
  return '#087e70';
}

function renderMapMarkers() {
  if (!plantsMap || !plantMarkersLayer) return;

  plantMarkersLayer.clearLayers();
  const selectedArea = document.getElementById('mapAreaFilter').value;
  const plants = selectedArea === 'Tutte'
    ? DEMO_PLANTS
    : DEMO_PLANTS.filter(plant => plant.area === selectedArea);

  plants.forEach(plant => {
    const marker = L.circleMarker(plant.coordinates, {
      radius: 8,
      color: '#ffffff',
      weight: 2,
      fillColor: markerColor(plant),
      fillOpacity: 0.95
    });
    marker.bindPopup(`
      <div class="map-popup">
        <strong>${plant.code} · ${escapeHtml(plant.name)}</strong>
        <span>${escapeHtml(plant.area)} · ${plant.province}</span>
        <span>ACR ${escapeHtml(plant.manager)}</span>
        <button type="button" data-map-code="${plant.code}">Apri dettaglio</button>
      </div>
    `);
    marker.addTo(plantMarkersLayer);
  });

  if (plants.length) {
    plantsMap.fitBounds(plants.map(plant => plant.coordinates), {
      padding: [24, 24],
      maxZoom: selectedArea === 'Tutte' ? 6 : 8
    });
  }
}

function ensureMap() {
  if (plantsMap) {
    setTimeout(() => plantsMap.invalidateSize(), 80);
    return;
  }

  if (!window.L) {
    document.getElementById('plantsMap').innerHTML =
      '<div class="operations-empty"><strong>Mappa non disponibile</strong><span>Verifica la connessione al CDN Leaflet.</span></div>';
    return;
  }

  plantsMap = L.map('plantsMap', { zoomControl: true }).setView([42.2, 12.4], 5);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '&copy; OpenStreetMap'
  }).addTo(plantsMap);
  plantMarkersLayer = L.layerGroup().addTo(plantsMap);
  renderMapMarkers();
}

function workbenchTable(headers, rows) {
  return `
    <div class="operations-table-wrap">
      <table class="operations-table">
        <thead><tr>${headers.map(header => `<th>${header}</th>`).join('')}</tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  `;
}

function renderWorkbench() {
  const code = document.getElementById('workbenchPlantFilter').value;
  const plant = findPlant(code);
  if (!plant) return;

  const content = document.getElementById('workbenchContent');
  const titles = {
    visits: 'Visite impianto',
    maintenance: 'Manutenzioni impianto',
    leases: 'Locazioni e comodati',
    prices: 'Verifica prezzo'
  };
  document.getElementById('workbenchTitle').textContent = titles[currentWorkbench];

  if (currentWorkbench === 'visits') {
    const history = VISIT_HISTORY[code] || [];
    content.innerHTML = `
      <div class="workbench-header">
        <div><strong>${plant.code} · ${escapeHtml(plant.name)}</strong><span>${history.length} schede nello storico</span></div>
        <button class="primary-button" type="button" data-workbench-action="visit"><i data-lucide="clipboard-plus"></i>Nuova visita</button>
      </div>
      ${workbenchTable(
        ['Data', 'Utente', 'Esito', 'Note', 'Foto'],
        history.map(visit => `
          <tr>
            <td><strong>${formatDate(visit.date)}</strong></td>
            <td>${escapeHtml(visit.user)}</td>
            <td>${badge(visit.result)}</td>
            <td>${escapeHtml(visit.notes)}</td>
            <td>${(visit.photos || []).length}</td>
          </tr>
        `).join('')
      )}
    `;
  }

  if (currentWorkbench === 'maintenance') {
    content.innerHTML = `
      <div class="workbench-header">
        <div><strong>${plant.code} · ${escapeHtml(plant.name)}</strong><span>${plant.maintenanceCalls.length} chiamate aperte</span></div>
        <button class="primary-button" type="button" data-workbench-action="maintenance"><i data-lucide="wrench"></i>Apri chiamata</button>
      </div>
      ${workbenchTable(
        ['Chiamata', 'Apertura', 'Categoria', 'Priorità', 'Stato'],
        plant.maintenanceCalls.map(call => `
          <tr>
            <td><strong>${call.id}</strong></td>
            <td>${formatDate(call.opened)}</td>
            <td>${escapeHtml(call.category)}</td>
            <td>${badge(call.priority)}</td>
            <td>${badge(call.status)}</td>
          </tr>
        `).join('')
      )}
    `;
  }

  if (currentWorkbench === 'leases') {
    content.innerHTML = `
      <div class="workbench-header">
        <div><strong>${plant.code} · ${escapeHtml(plant.name)}</strong><span>Situazione contrattuale del PV</span></div>
      </div>
      ${workbenchTable(
        ['Contratto', 'Tipologia', 'Scadenza', 'Stato', 'Proprietà / locatore', 'Nota'],
        plant.leaseItems.map(item => `
          <tr>
            <td><strong>${item.id}</strong></td>
            <td>${escapeHtml(item.contractType)}</td>
            <td>${formatDate(item.expiry)}</td>
            <td>${badge(item.type)}</td>
            <td>${escapeHtml(item.owner)}</td>
            <td>${escapeHtml(item.note)}</td>
          </tr>
        `).join('')
      )}
    `;
  }

  if (currentWorkbench === 'prices') {
    content.innerHTML = `
      <div class="workbench-header">
        <div><strong>${plant.code} · ${escapeHtml(plant.name)}</strong><span>Esito verifica all'arrivo</span></div>
        <span>${badge(plant.price)}</span>
      </div>
      <div class="workbench-price-actions">
        <button class="status-button ok-button" type="button" data-workbench-price="OK"><i data-lucide="check"></i>Prezzo corretto</button>
        <button class="status-button ko-button" type="button" data-workbench-price="KO"><i data-lucide="x"></i>Da correggere</button>
      </div>
      ${priceObservatoryMarkup(plant)}
      ${plant.price === 'KO' ? `
        <div class="price-reason-summary">
          <span>Motivo registrato</span>
          <strong>${escapeHtml(plant.priceCorrectionReason || 'Motivo non specificato')}</strong>
        </div>
      ` : ''}
    `;
  }

  refreshIcons();
}

function initSalesFilters() {
  renderSalesMultiFilters();
  syncSalesPeriodControls();
}

function getAvailableSalesPlants() {
  return DEMO_PLANTS.filter(plant =>
    !salesState.areas.length || salesState.areas.includes(plant.area)
  );
}

function salesMultiSummary(values, singularLabel, pluralLabel, allLabel) {
  if (!values.length) return allLabel;
  if (values.length === 1) return singularLabel(values[0]);
  return `${values.length} ${pluralLabel}`;
}

function renderSalesMultiFilters() {
  const areas = uniqueSorted(DEMO_PLANTS.map(plant => plant.area));
  const availablePlants = getAvailableSalesPlants()
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name, 'it'));
  const availableCodes = new Set(availablePlants.map(plant => plant.code));
  salesState.plants = salesState.plants.filter(code => availableCodes.has(code));

  document.getElementById('salesAreaSummary').textContent = salesMultiSummary(
    salesState.areas,
    value => value,
    'aree selezionate',
    'Tutte le aree'
  );
  document.getElementById('salesPlantSummary').textContent = salesMultiSummary(
    salesState.plants,
    code => {
      const plant = findPlant(code);
      return plant ? `${plant.code} · ${plant.name}` : code;
    },
    'impianti selezionati',
    'Tutti gli impianti'
  );

  document.getElementById('salesAreaOptions').innerHTML = `
    <label class="multi-filter-option all-option">
      <input type="checkbox" data-sales-area-all ${salesState.areas.length ? '' : 'checked'}>
      <span>Tutte le aree</span>
    </label>
    ${areas.map(area => `
      <label class="multi-filter-option">
        <input type="checkbox" value="${escapeHtml(area)}" data-sales-area-option ${salesState.areas.includes(area) ? 'checked' : ''}>
        <span>${escapeHtml(area)}</span>
      </label>
    `).join('')}
  `;

  document.getElementById('salesPlantOptions').innerHTML = `
    <label class="multi-filter-option all-option">
      <input type="checkbox" data-sales-plant-all ${salesState.plants.length ? '' : 'checked'}>
      <span>Tutti gli impianti delle aree selezionate</span>
    </label>
    ${availablePlants.map(plant => `
      <label class="multi-filter-option">
        <input type="checkbox" value="${plant.code}" data-sales-plant-option ${salesState.plants.includes(plant.code) ? 'checked' : ''}>
        <span><strong>${plant.code} · ${escapeHtml(plant.name)}</strong><small>ACR ${escapeHtml(plant.manager)}</small></span>
      </label>
    `).join('')}
  `;
}

function getSalesBasePlants() {
  return DEMO_PLANTS.filter(plant =>
    (!salesState.areas.length || salesState.areas.includes(plant.area))
    && (!salesState.plants.length || salesState.plants.includes(plant.code))
  );
}

function getSalesPlants(alertMetrics) {
  return getSalesBasePlants().filter(plant =>
    (!salesState.volumeLossOnly || alertMetrics.volumeLossCodes.has(plant.code))
    && (!salesState.gapOnly || alertMetrics.gapCodes.has(plant.code))
  );
}

function parseSalesDate(value) {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function toSalesIsoDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getSalesRange(yearOffset = 0) {
  const shiftYear = value => {
    const date = parseSalesDate(value);
    return new Date(date.getFullYear() - yearOffset, date.getMonth(), date.getDate());
  };
  return {
    start: shiftYear(salesState.dateFrom),
    end: shiftYear(salesState.dateTo)
  };
}

function salesRangeShape() {
  const { start, end } = getSalesRange();
  if (toSalesIsoDate(start) === toSalesIsoDate(end)) return 'day';
  if (start.getFullYear() === end.getFullYear() && start.getMonth() === end.getMonth()) return 'month';
  return 'range';
}

function syncSalesPeriodControls() {
  document.getElementById('salesDateFrom').value = salesState.dateFrom;
  document.getElementById('salesDateTo').value = salesState.dateTo;
  document.querySelectorAll('[data-sales-period-mode]').forEach(button => {
    button.classList.toggle('is-active', button.dataset.salesPeriodMode === salesState.periodMode);
  });
}

function applySalesPeriodPreset(mode) {
  const end = parseSalesDate(salesState.dateTo);
  let start = new Date(end);

  if (mode === 'month') {
    start = new Date(end.getFullYear(), end.getMonth(), 1);
  } else if (mode === 'ytd') {
    start = new Date(end.getFullYear(), 0, 1);
  }

  salesState.dateFrom = toSalesIsoDate(start);
  salesState.periodMode = mode;
  syncSalesPeriodControls();
}

function salesDailyWeights(year, month) {
  const dayCount = new Date(year, month, 0).getDate();
  return Array.from({ length: dayCount }, (_, index) => {
    const day = index + 1;
    const weekendFactor = day % 7 === 0 || day % 7 === 6 ? 0.78 : 1;
    return weekendFactor * (0.92 + ((day * 7) % 9) / 50);
  });
}

function selectedSalesPeriodItems(yearOffset = 0) {
  const { start, end } = getSalesRange(yearOffset);
  const cursor = new Date(start.getFullYear(), start.getMonth(), 1);
  const items = [];

  while (cursor <= end) {
    const year = cursor.getFullYear();
    const month = cursor.getMonth() + 1;
    const weights = salesDailyWeights(year, month);
    const firstDay = year === start.getFullYear() && month === start.getMonth() + 1
      ? start.getDate()
      : 1;
    const lastDay = year === end.getFullYear() && month === end.getMonth() + 1
      ? end.getDate()
      : weights.length;
    const totalWeight = weights.reduce((sum, value) => sum + value, 0);
    const selectedWeight = weights
      .slice(firstDay - 1, Math.min(lastDay, weights.length))
      .reduce((sum, value) => sum + value, 0);

    items.push({
      key: `${year}-${String(month).padStart(2, '0')}`,
      factor: selectedWeight / totalWeight
    });
    cursor.setMonth(cursor.getMonth() + 1);
  }

  return items;
}

function salesComparisonOffsets() {
  if (salesState.comparison === '0') return [];
  if (salesState.comparison === '1') return [1];
  return [1, 2];
}

function salesPeriodLabel(yearOffset = 0) {
  const { start, end } = getSalesRange(yearOffset);
  const startMonth = SALES_MONTH_NAMES[start.getMonth()];
  const endMonth = SALES_MONTH_NAMES[end.getMonth()];
  const sameYear = start.getFullYear() === end.getFullYear();
  const sameMonth = sameYear && start.getMonth() === end.getMonth();
  const sameDay = sameMonth && start.getDate() === end.getDate();

  if (sameDay) return `${String(end.getDate()).padStart(2, '0')} ${endMonth} ${end.getFullYear()}`;
  if (start.getMonth() === 0 && start.getDate() === 1 && sameYear) {
    return `YTD ${end.getFullYear()} · 1 gen–${end.getDate()} ${endMonth}`;
  }
  if (sameMonth) return `${start.getDate()}–${end.getDate()} ${endMonth} ${end.getFullYear()}`;
  if (sameYear) {
    return `${start.getDate()} ${startMonth}–${end.getDate()} ${endMonth} ${end.getFullYear()}`;
  }
  return `${start.getDate()} ${startMonth} ${start.getFullYear()}–${end.getDate()} ${endMonth} ${end.getFullYear()}`;
}

function emptySalesRecord(plant = null) {
  return {
    plant,
    volumeLiters: 0,
    sellInLiters: 0,
    transactions: 0,
    serviceLiters: { self: 0, served: 0 },
    productLiters: { benzina: 0, gasolio: 0, gpl: 0 },
    productSellIn: { benzina: 0, gasolio: 0, gpl: 0 },
    paymentTransactions: { cash: 0, bankCards: 0, fuelCards: 0, digital: 0 },
    productService: {
      benzina: { self: 0, served: 0 },
      gasolio: { self: 0, served: 0 },
      gpl: { self: 0, served: 0 }
    }
  };
}

function computePlantSales(plant, periodItems) {
  const record = emptySalesRecord(plant);
  const products = salesState.product === 'all'
    ? Object.keys(SALES_PRODUCTS)
    : [salesState.product];
  const services = salesState.service === 'all'
    ? Object.keys(SALES_SERVICES)
    : [salesState.service];
  const payments = salesState.payment === 'all'
    ? Object.keys(SALES_PAYMENTS)
    : [salesState.payment];

  periodItems.forEach(item => {
    const monthKey = typeof item === 'string' ? item : item.key;
    const periodFactor = typeof item === 'string' ? 1 : item.factor;
    const monthNumber = Number(monthKey.slice(5));
    const year = Number(monthKey.slice(0, 4));
    const monthlyVolume = (plant.salesHistory[monthKey] || 0) * periodFactor;
    const plantSeed = Number(plant.code.replace(/\D/g, '')) || 1;
    const sellInFactor = 1
      + (((plantSeed + monthNumber) % 7) - 3) * 0.012
      + (year - 2026) * 0.003;
    const seasonalSelfShare = Math.min(
      0.84,
      Math.max(
        0.48,
        plant.salesProfile.selfShare
          + (((monthNumber - 1) % 4) - 1.5) * 0.008
          + (year - 2026) * 0.004
      )
    );
    const serviceShares = {
      self: seasonalSelfShare,
      served: 1 - seasonalSelfShare
    };

    products.forEach(product => {
      const productVolume = monthlyVolume * plant.salesProfile.productShares[product];

      services.forEach(service => {
        const serviceVolume = productVolume * serviceShares[service];

        payments.forEach(payment => {
          const liters = serviceVolume * plant.salesProfile.paymentShares[payment];
          const averageLiters = plant.salesProfile.averageLiters[service];
          const transactions = liters / averageLiters;

          record.volumeLiters += liters;
          record.sellInLiters += liters * sellInFactor;
          record.transactions += transactions;
          record.serviceLiters[service] += liters;
          record.productLiters[product] += liters;
          record.productSellIn[product] += liters * sellInFactor;
          record.paymentTransactions[payment] += transactions;
          record.productService[product][service] += liters;
        });
      });
    });
  });

  return record;
}

function aggregateSalesRecords(records) {
  const total = emptySalesRecord();
  records.forEach(record => {
    total.volumeLiters += record.volumeLiters;
    total.sellInLiters += record.sellInLiters;
    total.transactions += record.transactions;
    Object.keys(SALES_SERVICES).forEach(key => {
      total.serviceLiters[key] += record.serviceLiters[key];
    });
    Object.keys(SALES_PRODUCTS).forEach(product => {
      total.productLiters[product] += record.productLiters[product];
      total.productSellIn[product] += record.productSellIn[product];
      Object.keys(SALES_SERVICES).forEach(service => {
        total.productService[product][service] += record.productService[product][service];
      });
    });
    Object.keys(SALES_PAYMENTS).forEach(key => {
      total.paymentTransactions[key] += record.paymentTransactions[key];
    });
  });
  return total;
}

function salesPercent(value, total) {
  return total ? (value / total) * 100 : 0;
}

function topPayment(record) {
  return Object.entries(record.paymentTransactions)
    .sort((a, b) => b[1] - a[1])[0]?.[0] || 'cash';
}

function sellInGapPercent(record) {
  return record.volumeLiters
    ? ((record.sellInLiters - record.volumeLiters) / record.volumeLiters) * 100
    : 0;
}

function selectedSalesPriceProduct() {
  return salesState.product === 'all' ? 'gasolio' : salesState.product;
}

function demoCompetitorPrices(plant, product) {
  const seed = Number(plant.code.replace(/\D/g, '')) || 1;
  const applied = plant.systemPrices[product];
  return [
    { name: 'Competitor A', price: applied + 0.006 + (seed % 4) * 0.003 },
    { name: 'Competitor B', price: applied - 0.009 + (seed % 3) * 0.002 }
  ];
}

function salesKpiTrend(
  currentValue,
  previousValue,
  percentagePoints = false,
  prefix = 'Trend',
  suffix = 'vs periodo -1'
) {
  if (previousValue === null || previousValue === undefined) {
    return { text: `${prefix} non attivo`, className: '' };
  }
  const rawValue = percentagePoints
    ? currentValue - previousValue
    : calculateDelta(currentValue, previousValue);
  const value = Math.abs(rawValue) < 0.05 ? 0 : rawValue;
  const formatted = percentagePoints
    ? `${value > 0 ? '+' : ''}${value.toLocaleString('it-IT', { maximumFractionDigits: 1 })} p.p.`
    : formatDelta(value);
  return {
    text: `${prefix} ${formatted} ${suffix}`,
    className: value > 0 ? 'positive-value' : value < 0 ? 'negative-value' : ''
  };
}

function renderSalesKpis(records, periodRecords) {
  const total = aggregateSalesRecords(records);
  const previous = periodRecords[1] ? aggregateSalesRecords(periodRecords[1]) : null;
  const selfShare = salesPercent(total.serviceLiters.self, total.volumeLiters);
  const servedShare = salesPercent(total.serviceLiters.served, total.volumeLiters);
  const previousSelfShare = previous
    ? salesPercent(previous.serviceLiters.self, previous.volumeLiters)
    : null;
  const previousServedShare = previous
    ? salesPercent(previous.serviceLiters.served, previous.volumeLiters)
    : null;
  const gapPercent = sellInGapPercent(total);
  const previousGapPercent = previous ? sellInGapPercent(previous) : null;
  const criticalGapCount = records.filter(record =>
    Math.abs(sellInGapPercent(record)) > SALES_GAP_THRESHOLD
  ).length;
  const selectedPlant = salesState.plants.length === 1 ? findPlant(salesState.plants[0]) : null;
  const kpis = [
    { label: 'Volumi venduti', value: formatVolume(total.volumeLiters), meta: formatLiters(total.volumeLiters), trend: salesKpiTrend(total.volumeLiters, previous?.volumeLiters), icon: 'gauge' },
    { label: 'Sell-in', value: formatVolume(total.sellInLiters), meta: `${formatLiters(total.sellInLiters)} introdotti`, trend: salesKpiTrend(total.sellInLiters, previous?.sellInLiters), icon: 'package-plus', tone: 'info' },
    { label: 'Quota Self', value: `${selfShare.toLocaleString('it-IT', { maximumFractionDigits: 1 })}%`, meta: formatVolume(total.serviceLiters.self), trend: salesKpiTrend(selfShare, previousSelfShare, true), icon: 'scan-line' },
    { label: 'Quota Servito', value: `${servedShare.toLocaleString('it-IT', { maximumFractionDigits: 1 })}%`, meta: formatVolume(total.serviceLiters.served), trend: salesKpiTrend(servedShare, previousServedShare, true), icon: 'hand-coins', tone: 'warning' },
    {
      label: 'Transazioni',
      value: integer.format(Math.round(total.transactions)),
      meta: 'periodo selezionato · dati demo',
      icon: 'receipt-text',
      wide: !selectedPlant
    },
    {
      label: 'Delta Sell-in / Sell-out',
      value: formatDelta(gapPercent),
      meta: `${formatVolume(Math.abs(total.sellInLiters - total.volumeLiters))} di scostamento · ${criticalGapCount} PV oltre ±${SALES_GAP_THRESHOLD.toLocaleString('it-IT')}%`,
      trend: salesKpiTrend(gapPercent, previousGapPercent, true, 'Andamento anno', 'vs anno precedente'),
      icon: criticalGapCount ? 'triangle-alert' : 'scale',
      tone: criticalGapCount ? 'warning' : '',
      wide: !selectedPlant
    }
  ];

  if (selectedPlant) {
    const product = selectedSalesPriceProduct();
    const competitors = demoCompetitorPrices(selectedPlant, product);
    kpis.push(
      {
        label: `Prezzo applicato · ${SALES_PRODUCTS[product]}`,
        value: `€ ${fuelPrice.format(selectedPlant.systemPrices[product])}/L`,
        meta: `${selectedPlant.code} · prezzo vendita cockpit`,
        icon: 'badge-euro',
        tone: 'info'
      },
      {
        label: `Competitor principali · ${SALES_PRODUCTS[product]}`,
        valueMarkup: `
          <div class="sales-competitor-prices">
            ${competitors.map(item => `
              <span><small>${item.name}</small><strong>€ ${fuelPrice.format(item.price)}/L</strong></span>
            `).join('')}
          </div>
        `,
        meta: 'prezzi vendita demo',
        icon: 'store'
      }
    );
  }

  document.getElementById('salesKpiGrid').innerHTML = kpis.map(kpi => `
    <article class="sales-kpi ${kpi.tone || ''} ${kpi.wide ? 'wide' : ''}">
      <div class="sales-kpi-heading">
        <span>${escapeHtml(kpi.label)}</span>
        <i data-lucide="${kpi.icon}" aria-hidden="true"></i>
      </div>
      ${kpi.valueMarkup || `<strong>${kpi.value}</strong>`}
      <small>${escapeHtml(kpi.meta)}</small>
      ${kpi.trend ? `<span class="sales-kpi-trend ${kpi.trend.className}">${escapeHtml(kpi.trend.text)}</span>` : ''}
    </article>
  `).join('');
}

function buildHourlySeries(total) {
  const rawWeights = [2, 4, 7, 8, 8, 7, 6, 6, 7, 8, 9, 8, 7, 6, 5, 3, 2];
  const sum = rawWeights.reduce((totalWeight, value) => totalWeight + value, 0);
  return rawWeights.map(value => total * value / sum);
}

function salesTrend(records, plants, periodItems, pointCountOverride = null) {
  const shape = salesRangeShape();
  if (shape === 'day') {
    const total = aggregateSalesRecords(records);
    return {
      labels: Array.from({ length: 17 }, (_, index) => `${String(index + 6).padStart(2, '0')}:00`),
      self: buildHourlySeries(total.serviceLiters.self / 1000),
      served: buildHourlySeries(total.serviceLiters.served / 1000)
    };
  }

  if (shape === 'month') {
    const total = aggregateSalesRecords(records);
    const { start, end } = getSalesRange();
    const dayCount = pointCountOverride || (end.getDate() - start.getDate() + 1);
    return {
      labels: Array.from({ length: dayCount }, (_, index) => String(start.getDate() + index)),
      self: buildDailySeries(total.serviceLiters.self / 1000, dayCount),
      served: buildDailySeries(total.serviceLiters.served / 1000, dayCount)
    };
  }

  const monthlyRecords = periodItems.map(item =>
    aggregateSalesRecords(plants.map(plant => computePlantSales(plant, [item])))
  );
  return {
    labels: periodItems.map(item => SALES_MONTH_NAMES[Number(item.key.slice(5)) - 1]),
    self: monthlyRecords.map(record => record.serviceLiters.self / 1000),
    served: monthlyRecords.map(record => record.serviceLiters.served / 1000)
  };
}

function salesDoughnutOptions() {
  const isDark = document.documentElement.dataset.theme === 'dark';
  return {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '68%',
    animation: { duration: 260 },
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          boxWidth: 10,
          boxHeight: 10,
          usePointStyle: true,
          padding: 14,
          font: { size: 10 }
        }
      },
      tooltip: {
        backgroundColor: isDark ? '#f3f6f8' : '#101820',
        titleColor: isDark ? '#101820' : '#ffffff',
        bodyColor: isDark ? '#101820' : '#ffffff',
        padding: 10,
        cornerRadius: 5
      }
    }
  };
}

function renderSalesBreakdown(id, values, labels, colors, total, formatter) {
  document.getElementById(id).innerHTML = values.map((value, index) => `
    <span class="sales-breakdown-item">
      <i style="--item-color:${colors[index]}"></i>
      <span>${escapeHtml(labels[index])}</span>
      <strong>${salesPercent(value, total).toLocaleString('it-IT', { maximumFractionDigits: 1 })}% · ${formatter(value)}</strong>
    </span>
  `).join('');
}

function destroySalesCharts() {
  Object.keys(charts)
    .filter(key => key.startsWith('sales'))
    .forEach(key => {
      charts[key].destroy();
      delete charts[key];
    });
}

function renderSalesCharts(periodRecords, plants, periodItems) {
  if (typeof window.Chart === 'undefined') return;
  destroySalesCharts();

  const records = periodRecords[0];
  const total = aggregateSalesRecords(records);
  const offsets = [0, ...salesComparisonOffsets()];
  const currentTrend = salesTrend(records, plants, periodItems[0]);
  const trends = Object.fromEntries(offsets.map(offset => [
    offset,
    salesTrend(
      periodRecords[offset],
      plants,
      periodItems[offset],
      currentTrend.labels.length
    )
  ]));
  const selectedServices = salesState.service === 'all'
    ? Object.keys(SALES_SERVICES)
    : [salesState.service];
  const selectedProducts = salesState.product === 'all'
    ? Object.keys(SALES_PRODUCTS)
    : [salesState.product];
  const selectedPayments = salesState.payment === 'all'
    ? Object.keys(SALES_PAYMENTS)
    : [salesState.payment];
  const accentColor = themeColor('--accent');
  const blueColor = themeColor('--blue');
  const amberColor = themeColor('--amber');
  const redColor = themeColor('--red');
  const greenColor = themeColor('--green');
  const mutedColor = themeColor('--muted');

  const trendOptions = baseChartOptions();
  trendOptions.plugins.tooltip.callbacks = {
    label: context => `${context.dataset.label}: ${context.parsed.y.toLocaleString('it-IT', { maximumFractionDigits: 1 })} m³`
  };
  trendOptions.scales.y.ticks.callback = value => `${integer.format(value)} m³`;
  const trendColors = {
    self: [accentColor, redColor, mutedColor],
    served: [blueColor, amberColor, greenColor]
  };
  charts.salesTrend = new Chart(document.getElementById('salesTrendChart'), {
    type: 'line',
    data: {
      labels: currentTrend.labels,
      datasets: offsets.flatMap(offset =>
        selectedServices.map(service => ({
          label: `${SALES_SERVICES[service]} · ${getSalesRange(offset).end.getFullYear()}`,
          data: trends[offset][service],
          borderColor: trendColors[service][offset],
          backgroundColor: offset === 0 && service === 'self'
            ? colorWithAlpha(accentColor, 0.08)
            : 'transparent',
          fill: offset === 0 && service === 'self',
          borderWidth: offset === 0 ? 2.2 : 1.6,
          borderDash: offset === 0 ? [] : offset === 1 ? [6, 4] : [2, 4],
          pointRadius: offset === 0 ? 2 : 1,
          tension: 0.3
        }))
      )
    },
    options: trendOptions
  });

  const serviceValues = selectedServices.map(key => total.serviceLiters[key] / 1000);
  const serviceLabels = selectedServices.map(key => SALES_SERVICES[key]);
  const serviceColors = selectedServices.map(key => key === 'self' ? accentColor : blueColor);
  charts.salesService = new Chart(document.getElementById('salesServiceChart'), {
    type: 'doughnut',
    data: {
      labels: serviceLabels,
      datasets: [{ data: serviceValues, backgroundColor: serviceColors, borderWidth: 0 }]
    },
    options: salesDoughnutOptions()
  });
  renderSalesBreakdown(
    'salesServiceBreakdown',
    serviceValues,
    serviceLabels,
    serviceColors,
    serviceValues.reduce((sum, value) => sum + value, 0),
    value => `${value.toLocaleString('it-IT', { maximumFractionDigits: 1 })} m³`
  );

  const paymentColorsMap = {
    cash: mutedColor,
    bankCards: blueColor,
    fuelCards: accentColor,
    digital: amberColor
  };
  const paymentValues = selectedPayments.map(key => total.paymentTransactions[key]);
  const paymentLabels = selectedPayments.map(key => SALES_PAYMENTS[key]);
  const paymentColors = selectedPayments.map(key => paymentColorsMap[key]);
  charts.salesPayment = new Chart(document.getElementById('salesPaymentChart'), {
    type: 'doughnut',
    data: {
      labels: paymentLabels,
      datasets: [{ data: paymentValues, backgroundColor: paymentColors, borderWidth: 0 }]
    },
    options: salesDoughnutOptions()
  });
  renderSalesBreakdown(
    'salesPaymentBreakdown',
    paymentValues,
    paymentLabels,
    paymentColors,
    paymentValues.reduce((sum, value) => sum + value, 0),
    value => integer.format(Math.round(value))
  );

  const productOptions = baseChartOptions();
  productOptions.scales.y.ticks.callback = value => `${integer.format(value)} m³`;
  productOptions.plugins.tooltip.callbacks = {
    label: context => `${context.dataset.label}: ${context.parsed.y.toLocaleString('it-IT', { maximumFractionDigits: 1 })} m³`
  };
  charts.salesProduct = new Chart(document.getElementById('salesProductChart'), {
    type: 'bar',
    data: {
      labels: selectedProducts.map(key => SALES_PRODUCTS[key]),
      datasets: [
        {
          label: 'Venduto',
          data: selectedProducts.map(product => total.productLiters[product] / 1000),
          backgroundColor: accentColor,
          borderRadius: 3
        },
        {
          label: 'Sell-in',
          data: selectedProducts.map(product => total.productSellIn[product] / 1000),
          backgroundColor: blueColor,
          borderRadius: 3
        }
      ]
    },
    options: productOptions
  });
}

function renderSalesTable(records, periodRecords) {
  const tableBody = document.getElementById('salesTableBody');
  const emptyState = document.getElementById('salesEmptyState');
  const priorMaps = {
    1: new Map((periodRecords[1] || []).map(record => [record.plant.code, record])),
    2: new Map((periodRecords[2] || []).map(record => [record.plant.code, record]))
  };
  document.getElementById('salesTableCount').textContent =
    `${records.length} ${records.length === 1 ? 'impianto' : 'impianti'}`;
  emptyState.hidden = records.length !== 0;

  tableBody.innerHTML = records
    .slice()
    .sort((a, b) => b.volumeLiters - a.volumeLiters)
    .map(record => {
      const selfShare = salesPercent(record.serviceLiters.self, record.volumeLiters);
      const gapPercent = sellInGapPercent(record);
      const hasCriticalGap = Math.abs(gapPercent) > SALES_GAP_THRESHOLD;
      const prior1 = priorMaps[1].get(record.plant.code);
      const prior2 = priorMaps[2].get(record.plant.code);
      const delta1 = prior1 ? calculateDelta(record.volumeLiters, prior1.volumeLiters) : null;
      const delta2 = prior2 ? calculateDelta(record.volumeLiters, prior2.volumeLiters) : null;
      return `
        <tr class="${hasCriticalGap ? 'sales-gap-row' : ''}">
          <td><strong>${record.plant.code} · ${escapeHtml(record.plant.name)}</strong><small>${record.plant.province} · ACR ${escapeHtml(record.plant.manager)}</small></td>
          <td>${escapeHtml(record.plant.area)}</td>
          <td class="numeric"><strong>${formatVolume(record.volumeLiters)}</strong></td>
          <td class="numeric"><strong>${formatVolume(record.sellInLiters)}</strong></td>
          <td class="numeric">
            <strong class="${hasCriticalGap ? 'negative-value' : ''}">${formatDelta(gapPercent)}</strong>
            ${hasCriticalGap ? '<small class="gap-flag">Scostamento alto</small>' : ''}
          </td>
          <td class="numeric">${formatVolume(record.serviceLiters.self)}</td>
          <td class="numeric">${formatVolume(record.serviceLiters.served)}</td>
          <td class="numeric">${selfShare.toLocaleString('it-IT', { maximumFractionDigits: 1 })}%</td>
          <td class="numeric">${integer.format(Math.round(record.transactions))}</td>
          <td>${escapeHtml(SALES_PAYMENTS[topPayment(record)])}</td>
          <td class="numeric ${delta1 === null ? '' : delta1 >= 0 ? 'positive-value' : 'negative-value'}">${delta1 === null ? '—' : formatDelta(delta1)}</td>
          <td class="numeric ${delta2 === null ? '' : delta2 >= 0 ? 'positive-value' : 'negative-value'}">${delta2 === null ? '—' : formatDelta(delta2)}</td>
          <td class="actions-column">
            <button class="icon-button row-action" type="button" data-sales-plant="${record.plant.code}" aria-label="Analizza vendite ${escapeHtml(record.plant.name)}" title="Analizza PV">
              <i data-lucide="chart-no-axes-combined" aria-hidden="true"></i>
            </button>
          </td>
        </tr>
      `;
    }).join('');
  const tableScroll = document.querySelector('.sales-table-panel .table-scroll');
  tableScroll.scrollLeft = 0;
  requestAnimationFrame(() => {
    tableScroll.scrollLeft = 0;
  });
}

function buildSalesAlertMetrics() {
  const plants = getSalesBasePlants();
  const currentItems = selectedSalesPeriodItems(0);
  const previousItems = selectedSalesPeriodItems(1);
  const currentRecords = plants.map(plant => computePlantSales(plant, currentItems));
  const previousMap = new Map(
    plants.map(plant => [plant.code, computePlantSales(plant, previousItems)])
  );
  const volumeLossRecords = currentRecords.filter(record => {
    const previous = previousMap.get(record.plant.code);
    return previous && record.volumeLiters < previous.volumeLiters;
  });
  const gapRecords = currentRecords.filter(record =>
    Math.abs(sellInGapPercent(record)) > SALES_GAP_THRESHOLD
  );

  return {
    volumeLossCodes: new Set(volumeLossRecords.map(record => record.plant.code)),
    gapCodes: new Set(gapRecords.map(record => record.plant.code)),
    lostLiters: volumeLossRecords.reduce((sum, record) => {
      const previous = previousMap.get(record.plant.code);
      return sum + Math.max(previous.volumeLiters - record.volumeLiters, 0);
    }, 0)
  };
}

function renderSalesLossAlert(metrics) {
  const volumeButton = document.getElementById('filterVolumeLossPlants');
  const gapButton = document.getElementById('filterGapPlants');
  const lossCount = metrics.volumeLossCodes.size;
  const gapCount = metrics.gapCodes.size;
  const message = `${lossCount} ${lossCount === 1 ? 'PV in calo' : 'PV in calo'} · ${formatVolume(metrics.lostLiters)} venduti in meno vs anno precedente · ${gapCount} PV con scostamento Sell-in/Sell-out oltre ±${SALES_GAP_THRESHOLD.toLocaleString('it-IT')}%`;

  document.getElementById('salesLossMessage').textContent = message;
  volumeButton.textContent = salesState.volumeLossOnly ? 'Rimuovi filtro calo' : 'Filtra calo volumi';
  volumeButton.setAttribute('aria-pressed', String(salesState.volumeLossOnly));
  volumeButton.disabled = lossCount === 0 && !salesState.volumeLossOnly;
  gapButton.textContent = salesState.gapOnly ? 'Rimuovi filtro scostamenti' : 'Filtra scostamenti';
  gapButton.setAttribute('aria-pressed', String(salesState.gapOnly));
  gapButton.disabled = gapCount === 0 && !salesState.gapOnly;
}

function renderSalesPage() {
  const alertMetrics = buildSalesAlertMetrics();
  const plants = getSalesPlants(alertMetrics);
  const offsets = [0, ...salesComparisonOffsets()];
  const periodItems = Object.fromEntries(
    offsets.map(offset => [offset, selectedSalesPeriodItems(offset)])
  );
  const periodRecords = Object.fromEntries(
    offsets.map(offset => [
      offset,
      plants.map(plant => computePlantSales(plant, periodItems[offset]))
    ])
  );
  const records = periodRecords[0];

  document.getElementById('salesTrendPeriod').textContent = salesPeriodLabel();
  document.getElementById('salesAutoComparison').textContent = salesState.comparison === '0'
    ? 'Confronto automatico disattivato'
    : `Automatico: ${salesPeriodLabel()} vs ${salesPeriodLabel(1)}${salesState.comparison === '2' ? ` e ${salesPeriodLabel(2)}` : ''}`;
  renderSalesLossAlert(alertMetrics);
  renderSalesKpis(records, periodRecords);
  renderSalesCharts(periodRecords, plants, periodItems);
  renderSalesTable(records, periodRecords);
  refreshIcons();
}

function showPage(page, workbench = currentWorkbench) {
  document.querySelectorAll('.page-view').forEach(view => {
    view.hidden = view.id !== `${page}View`;
  });

  const meta = {
    overview: ['Controllo rete · Luglio 2026', 'Retail Operations Cockpit', 'Sintesi operativa e commerciale della rete impianti'],
    sales: ['Performance commerciale', 'Vendite carburanti', 'Venduto, Sell-in, pagamenti e modalità di servizio'],
    map: ['Geografia della rete', 'Mappa impianti', 'Distribuzione e stato operativo dei PV'],
    workbench: ['Operazioni per PV', 'Pagine di interazione', 'Seleziona un impianto e gestisci la singola attività']
  }[page];
  document.getElementById('pageEyebrow').textContent = meta[0];
  document.getElementById('pageTitle').textContent = meta[1];
  document.getElementById('pageSubtitle').textContent = meta[2];

  if (page === 'sales') {
    renderSalesPage();
  }

  if (page === 'map') {
    ensureMap();
    setTimeout(() => {
      plantsMap?.invalidateSize();
      renderMapMarkers();
    }, 120);
  }

  if (page === 'workbench') {
    currentWorkbench = workbench;
    renderWorkbench();
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function bindActions() {
  document.getElementById('plantsTable').addEventListener('click', event => {
    const button = event.target.closest('[data-action]');
    if (!button) return;

    const { action, code } = button.dataset;
    if (action === 'visit') showVisit(code);
    if (action === 'maintenance-call') showMaintenanceCall(code);
    if (action === 'history') showHistory(code);
    if (action === 'detail') showDetail(code);
  });

  document.getElementById('detailContent').addEventListener('click', event => {
    const button = event.target.closest('[data-detail-action]');
    if (!button) return;

    if (button.dataset.detailAction === 'visit') showVisit(button.dataset.code);
    if (button.dataset.detailAction === 'history') showHistory(button.dataset.code);
  });

  document.getElementById('historyContent').addEventListener('click', event => {
    const button = event.target.closest('[data-photo-view]');
    if (!button) return;

    const visit = VISIT_HISTORY[button.dataset.code]?.[Number(button.dataset.visitIndex)];
    const photo = visit?.photos?.[Number(button.dataset.photoIndex)];
    openVisitPhoto(photo);
  });

  document.getElementById('photoPreview').addEventListener('click', event => {
    const button = event.target.closest('[data-photo-remove]');
    if (!button) return;

    pendingVisitPhotos.splice(Number(button.dataset.photoRemove), 1);
    renderPhotoPreviews();
  });

  document.getElementById('visitPhotos').addEventListener('change', handleVisitPhotos);

  document.getElementById('kpiGrid').addEventListener('click', event => {
    const card = event.target.closest('[data-kpi-action]');
    if (!card) return;

    const plants = getFilteredPlants();
    if (card.dataset.kpiAction === 'price') showPriceOverview(plants);
    if (card.dataset.kpiAction === 'maintenance') showMaintenanceOverview(plants);
    if (card.dataset.kpiAction === 'leases') showLeaseOverview(plants);
    if (card.dataset.kpiAction === 'visit') {
      if (state.plant === 'Tutti') {
        showToast('Seleziona un impianto per compilare la scheda visita');
        document.getElementById('filterPlant').focus();
      } else {
        showVisit(state.plant);
      }
    }
  });

  document.getElementById('kpiGrid').addEventListener('change', event => {
    if (event.target.id !== 'extraKpiCategory') return;
    oilState.category = event.target.value;
    document.getElementById('extraCategory').value = oilState.category;
    const plants = getFilteredPlants();
    renderKpis(plants);
    renderCharts(plants);
    refreshIcons();
  });

  document.getElementById('visitInsights').addEventListener('click', event => {
    const button = event.target.closest('[data-insight-history]');
    if (button) showHistory(button.dataset.insightHistory);
  });

  document.getElementById('operationsContent').addEventListener('click', event => {
    const button = event.target.closest('[data-select-plant]');
    if (!button) return;

    state.plant = button.dataset.selectPlant;
    document.getElementById('filterPlant').value = state.plant;
    document.getElementById('operationsModal').close();
    render();
    document.getElementById('plantContext').scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  document.querySelectorAll('[data-price-status]').forEach(button => {
    button.addEventListener('click', () => updateSelectedPlantPrice(button.dataset.priceStatus));
  });

  document.querySelectorAll('[data-trend-granularity]').forEach(button => {
    button.addEventListener('click', () => {
      trendState.granularity = button.dataset.trendGranularity;
      document.querySelectorAll('[data-trend-granularity]').forEach(item => {
        item.classList.toggle('is-active', item === button);
      });
      renderCharts(getFilteredPlants());
    });
  });

  document.getElementById('trendCompare').addEventListener('change', event => {
    trendState.comparison = event.target.value;
    renderCharts(getFilteredPlants());
  });

  document.getElementById('trendProduct').addEventListener('change', event => {
    trendState.product = event.target.value;
    renderCharts(getFilteredPlants());
  });

  document.querySelectorAll('[data-oil-metric]').forEach(button => {
    button.addEventListener('click', () => {
      oilState.metric = button.dataset.oilMetric;
      document.querySelectorAll('[data-oil-metric]').forEach(item => {
        item.classList.toggle('is-active', item === button);
      });
      renderCharts(getFilteredPlants());
    });
  });

  document.getElementById('extraCategory').addEventListener('change', event => {
    oilState.category = event.target.value;
    renderKpis(getFilteredPlants());
    renderCharts(getFilteredPlants());
    refreshIcons();
  });

  document.querySelectorAll('[data-oil-granularity]').forEach(button => {
    button.addEventListener('click', () => {
      oilState.granularity = button.dataset.oilGranularity;
      document.querySelectorAll('[data-oil-granularity]').forEach(item => {
        item.classList.toggle('is-active', item === button);
      });
      renderCharts(getFilteredPlants());
    });
  });

  document.querySelectorAll('[data-loyalty-granularity]').forEach(button => {
    button.addEventListener('click', () => {
      loyaltyState.granularity = button.dataset.loyaltyGranularity;
      document.querySelectorAll('[data-loyalty-granularity]').forEach(item => {
        item.classList.toggle('is-active', item === button);
      });
      renderCharts(getFilteredPlants());
    });
  });

  document.querySelectorAll('[data-close]').forEach(button => {
    button.addEventListener('click', () => {
      const dialog = document.getElementById(button.dataset.close);
      if (dialog.open) dialog.close();
    });
  });

  document.querySelectorAll('.app-dialog').forEach(dialog => {
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });
  });

  document.querySelectorAll('.nav-item').forEach(button => {
    button.addEventListener('click', () => {
      document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('is-active'));
      button.classList.add('is-active');
      showPage(button.dataset.page, button.dataset.workbench);
    });
  });

  document.getElementById('salesAreaOptions').addEventListener('change', event => {
    if (event.target.matches('[data-sales-area-all]')) {
      salesState.areas = [];
    } else if (event.target.matches('[data-sales-area-option]')) {
      salesState.areas = event.target.checked
        ? [...new Set([...salesState.areas, event.target.value])]
        : salesState.areas.filter(area => area !== event.target.value);
    } else {
      return;
    }
    salesState.volumeLossOnly = false;
    salesState.gapOnly = false;
    renderSalesMultiFilters();
    renderSalesPage();
  });

  document.getElementById('salesPlantOptions').addEventListener('change', event => {
    if (event.target.matches('[data-sales-plant-all]')) {
      salesState.plants = [];
    } else if (event.target.matches('[data-sales-plant-option]')) {
      salesState.plants = event.target.checked
        ? [...new Set([...salesState.plants, event.target.value])]
        : salesState.plants.filter(code => code !== event.target.value);
    } else {
      return;
    }
    salesState.volumeLossOnly = false;
    salesState.gapOnly = false;
    renderSalesMultiFilters();
    renderSalesPage();
  });

  document.getElementById('salesDateFrom').addEventListener('change', event => {
    salesState.dateFrom = event.target.value || '2026-07-01';
    if (salesState.dateFrom > salesState.dateTo) salesState.dateTo = salesState.dateFrom;
    salesState.periodMode = 'custom';
    syncSalesPeriodControls();
    renderSalesPage();
  });

  document.getElementById('salesDateTo').addEventListener('change', event => {
    salesState.dateTo = event.target.value || '2026-07-09';
    if (salesState.dateTo < salesState.dateFrom) salesState.dateFrom = salesState.dateTo;
    salesState.periodMode = 'custom';
    syncSalesPeriodControls();
    renderSalesPage();
  });

  document.querySelectorAll('[data-sales-period-mode]').forEach(button => {
    button.addEventListener('click', () => {
      applySalesPeriodPreset(button.dataset.salesPeriodMode);
      renderSalesPage();
    });
  });

  [
    ['salesComparisonFilter', 'comparison'],
    ['salesProductFilter', 'product'],
    ['salesServiceFilter', 'service'],
    ['salesPaymentFilter', 'payment']
  ].forEach(([id, key]) => {
    document.getElementById(id).addEventListener('change', event => {
      salesState[key] = event.target.value;
      renderSalesPage();
    });
  });

  document.getElementById('filterVolumeLossPlants').addEventListener('click', () => {
    salesState.volumeLossOnly = !salesState.volumeLossOnly;
    salesState.gapOnly = false;
    if (salesState.volumeLossOnly) {
      salesState.plants = [];
      renderSalesMultiFilters();
    }
    renderSalesPage();
  });

  document.getElementById('filterGapPlants').addEventListener('click', () => {
    salesState.gapOnly = !salesState.gapOnly;
    salesState.volumeLossOnly = false;
    if (salesState.gapOnly) {
      salesState.plants = [];
      renderSalesMultiFilters();
    }
    renderSalesPage();
  });

  document.getElementById('resetSalesFilters').addEventListener('click', () => {
    Object.assign(salesState, {
      areas: [],
      plants: [],
      dateFrom: '2026-07-01',
      dateTo: '2026-07-09',
      periodMode: 'month',
      comparison: '1',
      product: 'all',
      service: 'all',
      payment: 'all',
      volumeLossOnly: false,
      gapOnly: false
    });
    renderSalesMultiFilters();
    syncSalesPeriodControls();
    document.getElementById('salesComparisonFilter').value = salesState.comparison;
    document.getElementById('salesProductFilter').value = salesState.product;
    document.getElementById('salesServiceFilter').value = salesState.service;
    document.getElementById('salesPaymentFilter').value = salesState.payment;
    renderSalesPage();
  });

  document.getElementById('salesTableBody').addEventListener('click', event => {
    const button = event.target.closest('[data-sales-plant]');
    if (!button) return;
    salesState.plants = [button.dataset.salesPlant];
    renderSalesMultiFilters();
    renderSalesPage();
    document.getElementById('salesView').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  document.getElementById('mapAreaFilter').addEventListener('change', renderMapMarkers);
  document.getElementById('plantsMap').addEventListener('click', event => {
    const button = event.target.closest('[data-map-code]');
    if (button) showDetail(button.dataset.mapCode);
  });

  document.getElementById('workbenchPlantFilter').addEventListener('change', renderWorkbench);
  document.getElementById('workbenchContent').addEventListener('click', event => {
    const actionButton = event.target.closest('[data-workbench-action]');
    const priceButton = event.target.closest('[data-workbench-price]');
    const code = document.getElementById('workbenchPlantFilter').value;

    if (actionButton?.dataset.workbenchAction === 'visit') showVisit(code);
    if (actionButton?.dataset.workbenchAction === 'maintenance') showMaintenanceCall(code);
    if (priceButton) {
      if (priceButton.dataset.workbenchPrice === 'KO') {
        showPriceCorrection(code);
      } else {
        registerPriceStatus(code, 'OK');
      }
    }
  });

  document.getElementById('showCriticalPlants').addEventListener('click', () => {
    state.criticalOnly = !state.criticalOnly;
    render();
    document.getElementById('network').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  document.getElementById('refreshDashboard').addEventListener('click', () => {
    render();
    if (!document.getElementById('salesView').hidden) renderSalesPage();
    showToast('Dashboard aggiornata');
  });

  document.getElementById('themeToggle').addEventListener('click', () => {
    const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
  });

  document.getElementById('visitForm').addEventListener('submit', saveVisit);
  document.getElementById('maintenanceCallForm').addEventListener('submit', saveMaintenanceCall);
  document.getElementById('priceCorrectionForm').addEventListener('submit', savePriceCorrection);
}

function render() {
  const plants = getFilteredPlants();
  renderPriorities(plants);
  renderKpis(plants);
  renderPlantContext();
  renderCharts(plants);
  renderVisitInsights(plants);
  renderTable(plants);
  refreshIcons();
}

function init() {
  updateThemeToggle();
  initFilters();
  initSalesFilters();
  initMapFilter();
  initWorkbenchFilter();
  bindActions();
  setupPwaInstall();
  render();
  refreshIcons();
}

init();
