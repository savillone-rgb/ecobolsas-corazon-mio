export const BRAND = {
  name: 'Ecobolsas Corazón Mío',
  tagline: 'Una marca con propósito',
  origin: 'Río Cuarto, Córdoba — llega a todo el país',
  whatsappNumber: '5493585616453',
  whatsappDisplay: '+54 9 358 561 6453',
  email: 'ecobolsascorazonmio@gmail.com',
  instagram: '@ecobolsas_corazonmio',
};

export const MIN_BAG_UNITS = 30;

export const PRODUCTS = [
  {
    id: 'bolsa_friselina',
    label: 'Bolsa friselina gruesa (apaisada)',
    shortDesc: 'Más ancha que alta, confeccionada y estampada en serigrafía.',
    unit: 'unidad',
    category: 'bolsas',
    supportsSizeAndColors: true,
    supportsPreview: true,
  },
  {
    id: 'mochila',
    label: 'Mochila con cordón (40×30)',
    shortDesc: 'Tipo mochi en friselina gruesa con cordón a elección.',
    unit: 'unidad',
    category: 'bolsas',
    supportsSizeAndColors: true,
    supportsPreview: true,
  },
  {
    id: 'combo_egresados',
    label: 'Combo Egresados (Bolsa 40×50 + Diploma común)',
    shortDesc: 'Solo disponible en medida 40×50 + diploma común.',
    unit: 'combo',
    category: 'bolsas',
    fixedSize: '40x50',
    supportsSizeAndColors: true,
    supportsPreview: true,
  },
  {
    id: 'diplomas',
    label: 'Diplomas personalizados',
    shortDesc: 'Común o con foto para actos de fin de año.',
    unit: 'unidad',
    category: 'grafica',
    supportsSizeAndColors: false,
    supportsPreview: false,
  },
  {
    id: 'libritos',
    label: 'Libritos personalizados',
    shortDesc: 'Libritos escolares con o sin fotos.',
    unit: 'unidad',
    category: 'grafica',
    supportsSizeAndColors: false,
    supportsPreview: false,
  },
  {
    id: 'medallas',
    label: 'Medallas escolares',
    shortDesc: 'Medallas personalizadas para egresados y actos.',
    unit: 'unidad',
    category: 'grafica',
    supportsSizeAndColors: false,
    supportsPreview: false,
  },
  {
    id: 'tapa_carpeta',
    label: 'Tapa de carpeta',
    shortDesc: 'Tapas personalizadas institucionales.',
    unit: 'unidad',
    category: 'grafica',
    supportsSizeAndColors: false,
    supportsPreview: false,
  },
  {
    id: 'etiquetas',
    label: 'Etiquetas escolares',
    shortDesc: 'Etiquetas personalizadas con escudo o nombre.',
    unit: 'unidad',
    category: 'grafica',
    supportsSizeAndColors: false,
    supportsPreview: false,
  },
  {
    id: 'servicio_fotografo',
    label: 'Servicio de fotógrafo (por unidad)',
    shortDesc: 'Cobertura fotográfica por alumno para libritos o diplomas con foto.',
    unit: 'unidad',
    category: 'servicio',
    supportsSizeAndColors: false,
    supportsPreview: false,
  },
];

export const BAG_SIZES = [
  { id: '30x40', label: '30 × 40 cm (apaisada)', perRoll: 216, stripsPerRoll: 72 },
  { id: '40x50', label: '40 × 50 cm (apaisada)', perRoll: 141, stripsPerRoll: 47 },
  { id: '45x60', label: '45 × 60 cm (apaisada)', perRoll: 124, stripsPerRoll: 41 },
  { id: '45x65', label: '45 × 65 cm (apaisada)', perRoll: 118, stripsPerRoll: 39 },
  { id: '40x30_mochi', label: '40 × 30 cm (Tipo mochi c/ cordón)', perRoll: 160, stripsPerRoll: 53 },
];

export const FABRIC_COLORS = [
  { id: 'marfil', label: 'Marfil', hex: '#F3EBD8', inkDefault: '#2A3C28' },
  { id: 'rojo', label: 'Rojo', hex: '#C6342F', inkDefault: '#FFFFFF' },
  { id: 'verde_manzana', label: 'Verde manzana', hex: '#76A942', inkDefault: '#FFFFFF' },
  { id: 'verde_clinico', label: 'Verde clínico', hex: '#2B7A69', inkDefault: '#FFFFFF' },
  { id: 'azul_francia', label: 'Azul Francia', hex: '#2359A8', inkDefault: '#FFFFFF' },
  { id: 'naranja', label: 'Naranja', hex: '#E47225', inkDefault: '#FFFFFF' },
  { id: 'violeta', label: 'Violeta', hex: '#714394', inkDefault: '#FFFFFF' },
  { id: 'negro', label: 'Negro', hex: '#1F1F1D', inkDefault: '#FFFFFF' },
  { id: 'blanco', label: 'Blanco', hex: '#F7F6F2', inkDefault: '#1F1F1D' },
  { id: 'amarillo', label: 'Amarillo', hex: '#ECC12E', inkDefault: '#1F1F1D' },
  { id: 'multicolor', label: 'Multicolor (siempre estampa blanca)', hex: '#3B5238', isMulticolor: true, inkDefault: '#FFFFFF' },
];

export const PRINT_COLORS = [
  { id: 'blanco', label: 'Estampa blanca', hex: '#FFFFFF' },
  { id: 'negro', label: 'Estampa negra', hex: '#1A1A18' },
  { id: 'rojo', label: 'Estampa roja', hex: '#C6342F' },
  { id: 'verde_manzana', label: 'Estampa verde', hex: '#3B5238' },
  { id: 'azul_francia', label: 'Estampa azul', hex: '#2359A8' },
  { id: 'amarillo', label: 'Estampa amarilla', hex: '#ECC12E' },
];

export const BAG_STAGES = [
  { id: 'confirmado', label: 'Confirmado', badgeClass: 'bg-sky-100 text-sky-900 border-sky-200' },
  { id: 'cortar', label: 'Cortar', badgeClass: 'bg-amber-100 text-amber-900 border-amber-200' },
  { id: 'estampar', label: 'Estampar', badgeClass: 'bg-purple-100 text-purple-900 border-purple-200' },
  { id: 'coser', label: 'Coser', badgeClass: 'bg-orange-100 text-orange-900 border-orange-200' },
  { id: 'controlar', label: 'Controlar', badgeClass: 'bg-indigo-100 text-indigo-900 border-indigo-200' },
  { id: 'entregar', label: 'Entregar', badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-200' },
];

export const GRAPHIC_STAGES = [
  { id: 'info_recibida', label: 'Info correcta recibida', badgeClass: 'bg-sky-100 text-sky-900 border-sky-200' },
  { id: 'disenar', label: 'Diseñar', badgeClass: 'bg-purple-100 text-purple-900 border-purple-200' },
  { id: 'mandar_confirmar', label: 'Mandar para confirmar', badgeClass: 'bg-amber-100 text-amber-900 border-amber-200' },
  { id: 'confirmado_imp', label: 'Confirmado', badgeClass: 'bg-indigo-100 text-indigo-900 border-indigo-200' },
  { id: 'preparar_imprimir', label: 'Preparar e imprimir', badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-200' },
];

export const DEFAULT_PRICING = {
  // Precios orientativos de venta (editables)
  bolsa_friselina: 2800,
  mochila: 3200,
  combo_egresados: 4200,
  diplomas: 950,
  libritos: 2400,
  medallas: 1500,
  tapa_carpeta: 1800,
  etiquetas: 450,
  servicio_fotografo: 1200,
  // Costos de insumos y estructura interna (editables por Marina)
  rolloTelaCosto: 95000,
  estampaPorUnidadCosto: 420,
  hiloPorBolsaCosto: 65,
  papelDiplomaCosto: 250,
  papelLibritoCosto: 680,
  papelDiplomaFotoCosto: 480,
  tapaCarpetaInsumoCosto: 520,
  comisionVendedoraPct: 10,
  sueldoMarinaPct: 20,
};

export const SAMPLE_ORDERS = [
  {
    id: 'ord-demo-1',
    createdAt: '2026-12-01T10:15:00-03:00',
    isDemo: true,
    schoolOrClient: 'Jardín Tallerato',
    clientName: 'Dirección Jardín',
    eventDate: '15/12/2026',
    reminderDate: '05/12/2026',
    logoStatus: 'siempre',
    bagStatus: 'cortar',
    graphicStatus: 'info_recibida',
    items: [
      {
        productId: 'bolsa_friselina',
        quantity: 70,
        size: '40x50',
        bagColor: 'rojo',
        handleColor: 'amarillo',
        printColor: 'blanco',
        notes: '',
      },
      {
        productId: 'bolsa_friselina',
        quantity: 30,
        size: '30x40',
        bagColor: 'amarillo',
        handleColor: 'rojo',
        printColor: 'rojo',
        notes: '',
      },
      {
        productId: 'mochila',
        quantity: 10,
        size: '40x30_mochi',
        bagColor: 'rojo',
        handleColor: 'amarillo',
        printColor: 'blanco',
        notes: 'Con cordón amarillo',
      },
    ],
    missingFields: [],
    notes: 'Ejemplo real de pedido con múltiples colores y tamaños.',
    logs: [
      {
        id: 'log-1',
        date: '03/10',
        person: 'Adri',
        detail: 'Cortó 70 bolsas rojas y 30 amarillas — listas para estampa',
      },
    ],
  },
  {
    id: 'ord-demo-2',
    createdAt: '2026-12-01T14:30:00-03:00',
    isDemo: true,
    schoolOrClient: 'Jardín Alsina',
    clientName: 'Seño Laura',
    eventDate: '18/12/2026',
    reminderDate: '06/12/2026',
    logoStatus: 'variacion',
    bagStatus: 'estampar',
    graphicStatus: 'disenar',
    items: [
      {
        productId: 'bolsa_friselina',
        quantity: 73,
        size: '40x50',
        bagColor: 'rojo',
        handleColor: 'rojo',
        printColor: 'blanco',
        notes: '',
      },
      {
        productId: 'bolsa_friselina',
        quantity: 30,
        size: '40x50',
        bagColor: 'azul_francia',
        handleColor: 'azul_francia',
        printColor: 'blanco',
        notes: '',
      },
      {
        productId: 'bolsa_friselina',
        quantity: 15,
        size: '40x50',
        bagColor: 'verde_manzana',
        handleColor: 'verde_manzana',
        printColor: 'blanco',
        notes: '',
      },
      {
        productId: 'diplomas',
        quantity: 118,
        size: 'N/A',
        bagColor: 'blanco',
        handleColor: 'blanco',
        printColor: 'negro',
        notes: 'Diploma común',
      },
    ],
    missingFields: ['Enviar variación del logo en alta resolución'],
    notes: 'Total 118 bolsas + diplomas.',
    logs: [
      { id: 'log-2', date: '03/10', person: 'Adri', detail: 'Cortó 73 rojas / 30 azules / 15 verdes — listas para estampa' },
      { id: 'log-3', date: '07/10', person: 'Estampado', detail: 'Se llevó el pedido completo de Alsina (118 bolsas)' },
      { id: 'log-4', date: '12/10', person: 'Valeria (costurera)', detail: 'Se lleva 118 bolsas estampadas pedido Alsina' },
    ],
  },
];

const PRICING_STORAGE_KEY = 'ecobolsas_pricing_v2';
const ORDERS_STORAGE_KEY = 'ecobolsas_orders_v2';

export function loadPricing() {
  try {
    const raw = localStorage.getItem(PRICING_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PRICING };
    const parsed = JSON.parse(raw);
    const sanitized = { ...DEFAULT_PRICING };
    for (const key of Object.keys(DEFAULT_PRICING)) {
      const val = Number(parsed?.[key]);
      if (Number.isFinite(val) && val >= 0 && val <= 10000000) {
        sanitized[key] = Math.round(val);
      }
    }
    return sanitized;
  } catch {
    return { ...DEFAULT_PRICING };
  }
}

export function savePricing(pricing) {
  localStorage.setItem(PRICING_STORAGE_KEY, JSON.stringify(pricing));
}

export function loadOrders() {
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) return SAMPLE_ORDERS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return SAMPLE_ORDERS;
    return parsed;
  } catch {
    return SAMPLE_ORDERS;
  }
}

export function saveOrders(orders) {
  localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
}

export function getColorInfo(colorId) {
  return FABRIC_COLORS.find((c) => c.id === colorId) || FABRIC_COLORS[0];
}

export function getPrintColorInfo(colorId) {
  return PRINT_COLORS.find((c) => c.id === colorId) || PRINT_COLORS[0];
}

export function getSizeInfo(sizeId) {
  return BAG_SIZES.find((s) => s.id === sizeId) || BAG_SIZES[1];
}

export function getProductInfo(productId) {
  return PRODUCTS.find((p) => p.id === productId) || PRODUCTS[0];
}

export function getProductLabel(productId) {
  return getProductInfo(productId)?.label || productId;
}

export function calculateOrderTotal(items, pricing) {
  return Math.round(
    items.reduce((acc, item) => {
      const unitPrice = Number(pricing[item.productId]) || 0;
      return acc + unitPrice * (Number(item.quantity) || 0);
    }, 0)
  );
}

/**
 * Calcula rollos/tiras estimados según la medida de cada ítem de bolsa.
 */
export function calculateRollYieldForOrder(items) {
  let totalRolls = 0;
  let totalStrips = 0;
  let totalBags = 0;

  for (const item of items) {
    const prod = getProductInfo(item.productId);
    if (prod.category !== 'bolsas') continue;
    const qty = Number(item.quantity) || 0;
    const sizeInfo = getSizeInfo(item.size || '40x50');
    const rollFraction = qty / sizeInfo.perRoll;
    const stripsNeeded = Math.ceil((qty / sizeInfo.perRoll) * sizeInfo.stripsPerRoll);

    totalBags += qty;
    totalRolls += rollFraction;
    totalStrips += stripsNeeded;
  }

  return { totalBags, totalRolls, totalStrips };
}

/**
 * Planilla económica interna para Marina:
 * Total pedido - tela - comisión vendedora - estampa - otros insumos - sueldo Marina = neto Ecobolsas
 */
export function calculateOrderEconomics(items, pricing) {
  const totalPedido = calculateOrderTotal(items, pricing);
  const { totalBags, totalRolls } = calculateRollYieldForOrder(items);

  const costoTela = Math.round(totalRolls * (Number(pricing.rolloTelaCosto) || 0));
  const costoHilo = Math.round(totalBags * (Number(pricing.hiloPorBolsaCosto) || 0));
  const costoEstampa = Math.round(
    totalBags * (Number(pricing.estampaPorUnidadCosto) || 0)
  );

  let costoOtrosInsumos = 0;
  for (const item of items) {
    const qty = Number(item.quantity) || 0;
    if (item.productId === 'diplomas' || item.productId === 'combo_egresados') {
      costoOtrosInsumos += qty * (Number(pricing.papelDiplomaCosto) || 0);
    } else if (item.productId === 'libritos') {
      costoOtrosInsumos += qty * (Number(pricing.papelLibritoCosto) || 0);
    } else if (item.productId === 'tapa_carpeta') {
      costoOtrosInsumos += qty * (Number(pricing.tapaCarpetaInsumoCosto) || 0);
    }
  }

  const comisionVendedora = Math.round(
    totalPedido * ((Number(pricing.comisionVendedoraPct) || 0) / 100)
  );
  const sueldoMarina = Math.round(
    totalPedido * ((Number(pricing.sueldoMarinaPct) || 0) / 100)
  );

  const totalCostos =
    costoTela +
    costoHilo +
    costoEstampa +
    costoOtrosInsumos +
    comisionVendedora +
    sueldoMarina;
  const quedaEcobolsas = totalPedido - totalCostos;

  return {
    totalPedido,
    costoTela,
    costoHilo,
    costoEstampa,
    costoOtrosInsumos,
    comisionVendedora,
    sueldoMarina,
    quedaEcobolsas,
  };
}

export function buildWhatsAppUrl(message) {
  return `https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
