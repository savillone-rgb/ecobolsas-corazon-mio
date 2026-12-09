import { GoogleGenAI } from '@google/genai';
import { BRAND_INFO, BRAND_SYSTEM_INSTRUCTION } from './brandRules.js';
import { parsedOrderOutputSchema } from './validation.js';
import { parseOrderLocally, draftReplyLocally } from './localFallback.js';

const DEFAULT_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
const AI_TIMEOUT_MS = 12000;

function getApiKey() {
  const key = process.env.GEMINI_API_KEY;
  return typeof key === 'string' && key.trim().length > 10 ? key.trim() : null;
}

export function getAiStatus() {
  const hasKey = Boolean(getApiKey());
  return {
    aiConfigured: hasKey,
    aiMode: hasKey ? 'gemini-api' : 'local-fallback',
    model: hasKey ? DEFAULT_MODEL : 'local-rules-v1',
  };
}

function withTimeout(promise, ms) {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('AI_TIMEOUT')), ms)
    ),
  ]);
}

function extractTextFromInteraction(response) {
  if (typeof response?.output_text === 'string' && response.output_text.trim()) {
    return response.output_text.trim();
  }
  const outputs = response?.outputs;
  if (Array.isArray(outputs)) {
    for (let i = outputs.length - 1; i >= 0; i--) {
      if (outputs[i]?.type === 'text' && typeof outputs[i].text === 'string') {
        return outputs[i].text.trim();
      }
    }
  }
  return '';
}

export async function parseOrderHybrid(rawText) {
  const apiKey = getApiKey();
  if (!apiKey) {
    return {
      mode: 'local-fallback',
      model: 'local-rules-v1',
      data: parseOrderLocally(rawText),
    };
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const prompt = `Analizá la siguiente consulta de pedido para Ecobolsas Corazón Mío y devolvé únicamente JSON válido según el esquema pedido.
Reglas del negocio:
- Un mismo pedido puede tener múltiples ítems con distintos tamaños, colores de bolsa, colores de manija y colores de estampa.
- Las bolsas son apaisadas (más anchas que altas). Mínimo sugerido 30 unidades.
- Productos permitidos en productId: "bolsa_friselina", "mochila", "combo_egresados", "diplomas", "libritos", "medallas", "tapa_carpeta", "etiquetas", "servicio_fotografo".
- Medidas permitidas en size: "30x40", "40x50", "45x60", "45x65", "40x30_mochi", "N/A".
- Colores de friselina: "marfil", "rojo", "verde_manzana", "verde_clinico", "azul_francia", "naranja", "violeta", "negro", "blanco", "amarillo", "multicolor".
- Si la bolsa o manija es "multicolor", printColor debe ser "blanco".
- logoStatus: "siempre" (logo de siempre), "variacion" (tiene variación) o "sin_confirmar".
Consulta del cliente:
"""
${rawText}
"""`;

    const response = await withTimeout(
      ai.interactions.create({
        model: DEFAULT_MODEL,
        system_instruction: BRAND_SYSTEM_INSTRUCTION,
        input: prompt,
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              schoolOrClient: { type: 'string' },
              eventDate: { type: 'string' },
              logoStatus: { type: 'string' },
              items: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    productId: { type: 'string' },
                    quantity: { type: 'integer' },
                    size: { type: 'string' },
                    bagColor: { type: 'string' },
                    handleColor: { type: 'string' },
                    printColor: { type: 'string' },
                    notes: { type: 'string' },
                  },
                  required: ['productId', 'quantity'],
                },
              },
              missingFields: {
                type: 'array',
                items: { type: 'string' },
              },
              confidenceNote: { type: 'string' },
            },
            required: ['items', 'missingFields'],
          },
        },
      }),
      AI_TIMEOUT_MS
    );

    const rawJson = extractTextFromInteraction(response);
    const parsedJson = JSON.parse(rawJson);
    const validated = parsedOrderOutputSchema.parse(parsedJson);

    return {
      mode: 'gemini-api',
      model: DEFAULT_MODEL,
      data: validated,
    };
  } catch {
    return {
      mode: 'local-fallback',
      model: 'local-rules-v1',
      fallbackNotice:
        'No se pudo contactar a Gemini API o la cuota no está disponible; se usó el motor local de respaldo.',
      data: parseOrderLocally(rawText),
    };
  }
}

export async function draftReplyHybrid(orderPayload) {
  const apiKey = getApiKey();
  if (!apiKey) {
    return {
      mode: 'local-fallback',
      model: 'local-rules-v1',
      reply: draftReplyLocally(orderPayload),
    };
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const prompt = `Redactá un mensaje de respuesta listo para enviar por WhatsApp en nombre de ${BRAND_INFO.name}.
Tono solicitado: ${orderPayload.tone}.
Datos del pedido:
- Cliente / Escuela: ${orderPayload.clientName || orderPayload.schoolOrClient || 'No especificado'}
- Fecha de evento/entrega: ${orderPayload.eventDate || 'A confirmar'}
- Ítems: ${orderPayload.items.map((i) => `${i.quantity}x ${i.label}`).join(', ')}
- Presupuesto orientativo: ${
      orderPayload.showEstimatedPrice && orderPayload.estimatedTotal
        ? `$${orderPayload.estimatedTotal.toLocaleString('es-AR')} (orientativo, sujeto a confirmación)`
        : 'No incluir precio numérico aún'
    }
- Datos faltantes a preguntar: ${
      orderPayload.missingFields?.length
        ? orderPayload.missingFields.join('; ')
        : 'Ninguno'
    }

Devolvé únicamente el texto final del mensaje de WhatsApp, sin explicaciones previas ni comillas.`;

    const response = await withTimeout(
      ai.interactions.create({
        model: DEFAULT_MODEL,
        system_instruction: BRAND_SYSTEM_INSTRUCTION,
        input: prompt,
        store: false,
      }),
      AI_TIMEOUT_MS
    );

    const text = extractTextFromInteraction(response);
    if (!text) {
      throw new Error('EMPTY_AI_RESPONSE');
    }

    return {
      mode: 'gemini-api',
      model: DEFAULT_MODEL,
      reply: text,
    };
  } catch {
    return {
      mode: 'local-fallback',
      model: 'local-rules-v1',
      fallbackNotice:
        'Se utilizó la plantilla inteligente local de Ecobolsas Corazón Mío.',
      reply: draftReplyLocally(orderPayload),
    };
  }
}
