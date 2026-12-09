import React, { useState } from 'react';
import {
  MessageSquareText,
  Copy,
  Send,
  Trash2,
  Download,
  RotateCcw,
  Sparkles,
  Check,
  Scissors,
  CalendarDays,
  Wallet,
  ClipboardCheck,
  Plus,
} from 'lucide-react';
import {
  BAG_STAGES,
  GRAPHIC_STAGES,
  calculateOrderTotal,
  calculateRollYieldForOrder,
  calculateOrderEconomics,
  getProductInfo,
  getProductLabel,
  getColorInfo,
  getSizeInfo,
  buildWhatsAppUrl,
} from '../data/catalog';

const SUBVIEWS = [
  { id: 'tablero', label: 'Tablero & WhatsApp', icon: MessageSquareText },
  { id: 'bitacora', label: 'Control de Taller', icon: ClipboardCheck },
  { id: 'rentabilidad', label: 'Planilla Económica', icon: Wallet },
  { id: 'calendario', label: 'Calendario & Recordatorios', icon: CalendarDays },
];

export default function PanelInterno({
  orders,
  pricing,
  onUpdateOrder,
  onDeleteOrder,
  onResetSamples,
  onImportOrders,
}) {
  const [subview, setSubview] = useState('tablero');
  const [stageFilter, setStageFilter] = useState('todos');
  const [selectedOrderId, setSelectedOrderId] = useState(orders[0]?.id || '');

  // Redactor IA
  const [replyTone, setReplyTone] = useState('calido');
  const [includePrice, setIncludePrice] = useState(true);
  const [draftLoading, setDraftLoading] = useState(false);
  const [draftResult, setDraftResult] = useState(null);
  const [copied, setCopied] = useState(false);

  // Nuevo movimiento en bitácora
  const [logDate, setLogDate] = useState(
    new Date().toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit' })
  );
  const [logPerson, setLogPerson] = useState('Adri');
  const [logDetail, setLogDetail] = useState('');

  const selectedOrder =
    orders.find((o) => o.id === selectedOrderId) || orders[0] || null;

  const filteredOrders =
    stageFilter === 'todos'
      ? orders
      : orders.filter(
          (o) => o.bagStatus === stageFilter || o.graphicStatus === stageFilter
        );

  // Métricas globales de taller
  const globalYield = orders.reduce(
    (acc, ord) => {
      const y = calculateRollYieldForOrder(ord.items);
      return {
        totalBags: acc.totalBags + y.totalBags,
        totalRolls: acc.totalRolls + y.totalRolls,
        totalStrips: acc.totalStrips + y.totalStrips,
      };
    },
    { totalBags: 0, totalRolls: 0, totalStrips: 0 }
  );

  async function handleGenerateReply() {
    if (!selectedOrder) return;
    setDraftLoading(true);
    setDraftResult(null);

    try {
      const total = calculateOrderTotal(selectedOrder.items, pricing);

      const res = await fetch('/api/ai/draft-reply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientName: selectedOrder.clientName || '',
          schoolOrClient: selectedOrder.schoolOrClient || '',
          eventDate: selectedOrder.eventDate || '',
          items: selectedOrder.items.map((i) => ({
            label: `${getProductLabel(i.productId)} (${i.size || 'estándar'})`,
            quantity: Number(i.quantity) || 1,
          })),
          estimatedTotal: total,
          showEstimatedPrice: includePrice,
          missingFields: selectedOrder.missingFields || [],
          tone: replyTone,
        }),
      });

      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload.error || 'No se pudo generar el mensaje.');
      }

      setDraftResult({
        reply: payload.reply,
        mode: payload.mode,
        model: payload.model,
      });
    } catch (err) {
      setDraftResult({
        error: err.message || 'Error al redactar la respuesta.',
      });
    } finally {
      setDraftLoading(false);
    }
  }

  function handleCopyReply() {
    if (!draftResult?.reply) return;
    navigator.clipboard?.writeText(draftResult.reply);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleAddLog(e) {
    e.preventDefault();
    if (!selectedOrder || !logDetail.trim()) return;
    const newLog = {
      id: `log-${Date.now()}`,
      date: logDate.trim() || 'Hoy',
      person: logPerson.trim() || 'Taller',
      detail: logDetail.trim(),
    };
    const currentLogs = Array.isArray(selectedOrder.logs) ? selectedOrder.logs : [];
    onUpdateOrder(selectedOrder.id, { logs: [newLog, ...currentLogs] });
    setLogDetail('');
  }

  function handleExportJson() {
    const blob = new Blob([JSON.stringify(orders, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ecobolsas-pedidos-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleImportJson(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '[]'));
        if (Array.isArray(parsed)) {
          onImportOrders(parsed);
        }
      } catch {
        // Ignorar JSON inválido
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  return (
    <div className="space-y-6">
      {/* Métricas operativas Marina & Adri */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
            Pedidos activos
          </p>
          <p className="font-display mt-1 text-2xl font-bold text-[#2a3c28]">
            {orders.length}
          </p>
          <p className="text-xs text-stone-500">Seguimiento Marina & Adri ("la multi")</p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
            Bolsas / Mochilas / Combos
          </p>
          <p className="font-display mt-1 text-2xl font-bold text-[#7b5334]">
            {globalYield.totalBags} u.
          </p>
          <p className="text-xs text-stone-500">
            {globalYield.totalStrips} tiras estimadas según rinde real
          </p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
            Consumo estimado de rollos
          </p>
          <p className="font-display mt-1 flex items-center gap-2 text-2xl font-bold text-[#2a3c28]">
            <Scissors className="h-5 w-5 text-[#3b5238]" />
            {globalYield.totalRolls.toFixed(2)} rollos
          </p>
          <p className="text-xs text-stone-500">30×40 (216/r) · 40×50 (141/r) · 45×65 (118/r)</p>
        </div>
      </div>

      {/* Sub-navegación del Panel + Export/Import */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white p-3 shadow-sm">
        <div className="flex flex-wrap gap-1.5">
          {SUBVIEWS.map((sv) => {
            const Icon = sv.icon;
            const active = subview === sv.id;
            return (
              <button
                key={sv.id}
                type="button"
                onClick={() => setSubview(sv.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? 'bg-[#3b5238] text-white'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {sv.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50"
          >
            <Download className="h-3.5 w-3.5" />
            Exportar
          </button>
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-50">
            Importar
            <input
              type="file"
              accept="application/json,.json"
              onChange={handleImportJson}
              className="hidden"
            />
          </label>
          <button
            type="button"
            onClick={onResetSamples}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs font-semibold text-stone-600 hover:bg-stone-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Ejemplos
          </button>
        </div>
      </div>

      {/* SUBVISTA 1: TABLERO & WHATSAPP */}
      {subview === 'tablero' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setStageFilter('todos')}
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                stageFilter === 'todos'
                  ? 'bg-[#7b5334] text-white'
                  : 'bg-white border border-stone-200 text-stone-700'
              }`}
            >
              Todos ({orders.length})
            </button>
            {BAG_STAGES.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setStageFilter(st.id)}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  stageFilter === st.id
                    ? 'bg-[#7b5334] text-white'
                    : 'bg-white border border-stone-200 text-stone-700'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-7">
              {filteredOrders.map((order) => {
                const isSelected = selectedOrder?.id === order.id;
                const hasBags = order.items.some(
                  (i) => getProductInfo(i.productId).category === 'bolsas'
                );
                const hasGraphics = order.items.some(
                  (i) => getProductInfo(i.productId).category === 'grafica'
                );
                const bagStageObj =
                  BAG_STAGES.find((s) => s.id === order.bagStatus) || BAG_STAGES[0];
                const graphicStageObj =
                  GRAPHIC_STAGES.find((s) => s.id === order.graphicStatus) ||
                  GRAPHIC_STAGES[0];

                const total = calculateOrderTotal(order.items, pricing);
                const y = calculateRollYieldForOrder(order.items);

                return (
                  <div
                    key={order.id}
                    onClick={() => setSelectedOrderId(order.id)}
                    className={`cursor-pointer rounded-2xl border bg-white p-4 shadow-sm transition ${
                      isSelected
                        ? 'border-[#3b5238] ring-2 ring-[#3b5238]/15'
                        : 'border-stone-200 hover:border-stone-300'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-stone-900">
                            {order.schoolOrClient}
                          </h4>
                          {order.isDemo && (
                            <span className="rounded bg-stone-100 px-1.5 py-0.5 text-[10px] font-medium text-stone-600">
                              Ejemplo
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-stone-500">
                          Contacto: {order.clientName || 'Sin especificar'} · Entrega:{' '}
                          {order.eventDate || 'A confirmar'}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-1">
                        {hasBags && (
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${bagStageObj.badgeClass}`}
                          >
                            Bolsas: {bagStageObj.label}
                          </span>
                        )}
                        {hasGraphics && (
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${graphicStageObj.badgeClass}`}
                          >
                            Gráfica: {graphicStageObj.label}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {order.items.map((it, idx) => {
                        const prod = getProductInfo(it.productId);
                        const detail = prod.supportsSizeAndColors
                          ? ` (${getSizeInfo(it.size).label.split(' (')[0]} · ${getColorInfo(it.bagColor).label.split(' (')[0]})`
                          : '';
                        return (
                          <span
                            key={idx}
                            className="rounded-lg border border-stone-200 bg-[#faf8f5] px-2.5 py-1 text-xs font-medium text-stone-700"
                          >
                            {it.quantity} × {prod.label}
                            {detail}
                          </span>
                        );
                      })}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-3">
                      <div className="flex flex-wrap items-center gap-3 text-xs text-stone-600">
                        <span>
                          Total: <strong>${total.toLocaleString('es-AR')}</strong>
                        </span>
                        {y.totalBags > 0 && (
                          <span>
                            Rinde: <strong>{y.totalRolls.toFixed(2)} rollos</strong> ({y.totalStrips} tiras)
                          </span>
                        )}
                      </div>

                      <div
                        className="flex flex-wrap items-center gap-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {hasBags && (
                          <select
                            value={order.bagStatus || 'confirmado'}
                            onChange={(e) =>
                              onUpdateOrder(order.id, { bagStatus: e.target.value })
                            }
                            aria-label="Etapa bolsas"
                            className="rounded-lg border border-stone-300 bg-white px-2 py-1 text-xs font-medium"
                          >
                            {BAG_STAGES.map((s) => (
                              <option key={s.id} value={s.id}>
                                Bolsas: {s.label}
                              </option>
                            ))}
                          </select>
                        )}
                        {hasGraphics && (
                          <select
                            value={order.graphicStatus || 'info_recibida'}
                            onChange={(e) =>
                              onUpdateOrder(order.id, { graphicStatus: e.target.value })
                            }
                            aria-label="Etapa gráfica"
                            className="rounded-lg border border-stone-300 bg-white px-2 py-1 text-xs font-medium"
                          >
                            {GRAPHIC_STAGES.map((s) => (
                              <option key={s.id} value={s.id}>
                                Gráfica: {s.label}
                              </option>
                            ))}
                          </select>
                        )}
                        <button
                          type="button"
                          onClick={() => onDeleteOrder(order.id)}
                          aria-label="Eliminar pedido"
                          className="rounded-lg p-1.5 text-stone-400 hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Redactor WhatsApp */}
            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm lg:col-span-5">
              <h3 className="font-display flex items-center gap-2 text-lg font-bold text-[#2a3c28]">
                <MessageSquareText className="h-5 w-5 text-[#7b5334]" />
                Redactor WhatsApp (Biblia de Marca)
              </h3>
              <p className="mt-1 text-xs text-stone-600">
                Seleccioná un pedido para redactar una respuesta lista para enviar.
              </p>

              {selectedOrder ? (
                <div className="mt-4 space-y-4">
                  <div className="rounded-xl border border-stone-200 bg-[#faf8f5] p-3 text-xs text-stone-700">
                    <p className="font-semibold text-stone-900">
                      Pedido: {selectedOrder.schoolOrClient}
                    </p>
                    <p className="mt-0.5">
                      {selectedOrder.items
                        .map((i) => `${i.quantity} × ${getProductLabel(i.productId)}`)
                        .join(' + ')}
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-stone-600">
                        Tono del mensaje
                      </label>
                      <select
                        value={replyTone}
                        onChange={(e) => setReplyTone(e.target.value)}
                        className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-xs font-medium"
                      >
                        <option value="calido">Cálido artesanal</option>
                        <option value="formal_escuela">Formal para dirección/escuela</option>
                        <option value="seguimiento">Seguimiento de consulta</option>
                      </select>
                    </div>

                    <label className="flex items-center gap-2 self-end rounded-lg border border-stone-200 px-3 py-2 text-xs font-medium text-stone-700">
                      <input
                        type="checkbox"
                        checked={includePrice}
                        onChange={(e) => setIncludePrice(e.target.checked)}
                        className="accent-[#3b5238]"
                      />
                      Incluir presupuesto
                    </label>
                  </div>

                  <button
                    type="button"
                    onClick={handleGenerateReply}
                    disabled={draftLoading}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#3b5238] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2a3c28] disabled:opacity-60"
                  >
                    <Sparkles className="h-4 w-4" />
                    {draftLoading ? 'Redactando mensaje...' : 'Redactar respuesta con IA'}
                  </button>

                  {draftResult?.reply && (
                    <div className="space-y-3">
                      <span className="block text-[11px] text-stone-500">
                        Motor: <strong>{draftResult.mode}</strong> ({draftResult.model})
                      </span>
                      <textarea
                        value={draftResult.reply}
                        onChange={(e) =>
                          setDraftResult((prev) => ({ ...prev, reply: e.target.value }))
                        }
                        rows={8}
                        className="w-full rounded-xl border border-stone-300 bg-[#faf8f5] p-3 text-xs leading-relaxed text-stone-800"
                      />
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={handleCopyReply}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                        >
                          {copied ? <Check className="h-4 w-4 text-emerald-700" /> : <Copy className="h-4 w-4" />}
                          {copied ? 'Copiado' : 'Copiar texto'}
                        </button>
                        <a
                          href={buildWhatsAppUrl(draftResult.reply)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#7b5334] px-3 py-2 text-xs font-semibold text-white hover:bg-[#5c3d26]"
                        >
                          <Send className="h-4 w-4" />
                          Abrir en WhatsApp
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <p className="mt-4 text-xs text-stone-500">No hay pedidos seleccionados.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SUBVISTA 2: CONTROL INTERNO Y TIEMPOS (BITÁCORA DE TALLER) */}
      {subview === 'bitacora' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-2 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm lg:col-span-4">
            <h3 className="font-display text-base font-bold text-[#2a3c28]">
              Elegí un pedido
            </h3>
            {orders.map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => setSelectedOrderId(o.id)}
                className={`w-full rounded-xl border p-3 text-left text-xs transition ${
                  selectedOrder?.id === o.id
                    ? 'border-[#3b5238] bg-[#e8efe7]/60 font-semibold'
                    : 'border-stone-200 hover:bg-stone-50'
                }`}
              >
                <div className="text-sm font-bold text-stone-900">{o.schoolOrClient}</div>
                <div className="text-stone-500">Entrega: {o.eventDate || 'A confirmar'}</div>
              </button>
            ))}
          </div>

          <div className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm lg:col-span-8">
            <div>
              <h3 className="font-display text-lg font-bold text-[#2a3c28]">
                Control interno y de tiempos — {selectedOrder?.schoolOrClient || ''}
              </h3>
              <p className="text-xs text-stone-600">
                Registrá cuándo cortó Adri, cuándo se llevó el estampado y cuándo retiró costura.
              </p>
            </div>

            <form onSubmit={handleAddLog} className="grid gap-2 sm:grid-cols-12">
              <input
                type="text"
                value={logDate}
                onChange={(e) => setLogDate(e.target.value)}
                placeholder="Fecha (ej 03/10)"
                className="rounded-lg border border-stone-300 px-3 py-2 text-xs sm:col-span-2"
              />
              <input
                type="text"
                value={logPerson}
                onChange={(e) => setLogPerson(e.target.value)}
                placeholder="Quién (Adri, Costura...)"
                className="rounded-lg border border-stone-300 px-3 py-2 text-xs sm:col-span-3"
              />
              <input
                type="text"
                value={logDetail}
                onChange={(e) => setLogDetail(e.target.value)}
                placeholder="Ej: Cortó 73 rojas / 30 azules / 15 verdes — listas para estampa"
                className="rounded-lg border border-stone-300 px-3 py-2 text-xs sm:col-span-5"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#3b5238] px-3 py-2 text-xs font-semibold text-white hover:bg-[#2a3c28] sm:col-span-2"
              >
                <Plus className="h-3.5 w-3.5" />
                Anotar
              </button>
            </form>

            <div className="space-y-2">
              {(selectedOrder?.logs || []).length === 0 ? (
                <p className="text-xs text-stone-500">Todavía no hay movimientos cargados en este pedido.</p>
              ) : (
                (selectedOrder?.logs || []).map((log) => (
                  <div
                    key={log.id}
                    className="flex flex-wrap items-center gap-3 rounded-xl border border-stone-200 bg-[#faf8f5] p-3 text-xs"
                  >
                    <span className="rounded-md bg-[#e8efe7] px-2 py-0.5 font-bold text-[#2a3c28]">
                      {log.date}
                    </span>
                    <span className="font-semibold text-[#7b5334]">{log.person}:</span>
                    <span className="text-stone-800">{log.detail}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* SUBVISTA 3: PLANILLA ECONÓMICA / RENTABILIDAD (MARINA) */}
      {subview === 'rentabilidad' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
            <h3 className="font-display text-lg font-bold text-[#2a3c28]">
              Planilla Económica por Pedido (Uso interno de Marina)
            </h3>
            <p className="text-xs text-stone-600">
              Calculada según los costos de insumos, comisiones y porcentajes configurados en la pestaña <strong>Tarifas & Seguridad</strong>.
            </p>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-stone-200 text-stone-500">
                    <th className="py-2 pr-3">Pedido / Colegio</th>
                    <th className="py-2 pr-3">Total Pedido</th>
                    <th className="py-2 pr-3">Tela + Hilo</th>
                    <th className="py-2 pr-3">Estampa</th>
                    <th className="py-2 pr-3">Otros Insumos</th>
                    <th className="py-2 pr-3">Comisión Vendedora</th>
                    <th className="py-2 pr-3">Sueldo Marina</th>
                    <th className="py-2 font-bold text-[#2a3c28]">Queda a Ecobolsas</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {orders.map((o) => {
                    const ec = calculateOrderEconomics(o.items, pricing);
                    return (
                      <tr key={o.id} className="hover:bg-[#faf8f5]">
                        <td className="py-2.5 pr-3 font-semibold text-stone-900">
                          {o.schoolOrClient}
                        </td>
                        <td className="py-2.5 pr-3 font-semibold">
                          ${ec.totalPedido.toLocaleString('es-AR')}
                        </td>
                        <td className="py-2.5 pr-3 text-stone-600">
                          ${(ec.costoTela + ec.costoHilo).toLocaleString('es-AR')}
                        </td>
                        <td className="py-2.5 pr-3 text-stone-600">
                          ${ec.costoEstampa.toLocaleString('es-AR')}
                        </td>
                        <td className="py-2.5 pr-3 text-stone-600">
                          ${ec.costoOtrosInsumos.toLocaleString('es-AR')}
                        </td>
                        <td className="py-2.5 pr-3 text-stone-600">
                          ${ec.comisionVendedora.toLocaleString('es-AR')}
                        </td>
                        <td className="py-2.5 pr-3 text-stone-600">
                          ${ec.sueldoMarina.toLocaleString('es-AR')}
                        </td>
                        <td className="py-2.5 font-bold text-emerald-800">
                          ${ec.quedaEcobolsas.toLocaleString('es-AR')}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUBVISTA 4: CALENDARIO MENSUAL DE ENTREGAS Y RECORDATORIOS */}
      {subview === 'calendario' && (
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
          <h3 className="font-display text-lg font-bold text-[#2a3c28]">
            Calendario de Entregas y Recordatorios de Info Pendiente
          </h3>
          <p className="text-xs text-stone-600">
            Organizá las fechas de entrega y cuándo recordarles a los colegios que envíen los datos que faltan.
          </p>

          <div className="mt-4 space-y-3">
            {orders.map((o) => {
              const hasMissing = Array.isArray(o.missingFields) && o.missingFields.length > 0;
              const reminderMsg = `¡Hola ${o.clientName || o.schoolOrClient}! Te escribimos de Ecobolsas Corazón Mío para recordarte si nos podés enviar la info pendiente para llegar bien con la entrega del ${o.eventDate || 'acto'}:\n${(o.missingFields || []).map((f) => `- ${f}`).join('\n')}`;

              return (
                <div
                  key={o.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-stone-200 bg-[#faf8f5] p-4"
                >
                  <div>
                    <h4 className="text-sm font-bold text-stone-900">{o.schoolOrClient}</h4>
                    <p className="text-xs text-stone-600">
                      Entrega / Acto: <strong>{o.eventDate || 'A confirmar'}</strong>
                    </p>
                    {hasMissing ? (
                      <p className="mt-1 text-xs font-medium text-amber-800">
                        Pendiente del colegio: {o.missingFields.join(' · ')}
                      </p>
                    ) : (
                      <p className="mt-1 text-xs font-medium text-emerald-800">
                        ✓ Toda la info recibida
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className="text-xs">
                      <label className="block text-[10px] font-semibold text-stone-500">
                        Fecha recordatorio
                      </label>
                      <input
                        type="text"
                        value={o.reminderDate || ''}
                        onChange={(e) =>
                          onUpdateOrder(o.id, { reminderDate: e.target.value })
                        }
                        placeholder="Ej: 05/12/2026"
                        className="w-32 rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-xs"
                      />
                    </div>

                    <a
                      href={buildWhatsAppUrl(reminderMsg)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#3b5238] px-3 py-2 text-xs font-semibold text-white hover:bg-[#2a3c28]"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Enviar recordatorio
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
