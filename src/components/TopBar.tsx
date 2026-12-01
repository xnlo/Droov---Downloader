import React, { useState } from 'react';
import { Download, X, Smartphone, Monitor } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { DroovLogo } from './DroovLogo';

const APK_DOWNLOAD_URL =
  'https://raw.githubusercontent.com/xnlo/Droov---Downloader/main/public/Droov.apk';

export const TopBar: React.FC = () => {
  const { isInstallable, isInstalled, isAndroid, install } = usePWAInstall();
  const [showInstallModal, setShowInstallModal] = useState(false);

  const handleInstallClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) return;
    }
    setShowInstallModal(true);
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-black/90 backdrop-blur-md border-b border-white/[0.08]">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-4 px-3 sm:px-6 py-2 sm:py-3">
          {/* Zona 1: Logo oficial de Droov */}
          <a
            href="#extractor"
            aria-label="Droov Inicio"
            className="inline-flex items-center text-white hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
          >
            <DroovLogo className="h-6 sm:h-7 w-auto text-white" />
          </a>

          {/* Zona 2: Enlaces de navegación minimalistas */}
          <nav
            aria-label="Navegación principal"
            className="hidden sm:flex items-center gap-6 text-xs font-medium text-zinc-400"
          >
            <a
              href="#extractor"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Descargador
            </a>
            <a
              href="#plataformas"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Plataformas
            </a>
            <a
              href="#historial"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Historial
            </a>
          </nav>

          {/* Zona 3: Descargar APK (Android) o Instalar PWA (solo visible en navegador; desaparece en la app instalada) */}
          {!isInstalled && (
            <div className="flex items-center shrink-0">
              {isAndroid ? (
                <a
                  href={APK_DOWNLOAD_URL}
                  download="Droov.apk"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-200 bg-zinc-900 hover:bg-zinc-800 border border-white/10 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
                  <span>Descargar App</span>
                </a>
              ) : (
                <button
                  type="button"
                  onClick={handleInstallClick}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-200 bg-zinc-900 hover:bg-zinc-800 border border-white/10 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
                  <span>Descargar App</span>
                </button>
              )}
            </div>
          )}
        </div>
      </header>

      {showInstallModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-4"
        >
          <div className="w-full max-w-sm rounded-xl bg-[#0A0A0D] border border-white/15 p-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h2 id="pwa-modal-title" className="text-base font-display font-bold text-white">
                Descargar Droov App
              </h2>
              <button
                type="button"
                onClick={() => setShowInstallModal(false)}
                aria-label="Cerrar guía de instalación"
                className="p-1 text-zinc-400 hover:text-white rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs text-zinc-300">
              <div className="p-3 rounded-lg bg-zinc-900/80 border border-white/[0.08] space-y-2">
                <div className="flex items-center gap-2 text-white font-semibold">
                  <Smartphone className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Android (APK oficial)</span>
                </div>
                <p className="text-zinc-400 leading-relaxed">
                  Descarga e instala el paquete directo de Android sin usar el navegador.
                </p>
                <a
                  href={APK_DOWNLOAD_URL}
                  download="Droov.apk"
                  onClick={() => setShowInstallModal(false)}
                  className="inline-flex items-center justify-center gap-1.5 w-full px-3 py-2 text-xs font-semibold text-black bg-cyan-400 hover:bg-cyan-300 rounded-lg transition-colors"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Descargar Droov.apk (1.1 MB)</span>
                </a>
              </div>

              <div className="p-3 rounded-lg bg-zinc-900/80 border border-white/[0.08] space-y-1.5">
                <div className="flex items-center gap-2 text-white font-semibold">
                  <Monitor className="w-3.5 h-3.5 text-cyan-400" />
                  <span>iOS / Escritorio (PWA)</span>
                </div>
                <p className="text-zinc-400 leading-relaxed">
                  En iPhone pulsa <strong>Compartir</strong> y elige{' '}
                  <strong>Añadir a pantalla de inicio</strong>. En Chrome/Edge usa el icono de
                  instalación en la barra de direcciones.
                </p>
              </div>
            </div>

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setShowInstallModal(false)}
                className="px-4 py-1.5 text-xs font-semibold text-black bg-white hover:bg-zinc-200 rounded-lg transition-colors cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
