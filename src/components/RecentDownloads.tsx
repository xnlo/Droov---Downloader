import React, { useState } from 'react';
import {
  DownloadHistoryItem,
  PlatformId,
  filterHistoryEntries,
  formatHistoryTimestampEs,
} from '../utils/platforms';
import { PlatformLogo } from './PlatformLogos';
import {
  Copy,
  Check,
  Trash2,
  RotateCcw,
  History,
  Search,
  X,
} from 'lucide-react';

interface RecentDownloadsProps {
  items: DownloadHistoryItem[];
  onReloadUrl: (url: string, platformId: PlatformId) => void;
  onRemoveItem: (id: string) => void;
  onClearAll: () => void;
}

export const RecentDownloads: React.FC<RecentDownloadsProps> = ({
  items,
  onReloadUrl,
  onRemoveItem,
  onClearAll,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [thumbErrors, setThumbErrors] = useState<Record<string, boolean>>({});
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredItems = filterHistoryEntries(items, 'all', searchQuery);

  const handleCopyUrl = async (item: DownloadHistoryItem) => {
    try {
      await navigator.clipboard.writeText(item.url);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = item.url;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedId(item.id);
    setTimeout(() => {
      setCopiedId((prev) => (prev === item.id ? null : prev));
    }, 1800);
  };

  return (
    <section
      id="historial"
      aria-labelledby="history-heading"
      className="scroll-mt-20 flex-1 flex flex-col gap-2.5"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 id="history-heading" className="text-[13px] font-medium text-zinc-400">
            Descargas recientes
          </h2>
          {items.length > 0 && (
            <span className="px-1.5 py-0.5 rounded-md bg-white/[0.06] text-xs font-mono tabular-nums text-zinc-300">
              {items.length}
            </span>
          )}
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex items-center gap-1.5 text-[13px] text-zinc-400 hover:text-red-400 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Limpiar historial</span>
          </button>
        )}
      </div>

      {items.length >= 2 && (
        <div className="relative flex items-center rounded-xl bg-[#09090D] border border-white/[0.08] focus-within:border-cyan-400/60 transition-colors">
          <Search className="w-3.5 h-3.5 text-zinc-500 ml-3 shrink-0" aria-hidden="true" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar en el historial..."
            aria-label="Buscar en descargas recientes"
            className="w-full py-2 px-2.5 bg-transparent text-xs sm:text-[13px] text-white placeholder:text-zinc-500 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Limpiar búsqueda"
              className="p-1.5 mr-1 text-zinc-400 hover:text-white rounded-md cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {items.length === 0 ? (
        <div className="flex-1 min-h-[180px] flex flex-col items-center justify-center gap-2.5 px-4 py-8 rounded-2xl bg-[#09090D] border border-white/[0.07] text-center">
          <div className="w-10 h-10 rounded-full bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-zinc-500">
            <History className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="space-y-1 max-w-xs">
            <p className="text-[13px] font-medium text-zinc-300">
              Sin descargas recientes
            </p>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Tus descargas aparecerán aquí automáticamente para volver a abrirlas o copiar su enlace.
            </p>
          </div>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="flex-1 min-h-[140px] flex items-center justify-center px-4 py-8 rounded-2xl bg-[#09090D] border border-white/[0.07] text-center">
          <p className="text-xs text-zinc-500">
            No hay resultados para &ldquo;{searchQuery}&rdquo;.
          </p>
        </div>
      ) : (
        <div className="flex-1 flex flex-col divide-y divide-white/[0.06] border border-white/[0.08] rounded-2xl bg-[#09090D] overflow-hidden">
          {filteredItems.map((item) => {
            const isCopied = copiedId === item.id;
            const hasValidThumb = Boolean(item.thumbnail && !thumbErrors[item.id]);

            return (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 px-3.5 py-3 hover:bg-white/[0.02] transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-14 h-10 rounded-lg bg-black border border-white/10 shrink-0 flex items-center justify-center overflow-hidden">
                    {hasValidThumb ? (
                      <img
                        src={item.thumbnail}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setThumbErrors((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <PlatformLogo
                        platformId={item.platformId}
                        className="w-4 h-4"
                      />
                    )}
                  </div>

                  <div className="min-w-0 space-y-0.5">
                    <p className="text-[13px] sm:text-sm font-medium text-white truncate">
                      {item.title}
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-400">
                      <span className="inline-flex items-center gap-1 text-zinc-200 font-medium">
                        <PlatformLogo platformId={item.platformId} className="w-3.5 h-3.5" />
                        <span>{item.platformName}</span>
                      </span>
                      <span aria-hidden="true" className="text-zinc-600">·</span>
                      <span className="text-cyan-400/90">{item.selectedFormatLabel}</span>
                      <span aria-hidden="true" className="text-zinc-600">·</span>
                      <span className="font-mono tabular-nums text-zinc-500">
                        {formatHistoryTimestampEs(item.timestamp)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopyUrl(item)}
                    aria-label={`Copiar enlace de ${item.title}`}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-zinc-200 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
                        <span>Copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span className="hidden sm:inline">Copiar</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onReloadUrl(item.url, item.platformId)}
                    aria-label={`Volver a cargar ${item.title}`}
                    className="p-2 text-zinc-400 hover:text-white rounded-lg hover:bg-white/[0.06] transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.id)}
                    aria-label={`Eliminar del historial ${item.title}`}
                    className="p-2 text-zinc-500 hover:text-red-400 rounded-lg hover:bg-white/[0.06] transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
