import React, { useState } from 'react';
import {
  Sparkles,
  Send,
  Plus,
  Trash2,
  Upload,
  AlertCircle,
  CheckCircle2,
  BookmarkPlus,
  Copy,
  Check,
  AlertTriangle,
} from 'lucide-react';
import {
  BRAND,
  MIN_BAG_UNITS,
  PRODUCTS,
  BAG_SIZES,
  FABRIC_COLORS,
  PRINT_COLORS,
  calculateOrderTotal,
  getProductInfo,
  getProductLabel,
  getColorInfo,
  getPrintColorInfo,
  getSizeInfo,
  buildWhatsAppUrl,
} from '../data/catalog';
import { validateSafeImageFile } from '../utils/fileSecurity';
import BagPreview from './BagPreview';

const EXAMPLE_PROMPTS = [
  'Jardín Tallerato: 70 bolsas rojas con manijas amarillas y estampa blanca de 40x50, y 30 bolsas amarillas con manijas rojas y estampa roja de 30x40, y 10 mochilas de 40x30 rojas con cordón amarillo. Logo de siempre, para el 15/12.',
  'Escuela Sarmiento: 50 combos egresados en azul Francia con estampa blanca, 50 libritos con foto y 50 servicios de fotógrafo para el 18/12.',
  'Instituto San Martín: 40 bolsas multicolor con manijas multicolor, 40 diplomas, 40 medallas y 40 tapas de carpeta. Hay variación en el logo.',
];

const DEFAULT_ITEM = {
  productId: 'bolsa_friselina',
  quantity: 40,
  size: '40x50',
  bagColor: 'verde_manzana',
  handleColor: 'verde_manzana',
  printColor: 'blanco',
  notes: '',
};

export default function PortalClientes({ pricing, onSaveOrder }) {
  const [freeText, setFreeText] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiFeedback, setAiFeedback] = useState(null);

  const [schoolOrClient, setSchoolOrClient] = useState('');
  const [clientName, setClientName] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [logoStatus, setLogoStatus] = useState('siempre');
  const [items, setItems] = useState([{ ...DEFAULT_ITEM }]);
  const [previewIndex, setPreviewIndex] = useState(0);
  const [missingFields, setMissingFields] = useState([]);

  const [crestDataUrl, setCrestDataUrl] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [savedNotice, setSavedNotice] = useState('');
  const [copiedMsg, setCopiedMsg] = useState(false);

  const estimatedTotal = calculateOrderTotal(items, pricing);
  const totalBagUnits = items
    .filter((i) => getProductInfo(i.productId).category === 'bolsas')
    .reduce((acc, i) => acc + (Number(i.quantity) || 0), 0);
  const hasBags = items.some((i) => getProductInfo(i.productId).category === 'bolsas');
  const belowMinimum = hasBags && totalBagUnits < MIN_BAG_UNITS;

  const previewItem =
    items[previewIndex] ||
    items.find((i) => getProductInfo(i.productId).supportsPreview) ||
    items[0] ||
    DEFAULT_ITEM;

  async function handleAnalyzeText() {
    if (freeText.trim().length < 5) {
      setAiFeedback({
        type: 'error',
        message: 'Escribí al menos una frase corta describiendo el pedido.',
      });
      return;
    }

    setAiLoading(true);
    setAiFeedback(null);

    try {
      const res = await fetch('/api/ai/parse-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: freeText }),
      });

      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload.error || 'No se pudo interpretar la consulta.');
      }

      const d = payload.data;
      if (d.schoolOrClient) setSchoolOrClient(d.schoolOrClient);
      if (d.eventDate) setEventDate(d.eventDate);
      if (d.logoStatus) setLogoStatus(d.logoStatus);
      if (Array.isArray(d.items) && d.items.length > 0) {
        setItems(d.items);
        setPreviewIndex(0);
      }
      setMissingFields(Array.isArray(d.missingFields) ? d.missingFields : []);

      setAiFeedback({
        type: 'success',
        mode: payload.mode,
        model: payload.model,
        message:
          payload.mode === 'gemini-api'
            ? 'Pedido interpretado con Gemini API y cargado en el cotizador.'
            : 'Pedido interpretado con el motor inteligente local y cargado en el cotizador.',
      });
    } catch (err) {
      setAiFeedback({
        type: 'error',
        message: err.message || 'Error al analizar la consulta.',
      });
    } finally {
      setAiLoading(false);
    }
  }

  async function handleCrestUpload(e) {
    setUploadError('');
    const file = e.target.files?.[0];
    if (!file) return;

    const result = await validateSafeImageFile(file);
    if (!result.ok) {
      setUploadError(result.error);
      e.target.value = '';
      return;
    }

    setCrestDataUrl(result.dataUrl);
  }

  function handleAddItem() {
    setItems((prev) => [...prev, { ...DEFAULT_ITEM, quantity: 30 }]);
  }

  function handleUpdateItem(index, field, value) {
    setItems((prev) =>
      prev.map((item, idx) => {
        if (idx !== index) return item;

        if (field === 'quantity') {
          const parsed = Math.max(1, Math.min(10000, Number(value) || 1));
          return { ...item, quantity: parsed };
        }

        if (field === 'productId') {
          const prod = getProductInfo(value);
          const nextSize =
            value === 'mochila'
              ? '40x30_mochi'
              : prod.fixedSize
                ? prod.fixedSize
                : prod.supportsSizeAndColors
                  ? item.size === 'N/A' || item.size === '40x30_mochi'
                    ? '40x50'
                    : item.size
                  : 'N/A';
          return { ...item, productId: value, size: nextSize };
        }

        if (field === 'bagColor' || field === 'handleColor') {
          const updated = { ...item, [field]: value };
          if (updated.bagColor === 'multicolor' || updated.handleColor === 'multicolor') {
            updated.printColor = 'blanco';
          }
          return updated;
        }

        return { ...item, [field]: value };
      })
    );
  }

  function handleRemoveItem(index) {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, idx) => idx !== index));
    if (previewIndex >= index && previewIndex > 0) {
      setPreviewIndex((p) => p - 1);
    }
  }

  function buildWhatsAppMessage() {
    const logoLabel =
      logoStatus === 'siempre'
        ? 'Logo de siempre'
        : logoStatus === 'variacion'
          ? 'Tiene variación de logo'
          : 'A confirmar si es el logo de siempre';

    const itemLines = items.map((i) => {
      const prod = getProductInfo(i.productId);
      if (prod.supportsSizeAndColors) {
        const sizeLabel = getSizeInfo(i.size).label.split(' (')[0];
        const bagLabel = getColorInfo(i.bagColor).label.split(' (')[0];
        const handleLabel = getColorInfo(i.handleColor).label.split(' (')[0];
        const printLabel = getPrintColorInfo(i.printColor).label;
        const handleWord = i.productId === 'mochila' ? 'cordón' : 'manija';
        return `- ${i.quantity} × ${prod.label} (${sizeLabel}) | Bolsa: ${bagLabel}, ${handleWord}: ${handleLabel}, ${printLabel}`;
      }
      return `- ${i.quantity} × ${prod.label}`;
    });

    const lines = [
      `¡Hola ${BRAND.name}! Quiero consultar por un pedido:`,
      schoolOrClient ? `• Institución / Cliente: ${schoolOrClient}` : null,
      clientName ? `• Contacto: ${clientName}` : null,
      eventDate ? `• Fecha estimada de entrega/acto: ${eventDate}` : null,
      `• Logo: ${logoLabel}`,
      '',
      'Detalle del pedido (bolsas apaisadas):',
      ...itemLines,
      '',
      `Presupuesto orientativo: $${estimatedTotal.toLocaleString('es-AR')} (sujeto a confirmación final con Marina).`,
    ].filter((l) => l !== null);

    return lines.join('\n');
  }

  function saveOrderRecord(silent = false) {
    const newOrder = {
      id: `ord-${Date.now()}`,
      createdAt: new Date().toISOString(),
      isDemo: false,
      schoolOrClient: schoolOrClient.trim() || 'Consulta web sin institución',
      clientName: clientName.trim() || 'Cliente web',
      eventDate: eventDate.trim() || 'A confirmar',
      reminderDate: '',
      logoStatus,
      bagStatus: 'confirmado',
      graphicStatus: 'info_recibida',
      items,
      missingFields,
      notes: freeText.trim() ? `Consulta original: "${freeText.trim()}"` : '',
      logs: [
        {
          id: `log-${Date.now()}`,
          date: new Date().toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit' }),
          person: 'Portal Web',
          detail: 'Consulta registrada desde el cotizador',
        },
      ],
    };
    onSaveOrder(newOrder);
    if (!silent) {
      setSavedNotice('Pedido guardado en el Panel Marina & Adri.');
      setTimeout(() => setSavedNotice(''), 4000);
    }
  }

  function handleCopyMessage() {
    navigator.clipboard?.writeText(buildWhatsAppMessage());
    setCopiedMsg(true);
    setTimeout(() => setCopiedMsg(false), 2000);
  }

  return (
    <div className="space-y-6">
      {/* Bloque 1: Asistente IA en lenguaje natural */}
      <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
        <div className="mb-3">
          <h2 className="font-display flex items-center gap-2 text-lg font-bold text-[#2a3c28]">
            <Sparkles className="h-5 w-5 text-[#7b5334]" />
            Asistente IA de Pedidos (Modo Híbrido)
          </h2>
          <p className="text-sm text-stone-600">
            Pegá o escribí la consulta aunque tenga distintos tamaños, colores de bolsa, manija y estampa. La IA arma cada ítem automáticamente.
          </p>
        </div>

        <div className="mb-3 flex flex-wrap gap-2">
          {EXAMPLE_PROMPTS.map((example, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setFreeText(example)}
              className="rounded-full border border-stone-200 bg-[#faf8f5] px-3 py-1 text-xs font-medium text-stone-700 transition hover:border-[#3b5238] hover:text-[#2a3c28]"
            >
              Ejemplo {idx + 1}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <textarea
            value={freeText}
            onChange={(e) => setFreeText(e.target.value)}
            maxLength={2000}
            rows={3}
            placeholder="Ej: Jardín Tallerato: 70 bolsas rojas c/ manijas amarillas y estampa blanca de 40x50, y 30 amarillas de 30x40..."
            className="w-full rounded-xl border border-stone-300 bg-[#faf8f5] p-3 text-sm text-stone-900 placeholder:text-stone-400 focus:border-[#3b5238] focus:outline-none focus:ring-2 focus:ring-[#3b5238]/20"
          />
          <button
            type="button"
            onClick={handleAnalyzeText}
            disabled={aiLoading}
            className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#3b5238] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#2a3c28] disabled:opacity-60 sm:w-48"
          >
            <Sparkles className="h-4 w-4" />
            {aiLoading ? 'Analizando...' : 'Interpretar pedido'}
          </button>
        </div>

        {aiFeedback && (
          <div
            className={`mt-3 flex items-start gap-2 rounded-xl border p-3 text-sm ${
              aiFeedback.type === 'error'
                ? 'border-red-200 bg-red-50 text-red-800'
                : 'border-emerald-200 bg-emerald-50 text-emerald-900'
            }`}
          >
            {aiFeedback.type === 'error' ? (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <div>
              <p className="font-medium">{aiFeedback.message}</p>
              {aiFeedback.mode && (
                <p className="text-xs opacity-80">
                  Motor utilizado: {aiFeedback.mode} ({aiFeedback.model})
                </p>
              )}
            </div>
          </div>
        )}

        {missingFields.length > 0 && (
          <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            <p className="font-semibold">Datos que el pedido debe aclarar:</p>
            <ul className="mt-1 list-disc pl-4">
              {missingFields.map((field, idx) => (
                <li key={idx}>{field}</li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Bloque 2: Configurador multi-variante + Previsualizador apaisado */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-5 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-lg font-bold text-[#2a3c28]">
              Configurador del Pedido
            </h3>
            <span className="rounded-full bg-stone-100 px-2.5 py-1 text-[11px] font-semibold text-stone-700">
              Mínimo en bolsas: {MIN_BAG_UNITS} unidades
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-600">
                Escuela / Jardín / Institución
              </label>
              <input
                type="text"
                value={schoolOrClient}
                onChange={(e) => setSchoolOrClient(e.target.value)}
                maxLength={120}
                placeholder="Ej: Jardín Tallerato"
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-[#3b5238] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-600">
                Persona de contacto
              </label>
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                maxLength={120}
                placeholder="Ej: Seño Laura / Cooperadora"
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-[#3b5238] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-600">
                Fecha estimada de acto / entrega
              </label>
              <input
                type="text"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                maxLength={80}
                placeholder="Ej: 15/12/2026"
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-[#3b5238] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-stone-600">
                Logo institucional
              </label>
              <select
                value={logoStatus}
                onChange={(e) => setLogoStatus(e.target.value)}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-[#3b5238] focus:outline-none"
              >
                <option value="siempre">Es el logo de siempre</option>
                <option value="variacion">Hay alguna variación</option>
                <option value="sin_confirmar">A confirmar</option>
              </select>
            </div>
          </div>

          {/* Subida segura de escudo */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-stone-600">
              Escudo / Logo para previsualizar (opcional - PNG, JPG o WEBP hasta 10 MB; se ajusta a 1600 px)
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-stone-300 bg-[#faf8f5] px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100">
                <Upload className="h-4 w-4 text-[#3b5238]" />
                Subir imagen del escudo
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleCrestUpload}
                  className="hidden"
                />
              </label>
              {crestDataUrl && (
                <button
                  type="button"
                  onClick={() => setCrestDataUrl('')}
                  className="text-xs font-medium text-red-700 hover:underline"
                >
                  Quitar escudo
                </button>
              )}
            </div>
            {uploadError && (
              <p className="mt-1.5 text-xs font-medium text-red-700">{uploadError}</p>
            )}
          </div>

          {/* Líneas del pedido (multi-color / multi-medida / multi-producto) */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-xs font-semibold text-stone-600">
                Productos y variantes del pedido (tocá una línea para previsualizarla)
              </label>
              <button
                type="button"
                onClick={handleAddItem}
                className="inline-flex items-center gap-1 rounded-lg bg-[#e8efe7] px-2.5 py-1 text-xs font-semibold text-[#2a3c28] hover:bg-[#d8e6d6]"
              >
                <Plus className="h-3.5 w-3.5" />
                Agregar línea
              </button>
            </div>

            <div className="space-y-3">
              {items.map((item, idx) => {
                const prod = getProductInfo(item.productId);
                const isSelected = previewIndex === idx;
                const isMulticolor =
                  item.bagColor === 'multicolor' || item.handleColor === 'multicolor';

                return (
                  <div
                    key={idx}
                    onClick={() => setPreviewIndex(idx)}
                    className={`cursor-pointer rounded-xl border p-3 transition ${
                      isSelected
                        ? 'border-[#3b5238] bg-[#e8efe7]/35 ring-1 ring-[#3b5238]/30'
                        : 'border-stone-200 bg-[#faf8f5]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={item.productId}
                        onChange={(e) => handleUpdateItem(idx, 'productId', e.target.value)}
                        className="min-w-[200px] flex-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-sm font-medium"
                      >
                        {PRODUCTS.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.label}
                          </option>
                        ))}
                      </select>

                      <div className="flex items-center gap-1.5">
                        <span className="text-xs text-stone-500">Cant.</span>
                        <input
                          type="number"
                          min={1}
                          max={10000}
                          value={item.quantity}
                          onChange={(e) => handleUpdateItem(idx, 'quantity', e.target.value)}
                          className="w-20 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-sm font-semibold"
                        />
                      </div>

                      {items.length > 1 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveItem(idx);
                          }}
                          aria-label="Eliminar producto"
                          className="rounded-lg p-1.5 text-stone-500 hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>

                    {prod.supportsSizeAndColors && (
                      <div className="mt-2.5 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                        <div>
                          <label className="mb-0.5 block text-[11px] font-medium text-stone-500">
                            Medida
                          </label>
                          <select
                            value={item.size}
                            disabled={Boolean(prod.fixedSize) || item.productId === 'mochila'}
                            onChange={(e) => handleUpdateItem(idx, 'size', e.target.value)}
                            className="w-full rounded-lg border border-stone-300 bg-white px-2 py-1 text-xs disabled:bg-stone-100"
                          >
                            {BAG_SIZES.map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="mb-0.5 block text-[11px] font-medium text-stone-500">
                            Color bolsa
                          </label>
                          <select
                            value={item.bagColor}
                            onChange={(e) => handleUpdateItem(idx, 'bagColor', e.target.value)}
                            className="w-full rounded-lg border border-stone-300 bg-white px-2 py-1 text-xs"
                          >
                            {FABRIC_COLORS.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="mb-0.5 block text-[11px] font-medium text-stone-500">
                            {item.productId === 'mochila' ? 'Color cordón' : 'Color manija'}
                          </label>
                          <select
                            value={item.handleColor}
                            onChange={(e) => handleUpdateItem(idx, 'handleColor', e.target.value)}
                            className="w-full rounded-lg border border-stone-300 bg-white px-2 py-1 text-xs"
                          >
                            {FABRIC_COLORS.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="mb-0.5 block text-[11px] font-medium text-stone-500">
                            Color estampa
                          </label>
                          <select
                            value={isMulticolor ? 'blanco' : item.printColor}
                            disabled={isMulticolor}
                            onChange={(e) => handleUpdateItem(idx, 'printColor', e.target.value)}
                            className="w-full rounded-lg border border-stone-300 bg-white px-2 py-1 text-xs disabled:bg-stone-100"
                          >
                            {PRINT_COLORS.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {belowMinimum && (
              <div className="mt-2 flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" />
                <span>
                  El total de bolsas actual es <strong>{totalBagUnits}</strong>. El mínimo habitual de producción es de <strong>{MIN_BAG_UNITS} unidades</strong>.
                </span>
              </div>
            )}
          </div>

          {/* Resumen económico + Acciones */}
          <div className="rounded-xl border border-[#3b5238]/20 bg-[#e8efe7]/60 p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#2a3c28]">
                  Presupuesto orientativo
                </p>
                <p className="text-xs text-stone-600">
                  Sujeto a confirmación final con Marina · Cobro: efectivo o transferencia
                </p>
              </div>
              <p className="font-display text-2xl font-bold text-[#2a3c28]">
                ${estimatedTotal.toLocaleString('es-AR')}
              </p>
            </div>

            <div className="mt-4 flex flex-wrap gap-2.5">
              <a
                href={buildWhatsAppUrl(buildWhatsAppMessage())}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => saveOrderRecord(true)}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#3b5238] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2a3c28]"
              >
                <Send className="h-4 w-4" />
                Enviar consulta a WhatsApp
              </a>

              <button
                type="button"
                onClick={handleCopyMessage}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-stone-700 transition hover:bg-stone-50"
              >
                {copiedMsg ? <Check className="h-4 w-4 text-emerald-700" /> : <Copy className="h-4 w-4" />}
                {copiedMsg ? 'Copiado' : 'Copiar mensaje'}
              </button>

              <button
                type="button"
                onClick={() => saveOrderRecord(false)}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#7b5334] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#7b5334] transition hover:bg-[#f3ece5]"
              >
                <BookmarkPlus className="h-4 w-4" />
                Guardar en Panel
              </button>
            </div>

            {savedNotice && (
              <p className="mt-2 text-xs font-semibold text-emerald-800">
                ✓ {savedNotice}
              </p>
            )}
          </div>
        </div>

        <div className="lg:col-span-5">
          <BagPreview
            productId={previewItem.productId}
            bagColor={previewItem.bagColor || 'verde_manzana'}
            handleColor={previewItem.handleColor || 'verde_manzana'}
            printColor={previewItem.printColor || 'blanco'}
            size={previewItem.size || '40x50'}
            schoolOrClient={schoolOrClient}
            crestDataUrl={crestDataUrl}
            productLabel={getProductLabel(previewItem.productId)}
          />
        </div>
      </div>
    </div>
  );
}
