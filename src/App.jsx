import React, { useEffect, useState } from 'react';
import {
  ShoppingBag,
  ClipboardList,
  Settings,
  Leaf,
  Phone,
  Instagram,
  Mail,
} from 'lucide-react';
import {
  BRAND,
  SAMPLE_ORDERS,
  loadPricing,
  savePricing,
  loadOrders,
  saveOrders,
} from './data/catalog';
import PortalClientes from './components/PortalClientes';
import PanelInterno from './components/PanelInterno';
import ConfigPrecios from './components/ConfigPrecios';

const TABS = [
  { id: 'portal', label: 'Portal Escuelas & Cotizador', icon: ShoppingBag },
  { id: 'panel', label: 'Panel Marina & Adri', icon: ClipboardList },
  { id: 'config', label: 'Tarifas & Seguridad', icon: Settings },
];

export default function App() {
  const isClientOnly =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('modo') === 'cliente';
  const [activeTab, setActiveTab] = useState('portal');
  const [pricing, setPricing] = useState(loadPricing);
  const [orders, setOrders] = useState(loadOrders);
  const [aiModeBadge, setAiModeBadge] = useState('híbrido');

  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((d) => {
        if (d?.aiMode === 'gemini-api') {
          setAiModeBadge(`Gemini API (${d.model})`);
        } else {
          setAiModeBadge('Híbrido (Motor local activo)');
        }
      })
      .catch(() => setAiModeBadge('Modo local'));
  }, []);

  function handleSaveOrder(newOrder) {
    setOrders((prev) => {
      const updated = [newOrder, ...prev];
      saveOrders(updated);
      return updated;
    });
  }

  function handleUpdateOrder(orderId, patch) {
    setOrders((prev) => {
      const updated = prev.map((o) =>
        o.id === orderId ? { ...o, ...patch } : o
      );
      saveOrders(updated);
      return updated;
    });
  }

  function handleDeleteOrder(orderId) {
    setOrders((prev) => {
      const updated = prev.filter((o) => o.id !== orderId);
      saveOrders(updated);
      return updated;
    });
  }

  function handleResetSamples() {
    saveOrders(SAMPLE_ORDERS);
    setOrders(SAMPLE_ORDERS);
  }

  function handleImportOrders(imported) {
    saveOrders(imported);
    setOrders(imported);
  }

  function handleSavePricing(newPricing) {
    savePricing(newPricing);
    setPricing(newPricing);
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f5] text-[#1a1a18]">
      {/* Header de marca */}
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
          <div className="flex items-center gap-3.5">
            <img
              src="/logo.svg"
              alt="Logo Ecobolsas Corazón Mío"
              className="h-12 w-12 rounded-xl border border-stone-200 bg-[#faf8f5] object-contain p-1"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-xl font-bold tracking-tight text-[#2a3c28]">
                  {BRAND.name}
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#e8efe7] px-2.5 py-0.5 text-[11px] font-semibold text-[#2a3c28]">
                  <Leaf className="h-3 w-3" />
                  {BRAND.tagline}
                </span>
              </div>
              <p className="text-xs text-stone-500">
                Studio de Pedidos & Cotizador IA · {BRAND.origin}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="rounded-full border border-stone-200 bg-[#faf8f5] px-3 py-1 font-medium text-stone-700">
              IA: <strong>{aiModeBadge}</strong>
            </span>
          </div>
        </div>

        {/* Navegación principal (oculta en ?modo=cliente) */}
        {!isClientOnly && (
          <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-2">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-[#3b5238] text-white shadow-sm'
                      : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                  {tab.id === 'panel' && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[11px] ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-stone-200 text-stone-700'
                      }`}
                    >
                      {orders.length}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        )}
      </header>

      {/* Contenido principal */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        {(isClientOnly || activeTab === 'portal') && (
          <PortalClientes pricing={pricing} onSaveOrder={handleSaveOrder} />
        )}
        {!isClientOnly && activeTab === 'panel' && (
          <PanelInterno
            orders={orders}
            pricing={pricing}
            onUpdateOrder={handleUpdateOrder}
            onDeleteOrder={handleDeleteOrder}
            onResetSamples={handleResetSamples}
            onImportOrders={handleImportOrders}
          />
        )}
        {!isClientOnly && activeTab === 'config' && (
          <ConfigPrecios pricing={pricing} onSavePricing={handleSavePricing} />
        )}
      </main>

      {/* Footer institucional */}
      <footer className="border-t border-stone-200 bg-white py-4 text-xs text-stone-500">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4">
          <p>
            <strong>{BRAND.name}</strong> · Impacto social y sustentabilidad desde hace 12 años.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1">
              <Phone className="h-3.5 w-3.5 text-[#3b5238]" />
              {BRAND.whatsappDisplay}
            </span>
            <span className="inline-flex items-center gap-1">
              <Instagram className="h-3.5 w-3.5 text-[#7b5334]" />
              {BRAND.instagram}
            </span>
            <span className="inline-flex items-center gap-1">
              <Mail className="h-3.5 w-3.5 text-stone-500" />
              {BRAND.email}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
