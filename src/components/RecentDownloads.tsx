import React, { useState } from 'react';
import {
  DownloadHistoryItem,
  PlatformId,
  formatHistoryTimestampEs,
} from '../utils/platforms';
import { PlatformLogo } from './PlatformLogos';
import {
  Copy,
  Check,
  Trash2,
  RotateCcw,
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
      className="scroll-mt-20 space-y-2"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 id="history-heading" className="text-[13px] font-medium text-zinc-400">
            Descargas recientes
          </h2>
          {items.length > 0 && (
            <span className="text-[13px] font-mono tabular-nums text-zinc-500">
              ({items.length})
            </span>
          )}
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex items-center gap-1 text-[13px] text-zinc-400 hover:text-red-400 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Limpiar historial</span>
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="px-3 py-3 sm:py-5 rounded-xl bg-[#09090C] border border-white/[0.06] text-center">
          <p className="text-[13px] text-zinc-500">
            Tus descargas recientes aparecerán aquí (guardadas en tu navegador).
          </p>
        </div>
      ) : (
        <div className="divide-y divide-white/[0.06] border border-white/[0.08] rounded-xl bg-[#09090C] overflow-y-auto max-h-32 sm:max-h-none">
          {items.map((item) => {
            const isCopied = copiedId === item.id;
            const hasValidThumb = Boolean(item.thumbnail && !thumbErrors[item.id]);

            return (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2.5 px-3 py-2 hover:bg-white/[0.02] transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-8 rounded bg-black border border-white/10 shrink-0 flex items-center justify-center overflow-hidden">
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
                        className="w-3.5 h-3.5 text-zinc-300"
                      />
                    )}
                  </div>

                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-white truncate">{item.title}</p>
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-400">
                      <span className="text-zinc-300">{item.platformName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.selectedFormatLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums text-zinc-500">
                        {formatHistoryTimestampEs(item.timestamp)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleCopyUrl(item)}
                    aria-label={`Copiar enlace de ${item.title}`}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-zinc-200 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3 h-3 text-cyan-400" aria-hidden="true" />
                        <span>Copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" aria-hidden="true" />
                        <span className="hidden sm:inline">Copiar</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => onReloadUrl(item.url, item.platformId)}
                    aria-label={`Volver a cargar ${item.title}`}
                    className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onRemoveItem(item.id)}
                    aria-label={`Eliminar del historial ${item.title}`}
                    className="p-1.5 text-zinc-500 hover:text-red-400 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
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
