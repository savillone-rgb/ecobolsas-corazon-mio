import { BRAND_INFO } from './brandRules.js';

const FABRIC_COLOR_PATTERNS = [
  { regex: /multicolor/i, id: 'multicolor' },
  { regex: /marfil/i, id: 'marfil' },
  { regex: /rojo|rojas|rojos/i, id: 'rojo' },
  { regex: /verde\s*manzana/i, id: 'verde_manzana' },
  { regex: /verde\s*cl[ií]nic[oa]/i, id: 'verde_clinico' },
  { regex: /verde/i, id: 'verde_manzana' },
  { regex: /azul\s*francia|azul(?:es)?/i, id: 'azul_francia' },
  { regex: /naranja/i, id: 'naranja' },
  { regex: /violeta/i, id: 'violeta' },
  { regex: /negr[oa]s?/i, id: 'negro' },
  { regex: /blanc[oa]s?/i, id: 'blanco' },
  { regex: /amarill[oa]s?/i, id: 'amarillo' },
];

function detectColor(text, fallback = 'verde_manzana') {
  let bestIndex = Infinity;
  let bestId = fallback;
  for (const c of FABRIC_COLOR_PATTERNS) {
    const m = c.regex.exec(text);
    if (m && m.index < bestIndex) {
      bestIndex = m.index;
      bestId = c.id;
    }
  }
  return bestId;
}

function detectSize(text, fallback = '40x50') {
  const m = text.match(/\b(30\s*x\s*40|40\s*x\s*50|45\s*x\s*60|45\s*x\s*65|40\s*x\s*30)\b/i);
  if (!m) return fallback;
  const normalized = m[1].replace(/\s+/g, '').toLowerCase();
  if (normalized === '40x30') return '40x30_mochi';
  return normalized;
}

function clampQty(n) {
  if (!Number.isFinite(n) || n < 1) return 30;
  return Math.min(10000, Math.round(n));
}

/**
 * Interpreta pedidos complejos con múltiples variantes en un mismo texto,
 * por ejemplo: "70 bolsas rojas c/ manijas amarillas de 40x50 y 30 amarillas..."
 */
export function parseOrderLocally(rawText) {
  const text = rawText.trim();

  const schoolMatch = text.match(
    /(?:jard[ií]n|escuela|colegio|instituto|primaria|secundaria|club)\s+([A-ZÁÉÍÓÚÑ0-9][a-záéíóúñA-ZÁÉÍÓÚÑ0-9\s"']{2,45}?)(?=,|\.|para|el\s+\d|y\s+necesit|queremos|necesitamos|:|\d|$)/i
  );
  const schoolOrClient = schoolMatch ? schoolMatch[0].trim() : '';

  const dateMatch = text.match(
    /(?:para\s+el\s+|acto\s+(?:del?\s+)?|entrega\s+(?:el\s+)?)?(\d{1,2}\/\d{1,2}(?:\/\d{2,4})?|\d{1,2}\s+de\s+(?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)|fin\s+de\s+a[ñn]o)/i
  );
  const eventDate = dateMatch ? dateMatch[1].trim() : '';

  const logoStatus = /mismo\s*logo|logo\s*de\s*siempre/i.test(text)
    ? 'siempre'
    : /variaci[oó]n|cambio\s*(?:de\s*)?logo|nuevo\s*logo/i.test(text)
      ? 'variacion'
      : 'sin_confirmar';

  const items = [];

  // Dividir solo en comas, saltos de línea o " y " seguido de cantidad/producto (sin cortar "manijas X y estampa Y")
  const segments = text
    .split(/(?:,|;|\n|\s+y\s+(?=\d|bols|mochi|combo|diploma|librito|medalla|tapa|etiqueta|fot[oó]grafo))+/i)
    .map((s) => s.trim())
    .filter(Boolean);

  for (const seg of segments) {
    const qtyMatch = seg.match(/\b(\d{1,4})\b/);
    const qty = qtyMatch ? clampQty(Number(qtyMatch[1])) : null;

    if (/mochi(?:la|las)?|cord[oó]n/i.test(seg)) {
      const bagColor = detectColor(seg, 'rojo');
      const cordMatch = seg.match(/(?:cord[oó]n|manijas?)\s+([a-záéíóúñ\s]{3,18})/i);
      const handleColor = cordMatch ? detectColor(cordMatch[1], bagColor) : bagColor;
      const printColor = bagColor === 'multicolor' ? 'blanco' : 'blanco';
      items.push({
        productId: 'mochila',
        quantity: qty ?? 30,
        size: '40x30_mochi',
        bagColor,
        handleColor,
        printColor,
        notes: 'Tipo mochila con cordón',
      });
      continue;
    }

    if (/combo\s*egresad/i.test(seg)) {
      const bagPart = seg.split(/manija|cord[oó]n|estampa/i)[0];
      const bagColor = detectColor(bagPart, 'verde_manzana');
      items.push({
        productId: 'combo_egresados',
        quantity: qty ?? 30,
        size: '40x50',
        bagColor,
        handleColor: bagColor,
        printColor: 'blanco',
        notes: 'Combo egresados: bolsa 40x50 + diploma común',
      });
      continue;
    }

    if (/bols(?:a|as|ita|itas)|ecobols(?:a|as)|friselina/i.test(seg)) {
      const bagPart = seg.split(/manija|cord[oó]n|estampa/i)[0];
      const bagColor = detectColor(bagPart, 'verde_manzana');
      const handleMatch = seg.match(/manijas?\s+([a-záéíóúñ\s]{3,18})/i);
      const printMatch = seg.match(/estampa\s+([a-záéíóúñ\s]{3,18})/i);
      const handleColor = handleMatch ? detectColor(handleMatch[1], bagColor) : bagColor;
      const printColor =
        bagColor === 'multicolor'
          ? 'blanco'
          : printMatch
            ? detectColor(printMatch[1], 'blanco')
            : 'blanco';
      const size = detectSize(seg, '40x50');

      items.push({
        productId: 'bolsa_friselina',
        quantity: qty ?? 30,
        size,
        bagColor,
        handleColor,
        printColor,
        notes: '',
      });
      continue;
    }

    if (/diploma/i.test(seg)) {
      items.push({
        productId: 'diplomas',
        quantity: qty ?? 30,
        size: 'N/A',
        bagColor: 'blanco',
        handleColor: 'blanco',
        printColor: 'negro',
        notes: /foto/i.test(seg) ? 'Diploma con foto' : 'Diploma común',
      });
      continue;
    }

    if (/librito/i.test(seg)) {
      items.push({
        productId: 'libritos',
        quantity: qty ?? 30,
        size: 'N/A',
        bagColor: 'blanco',
        handleColor: 'blanco',
        printColor: 'negro',
        notes: /foto/i.test(seg) ? 'Librito con foto' : '',
      });
      continue;
    }

    if (/medalla/i.test(seg)) {
      items.push({
        productId: 'medallas',
        quantity: qty ?? 30,
        size: 'N/A',
        bagColor: 'blanco',
        handleColor: 'blanco',
        printColor: 'negro',
        notes: '',
      });
      continue;
    }

    if (/tapa\s*de\s*carpeta|carpeta/i.test(seg)) {
      items.push({
        productId: 'tapa_carpeta',
        quantity: qty ?? 30,
        size: 'N/A',
        bagColor: 'blanco',
        handleColor: 'blanco',
        printColor: 'negro',
        notes: '',
      });
      continue;
    }

    if (/etiqueta/i.test(seg)) {
      items.push({
        productId: 'etiquetas',
        quantity: qty ?? 50,
        size: 'N/A',
        bagColor: 'blanco',
        handleColor: 'blanco',
        printColor: 'negro',
        notes: '',
      });
      continue;
    }

    if (/fot[oó]grafo/i.test(seg)) {
      items.push({
        productId: 'servicio_fotografo',
        quantity: qty ?? 30,
        size: 'N/A',
        bagColor: 'blanco',
        handleColor: 'blanco',
        printColor: 'negro',
        notes: 'Servicio de fotógrafo por unidad',
      });
    }
  }

  if (items.length === 0) {
    items.push({
      productId: 'bolsa_friselina',
      quantity: 30,
      size: detectSize(text, '40x50'),
      bagColor: detectColor(text, 'verde_manzana'),
      handleColor: detectColor(text, 'verde_manzana'),
      printColor: 'blanco',
      notes: 'Sugerido por defecto (mínimo 30 unidades)',
    });
  }

  const missingFields = [];
  if (!schoolOrClient) missingFields.push('Nombre de la escuela, jardín o institución');
  if (!eventDate) missingFields.push('Fecha aproximada del acto o entrega');
  if (!/30\s*x\s*40|40\s*x\s*50|45\s*x\s*60|45\s*x\s*65|40\s*x\s*30|mochi/i.test(text)) {
    missingFields.push('Medida de la bolsa (30x40, 40x50, 45x60, 45x65 o tipo mochi)');
  }
  if (!/manija|cord[oó]n/i.test(text)) {
    missingFields.push('Color de manija (o cordón si es tipo mochi)');
  }
  if (!/estampa/i.test(text)) {
    missingFields.push('Color de estampa');
  }
  if (logoStatus === 'sin_confirmar') {
    missingFields.push('Confirmar si es el logo de siempre o hay alguna variación');
  }

  return {
    schoolOrClient,
    eventDate,
    logoStatus,
    items,
    missingFields,
    confidenceNote:
      'Análisis generado por el motor local de Ecobolsas Corazón Mío (sin consumir API externa).',
  };
}

export function draftReplyLocally(data) {
  const {
    clientName,
    schoolOrClient,
    eventDate,
    items,
    estimatedTotal,
    showEstimatedPrice = true,
    missingFields = [],
    tone = 'calido',
  } = data;

  const greetingTarget = clientName
    ? clientName
    : schoolOrClient
      ? `equipo de ${schoolOrClient}`
      : 'hola';

  const intro =
    tone === 'formal_escuela'
      ? `Estimado/a ${greetingTarget}, ¡gracias por comunicarse con ${BRAND_INFO.name}!`
      : tone === 'seguimiento'
        ? `¡Hola ${greetingTarget}! Te escribimos de ${BRAND_INFO.name} para retomar tu consulta.`
        : `¡Hola ${greetingTarget}! Qué alegría recibir tu consulta en ${BRAND_INFO.name} ("${BRAND_INFO.tagline}").`;

  const itemsText = items.map((item) => `• ${item.quantity} × ${item.label}`).join('\n');

  const dateLine = eventDate
    ? `\nFecha de entrega / acto de referencia: ${eventDate}.`
    : '';

  const priceLine =
    showEstimatedPrice && typeof estimatedTotal === 'number' && estimatedTotal > 0
      ? `\n\nPresupuesto orientativo según lista vigente: $${estimatedTotal.toLocaleString('es-AR')} (sujeto a confirmación final con Marina).`
      : '\n\nEn cuanto nos confirmes los detalles finales, Adri y Marina te pasan la cotización exacta.';

  const missingLine =
    missingFields.length > 0
      ? `\n\nPara avanzar sin demoras, ¿nos podrías confirmar?\n${missingFields
          .map((f) => `- ${f}`)
          .join('\n')}`
      : '';

  const closing = `\n\nTrabajamos desde Río Cuarto con entrega presencial (o envío coordinado) y cobro por ${BRAND_INFO.paymentMethods.toLowerCase()}.\n¡Quedamos a disposición!`;

  return `${intro}\n\nResumen de lo que estuvimos viendo:\n${itemsText}${dateLine}${priceLine}${missingLine}${closing}`;
}
