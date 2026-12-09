import { z } from 'zod';

export const ALLOWED_PRODUCT_IDS = [
  'bolsa_friselina',
  'mochila',
  'combo_egresados',
  'diplomas',
  'libritos',
  'medallas',
  'tapa_carpeta',
  'etiquetas',
  'servicio_fotografo',
];

export const ALLOWED_SIZES = ['30x40', '40x50', '45x60', '45x65', '40x30_mochi', 'N/A'];

export const parseOrderRequestSchema = z.object({
  text: z
    .string({ required_error: 'El texto del pedido es obligatorio.' })
    .trim()
    .min(5, 'Escribí al menos 5 caracteres para interpretar el pedido.')
    .max(2000, 'El texto no puede superar los 2000 caracteres.'),
});

export const parsedOrderOutputSchema = z.object({
  schoolOrClient: z.string().max(120).default(''),
  eventDate: z.string().max(80).default(''),
  logoStatus: z.enum(['siempre', 'variacion', 'sin_confirmar']).default('sin_confirmar'),
  items: z
    .array(
      z.object({
        productId: z.enum(ALLOWED_PRODUCT_IDS),
        quantity: z.number().int().min(1).max(10000),
        size: z.string().max(30).default('40x50'),
        bagColor: z.string().max(40).default('verde_manzana'),
        handleColor: z.string().max(40).default('verde_manzana'),
        printColor: z.string().max(40).default('blanco'),
        notes: z.string().max(200).default(''),
      })
    )
    .max(15),
  missingFields: z.array(z.string().max(140)).max(10),
  confidenceNote: z.string().max(240).default(''),
});

export const draftReplyRequestSchema = z.object({
  clientName: z.string().trim().max(120).optional().default(''),
  schoolOrClient: z.string().trim().max(120).optional().default(''),
  eventDate: z.string().trim().max(80).optional().default(''),
  items: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(160),
        quantity: z.number().int().min(1).max(10000),
      })
    )
    .min(1, 'Agregá al menos un producto para redactar la respuesta.')
    .max(15),
  estimatedTotal: z.number().min(0).max(100000000).optional(),
  showEstimatedPrice: z.boolean().optional().default(true),
  missingFields: z.array(z.string().trim().max(140)).max(10).optional().default([]),
  tone: z.enum(['calido', 'formal_escuela', 'seguimiento']).optional().default('calido'),
});
