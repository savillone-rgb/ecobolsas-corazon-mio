import React from 'react';
import { getColorInfo, getPrintColorInfo, getSizeInfo } from '../data/catalog';

export default function BagPreview({
  productId,
  bagColor,
  handleColor,
  printColor,
  size,
  schoolOrClient,
  crestDataUrl,
  productLabel,
}) {
  const bagInfo = getColorInfo(bagColor);
  const handleInfo = getColorInfo(handleColor);
  const effectivePrintId = bagInfo.isMulticolor ? 'blanco' : printColor;
  const printInfo = getPrintColorInfo(effectivePrintId);
  const sizeInfo = getSizeInfo(size);

  const isMochi = productId === 'mochila' || size === '40x30_mochi';
  const isLightBag = bagColor === 'blanco' || bagColor === 'marfil';
  const borderColor = isLightBag ? '#CFC8B8' : 'rgba(255,255,255,0.2)';

  const bagBackgroundStyle = bagInfo.isMulticolor
    ? {
        background:
          'linear-gradient(135deg, #C6342F 0%, #E47225 22%, #ECC12E 45%, #76A942 68%, #2359A8 85%, #714394 100%)',
        border: `1px solid ${borderColor}`,
      }
    : {
        backgroundColor: bagInfo.hex,
        border: `1px solid ${borderColor}`,
      };

  const handleBorderColor = handleInfo.isMulticolor ? '#E47225' : handleInfo.hex;

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-stone-500">
          {isMochi ? 'Vista tipo mochila' : 'Vista bolsa apaisada (más ancha que alta)'}
        </span>
        <span className="rounded-full bg-[#e8efe7] px-2.5 py-0.5 text-xs font-medium text-[#2a3c28]">
          {sizeInfo.label}
        </span>
      </div>

      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-stone-200 bg-[#faf8f5] p-6">
        {!isMochi ? (
          /* Manijas superiores para bolsa apaisada */
          <div className="flex items-end justify-center gap-12">
            <div
              className="h-6 w-20 rounded-t-full border-[5px] border-b-0 transition-colors"
              style={{ borderColor: handleBorderColor }}
            />
          </div>
        ) : (
          /* Cierre superior con cordón para tipo mochila */
          <div className="flex w-44 items-center justify-between px-2">
            <div
              className="h-2.5 w-full rounded-t-md"
              style={{ backgroundColor: handleBorderColor }}
            />
          </div>
        )}

        {/* Cuerpo de la bolsa: apaisada (w-64 h-44) vs mochila (w-44 h-52) */}
        <div
          className={`relative flex flex-col items-center justify-between rounded-b-xl rounded-t-sm p-4 shadow-md transition-all ${
            isMochi ? 'h-52 w-44' : 'h-44 w-64'
          }`}
          style={bagBackgroundStyle}
        >
          {/* Cordones laterales visibles si es tipo mochila */}
          {isMochi && (
            <>
              <div
                className="absolute -left-1.5 top-2 bottom-3 w-1.5 rounded-full opacity-90"
                style={{ backgroundColor: handleBorderColor }}
              />
              <div
                className="absolute -right-1.5 top-2 bottom-3 w-1.5 rounded-full opacity-90"
                style={{ backgroundColor: handleBorderColor }}
              />
            </>
          )}

          {/* Textura sutil de friselina */}
          <div
            className="pointer-events-none absolute inset-0 rounded-b-xl opacity-10"
            style={{
              backgroundImage:
                'radial-gradient(circle, currentColor 1px, transparent 1px)',
              backgroundSize: '8px 8px',
              color: printInfo.hex,
            }}
          />

          <div className="relative z-10 flex flex-1 flex-col items-center justify-center text-center">
            {crestDataUrl ? (
              <img
                src={crestDataUrl}
                alt="Escudo escolar cargado"
                className="mb-1.5 h-16 w-16 rounded-lg bg-white/95 object-contain p-1 shadow-sm"
              />
            ) : (
              <div
                className="mb-1.5 flex h-14 w-14 items-center justify-center rounded-full border-2 border-dashed p-1.5 text-[10px] font-semibold opacity-90"
                style={{
                  borderColor: printInfo.hex,
                  color: printInfo.hex,
                }}
              >
                Escudo
              </div>
            )}

            <p
              className="line-clamp-1 text-sm font-bold tracking-tight"
              style={{ color: printInfo.hex }}
            >
              {schoolOrClient?.trim() || 'Tu Escuela / Jardín'}
            </p>
            <p
              className="mt-0.5 text-[10px] font-medium opacity-90"
              style={{ color: printInfo.hex }}
            >
              {productLabel}
            </p>
          </div>

          <div
            className="relative z-10 text-[9px] font-semibold tracking-wide opacity-80"
            style={{ color: printInfo.hex }}
          >
            Ecobolsas Corazón Mío
          </div>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[11px]">
        <div className="rounded-lg bg-[#faf8f5] p-2 border border-stone-200">
          <span className="block text-stone-500">Bolsa</span>
          <strong className="text-stone-800">{bagInfo.label.split(' (')[0]}</strong>
        </div>
        <div className="rounded-lg bg-[#faf8f5] p-2 border border-stone-200">
          <span className="block text-stone-500">{isMochi ? 'Cordón' : 'Manija'}</span>
          <strong className="text-stone-800">{handleInfo.label.split(' (')[0]}</strong>
        </div>
        <div className="rounded-lg bg-[#faf8f5] p-2 border border-stone-200">
          <span className="block text-stone-500">Estampa</span>
          <strong className="text-stone-800">{printInfo.label.replace('Estampa ', '')}</strong>
        </div>
      </div>
    </div>
  );
}
