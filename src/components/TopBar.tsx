import React, { useState } from 'react';
import { Download, X, Smartphone, Monitor } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { DroovLogo } from './DroovLogo';

export const TopBar: React.FC = () => {
  const { isInstallable, isInstalled, install } = usePWAInstall();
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
            <DroovLogo className="h-8 sm:h-9 w-auto text-white" />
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

          {/* Zona 3: Botón de instalación PWA solo visible en navegador; desaparece al instalar */}
          {!isInstalled && (
            <div className="flex items-center shrink-0">
              <button
                type="button"
                onClick={handleInstallClick}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-200 bg-zinc-900 hover:bg-zinc-800 border border-white/10 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
                <span>Instalar</span>
              </button>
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
                Instalar Droov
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
              <div className="p-3 rounded-lg bg-zinc-900/80 border border-white/[0.08] space-y-1.5">
                <div className="flex items-center gap-2 text-white font-semibold">
                  <Smartphone className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Android (Chrome)</span>
                </div>
                <p className="text-zinc-400 leading-relaxed">
                  Toca el menú <strong>⋮</strong> arriba a la derecha en Chrome y elige{' '}
                  <strong>Instalar aplicación</strong> (o <strong>Añadir a pantalla de inicio</strong>).
                </p>
              </div>

              <div className="p-3 rounded-lg bg-zinc-900/80 border border-white/[0.08] space-y-1.5">
                <div className="flex items-center gap-2 text-white font-semibold">
                  <Smartphone className="w-3.5 h-3.5 text-cyan-400" />
                  <span>iPhone / iPad (Safari)</span>
                </div>
                <p className="text-zinc-400 leading-relaxed">
                  Pulsa <strong>Compartir</strong> y selecciona{' '}
                  <strong>Añadir a pantalla de inicio</strong>.
                </p>
              </div>

              <div className="p-3 rounded-lg bg-zinc-900/80 border border-white/[0.08] space-y-1.5">
                <div className="flex items-center gap-2 text-white font-semibold">
                  <Monitor className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Escritorio (Chrome / Edge)</span>
                </div>
                <p className="text-zinc-400 leading-relaxed">
                  Haz clic en el icono de instalación situado a la derecha de la barra de
                  direcciones.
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
