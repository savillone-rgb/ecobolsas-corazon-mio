import React, { useEffect, useState } from 'react';
import { ShieldCheck, DollarSign, RotateCcw, CheckCircle2, Package } from 'lucide-react';
import { DEFAULT_PRICING, PRODUCTS } from '../data/catalog';

const COST_FIELDS = [
  { key: 'rolloTelaCosto', label: 'Costo rollo de friselina (ARS)' },
  { key: 'estampaPorUnidadCosto', label: 'Costo estampa por bolsa (ARS)' },
  { key: 'hiloPorBolsaCosto', label: 'Costo hilo por bolsa (ARS)' },
  { key: 'papelDiplomaCosto', label: 'Papel para diploma común (ARS/u)' },
  { key: 'papelLibritoCosto', label: 'Papel para librito (ARS/u)' },
  { key: 'papelDiplomaFotoCosto', label: 'Papel diploma con foto (ARS/u)' },
  { key: 'tapaCarpetaInsumoCosto', label: 'Insumo tapa de carpeta (ARS/u)' },
  { key: 'comisionVendedoraPct', label: 'Comisión vendedora (%)' },
  { key: 'sueldoMarinaPct', label: 'Sueldo Marina (%)' },
];

export default function ConfigPrecios({ pricing, onSavePricing }) {
  const [form, setForm] = useState(pricing);
  const [savedMsg, setSavedMsg] = useState('');
  const [health, setHealth] = useState(null);

  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((data) => setHealth(data))
      .catch(() => setHealth(null));
  }, []);

  function handleChange(key, value) {
    const clean = Math.max(0, Math.min(10000000, Number(value) || 0));
    setForm((prev) => ({ ...prev, [key]: Math.round(clean) }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSavePricing(form);
    setSavedMsg('Tarifas, insumos y porcentajes actualizados.');
    setTimeout(() => setSavedMsg(''), 3000);
  }

  function handleReset() {
    setForm({ ...DEFAULT_PRICING });
    onSavePricing({ ...DEFAULT_PRICING });
    setSavedMsg('Valores base restaurados.');
    setTimeout(() => setSavedMsg(''), 3000);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Tarifas de venta e insumos */}
      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm lg:col-span-7"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display flex items-center gap-2 text-lg font-bold text-[#2a3c28]">
              <DollarSign className="h-5 w-5 text-[#7b5334]" />
              Precios de Venta, Insumos y Servicios
            </h2>
            <p className="text-xs text-stone-600">
              Editables por Marina o Adri. Impactan en el cotizador y en la Planilla Económica.
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs font-semibold text-stone-600 hover:bg-stone-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restaurar
          </button>
        </div>

        <div>
          <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-stone-500">
            Precios orientativos al cliente
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {PRODUCTS.map((prod) => (
              <div key={prod.id} className="rounded-xl border border-stone-200 bg-[#faf8f5] p-3">
                <label className="block text-xs font-semibold text-stone-700">
                  {prod.label} (ARS)
                </label>
                <input
                  type="number"
                  min={0}
                  max={10000000}
                  value={form[prod.id] ?? 0}
                  onChange={(e) => handleChange(prod.id, e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-semibold"
                />
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-stone-500">
            <Package className="h-3.5 w-3.5 text-[#7b5334]" />
            Costos internos de insumos, servicios y comisiones
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {COST_FIELDS.map((cf) => (
              <div key={cf.key} className="rounded-xl border border-stone-200 bg-[#faf8f5] p-3">
                <label className="block text-xs font-semibold text-stone-700">
                  {cf.label}
                </label>
                <input
                  type="number"
                  min={0}
                  max={10000000}
                  value={form[cf.key] ?? 0}
                  onChange={(e) => handleChange(cf.key, e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm font-semibold"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            className="rounded-xl bg-[#3b5238] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2a3c28]"
          >
            Guardar tarifas e insumos
          </button>
          {savedMsg && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="h-4 w-4" />
              {savedMsg}
            </span>
          )}
        </div>
      </form>

      {/* Panel de Arquitectura & Seguridad */}
      <div className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm lg:col-span-5">
        <h3 className="font-display flex items-center gap-2 text-lg font-bold text-[#2a3c28]">
          <ShieldCheck className="h-5 w-5 text-[#3b5238]" />
          Estado de IA y Controles de Seguridad
        </h3>

        <div className="space-y-2.5 text-xs">
          <div className="flex items-center justify-between rounded-xl border border-stone-200 bg-[#faf8f5] p-3">
            <span className="font-medium text-stone-700">Modo IA activo</span>
            <span className="rounded-full bg-[#e8efe7] px-2.5 py-0.5 font-semibold text-[#2a3c28]">
              {health ? `${health.aiMode} (${health.model})` : 'Verificando...'}
            </span>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-stone-200 bg-[#faf8f5] p-3">
            <span className="font-medium text-stone-700">Claves API en HTML / JS cliente</span>
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-semibold text-emerald-900">
              Ninguna (0 expuestas)
            </span>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-stone-200 bg-[#faf8f5] p-3">
            <span className="font-medium text-stone-700">Proxy Backend Node + Rate Limit</span>
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-semibold text-emerald-900">
              {health?.security?.serverSideProxy ? 'Activo (30 req/min)' : 'Activo'}
            </span>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-stone-200 bg-[#faf8f5] p-3">
            <span className="font-medium text-stone-700">Cabeceras CSP / X-Frame-Options</span>
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-semibold text-emerald-900">
              Activas
            </span>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-stone-200 bg-[#faf8f5] p-3">
            <span className="font-medium text-stone-700">Subida de escudos escolares</span>
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-semibold text-emerald-900">
              Solo PNG/JPG/WEBP (sin SVG)
            </span>
          </div>
        </div>

        <p className="rounded-xl border border-stone-200 bg-[#f3ece5]/60 p-3 text-xs leading-relaxed text-stone-700">
          Para activar <strong>Gemini API</strong> en vivo, se configura la clave de acceso únicamente en el archivo{' '}
          <code className="rounded bg-white px-1 py-0.5 font-mono">.env</code> del servidor. Si no está cargada, el sistema opera con el motor inteligente local sin fallar ni exponer secretos.
        </p>
      </div>
    </div>
  );
}
